import { appel, Refus } from './commun.js';

const MODELS = {
  groq: { text: ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant'], vision: ['meta-llama/llama-4-scout-17b-16e-instruct', 'meta-llama/llama-4-maverick-17b-128e-instruct'] },
  nvidia: { text: ['meta/llama-3.3-70b-instruct', 'mistralai/mistral-small-24b-instruct', 'meta/llama-3.1-70b-instruct'], vision: ['meta/llama-4-maverick-17b-128e-instruct', 'meta/llama-3.2-90b-vision-instruct'] },
  gemini: { text: ['gemini-3.5-flash-lite', 'gemini-3.8-flash'], vision: ['gemini-3.5-flash-lite', 'gemini-3.8-flash'] },
  mistral: { text: ['mistral-small-latest', 'mistral-medium-latest'], vision: ['mistral-small-latest', 'pixtral-12b-latest'] },
  openrouter: { text: ['openrouter/free'], vision: ['openrouter/free'] },
  cloudflare: { text: ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct'], vision: ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/mistralai/mistral-small-3.1-24b-instruct'] },
};
export function available(env) {
  const all = (env.ORDER || 'groq,gemini,mistral,openrouter,cloudflare,nvidia').split(',').map(s => s.trim());
  return all.filter(p => (p === 'groq' && env.GROQ_KEY) || (p === 'gemini' && env.GEMINI_KEY) || (p === 'nvidia' && env.NVIDIA_KEY) || (p === 'mistral' && env.MISTRAL_KEY) || (p === 'openrouter' && env.OPENROUTER_KEY) || (p === 'cloudflare' && env.AI));
}

// ---------- Modèles : les fournisseurs retirent souvent des modèles ; on complète la liste avec ceux qu'ils proposent vraiment (gardé 12 h) ----------
async function liveModels(env, p, vision) {
  const base = MODELS[p][vision ? 'vision' : 'text'];
  let found = [], ids = null;
  try {
    const ck = 'models:' + p + (p === 'openrouter' && vision ? ':v' : '');
    ids = env.JOBS ? await env.JOBS.get(ck, 'json') : null;
    if (!ids) {
      ids = [];
      if (p === 'gemini' && env.GEMINI_KEY) { const j = await (await appel('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': env.GEMINI_KEY } }, 5000)).json(); ids = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', '')); }
      if (p === 'groq' && env.GROQ_KEY) { const j = await (await appel('https://api.groq.com/openai/v1/models', { headers: { authorization: 'Bearer ' + env.GROQ_KEY } }, 5000)).json(); ids = (j.data || []).filter(m => m.active !== false).map(m => m.id); }
      if (p === 'mistral' && env.MISTRAL_KEY) { const j = await (await appel('https://api.mistral.ai/v1/models', { headers: { authorization: 'Bearer ' + env.MISTRAL_KEY } }, 5000)).json(); ids = (j.data || []).map(m => m.id); }
      if (p === 'openrouter' && env.OPENROUTER_KEY) { const j = await (await appel('https://openrouter.ai/api/v1/models', {}, 5000)).json(); ids = (j.data || []).filter(m => /:free$/.test(m.id) && (!vision || (m.architecture?.input_modalities || []).includes('image'))).map(m => m.id); }
      if (p === 'nvidia' && env.NVIDIA_KEY) { const j = await (await appel('https://integrate.api.nvidia.com/v1/models', { headers: { authorization: 'Bearer ' + env.NVIDIA_KEY } }, 5000)).json(); ids = (j.data || []).map(m => m.id); }
      if (ids.length && env.JOBS) await env.JOBS.put(ck, JSON.stringify(ids), { expirationTtl: 43200 });
    }
    const bad = /embed|tts|audio|image-gen|imagen|veo|live|guard|whisper|rerank|aqa|learnlm|robotics|computer-use|native-audio|thinking-exp|preview-tts/i;
    const ok = p === 'openrouter' ? /:free$/ : p === 'mistral' ? (vision ? /pixtral|mistral-(small|medium)/i : /mistral-(small|medium|large)/i) : p === 'gemini' ? (vision ? /flash/i : /flash/i) : vision ? /vision|vl\b|-vl|scout|maverick|llama-4|gemma-3|pixtral|qwen.*vl|kimi.*vl/i : /gpt-oss|llama-3\.3-70b|llama-4|qwen3|kimi|nemotron|mistral-(small|medium|large)|deepseek-v3/i;
    found = ids.filter(id => ok.test(id) && !bad.test(id) && !(p === 'gemini' && /image/i.test(id)));
    if (p === 'gemini') found.sort((a, b) => (/lite/.test(b) - /lite/.test(a)) || b.localeCompare(a, 'en', { numeric: true }));
  } catch (e) {}
  const encoreLa = base.filter(m => (ids || []).includes(m)); // ne perd pas de temps avec un modèle que le fournisseur n'a plus
  return [...new Set([...(encoreLa.length ? encoreLa : base), ...found])].slice(0, 5);
}

// ---------- IA avec relais automatique : si l'une est lente, saturée ou en panne, on passe à la suivante ----------
const ecartes = new Map(); // IA essayée en dernier pendant 5 minutes après un silence, un quota atteint ou une panne
const PAUSE = 3e5;
export async function askChain(env, { parts = [], json = true, skip = '' }, { delai = 20000, total = 45000 } = {}) {
  const vision = parts.some(p => p.inline_data), fin = Date.now() + total, tried = [];
  const list = available(env), voulues = list.filter(p => p !== skip), pause = p => (ecartes.get(p) || 0) > Date.now();
  const ordre = voulues.length ? voulues : list;
  for (const p of [...ordre.filter(p => !pause(p)), ...ordre.filter(pause)]) {
    for (const m of await liveModels(env, p, vision)) {
      const ms = Math.min(delai, fin - Date.now()); if (ms < 1000) break;
      try {
        const text = clean(await avant(ms, signal => callProvider(env, p, m, parts, json, signal)));
        if (json) JSON.parse(text);
        ecartes.delete(p); return { text, provider: p, model: m, tried };
      } catch (e) {
        tried.push(`${p} : ${cause(e)}`);
        if (e.pause) ecartes.set(p, Date.now() + PAUSE);
        if (e.skipProvider || !(e.cause_ || e instanceof SyntaxError)) break; // quota, clé, panne ou silence : IA suivante ; modèle retiré ou réponse illisible : modèle suivant
      }
    }
  }
  throw new Refus(502, tried.length ? 'Toutes les IA ont échoué (' + [...new Set(tried)].join(', ') + ').' : 'Aucune IA configurée dans le relais.', 'ia');
}
// Arrête d'attendre après ms, même si le service ne sait pas s'interrompre
function avant(ms, f) {
  const c = new AbortController(); let t;
  const trop = new Promise((_, ko) => { t = setTimeout(() => { c.abort(); ko(Object.assign(new Error('delai'), { skipProvider: true, pause: true, cause_: 'trop lent' })); }, ms); });
  return Promise.race([f(c.signal), trop]).finally(() => clearTimeout(t));
}
// Dit pourquoi une IA n'a pas répondu, sans recopier son message (il peut contenir un identifiant de compte)
const cause = e => e.cause_ || (e instanceof SyntaxError ? 'réponse illisible' : 'injoignable');
const clean = t => String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();

function toOpenAI(parts) {
  const content = parts.map(p => p.inline_data ? { type: 'image_url', image_url: { url: `data:${p.inline_data.mime_type};base64,${p.inline_data.data}` } } : { type: 'text', text: p.text || '' });
  return [{ role: 'user', content: content.every(c => c.type === 'text') ? content.map(c => c.text).join('\n') : content }];
}
function fail(r, j) {
  const m = j?.error?.message || j?.error || j?.detail || j?.title || '', msg = typeof m === 'string' ? m : JSON.stringify(m), s = r.status;
  const e = new Error('ia');
  const quota = s === 429 || /quota|rate.?limit|neuron|exceeded|insufficient/i.test(msg), cle = s === 401 || s === 403 || /api.?key|unauthori/i.test(msg), modele = !quota && !cle && (s === 404 || /model|not found|does not exist|decommission/i.test(msg));
  e.cause_ = quota ? 'quota atteint' : cle ? 'clé refusée' : modele ? 'modèle retiré' : s >= 500 ? 'en panne' : 'demande refusée';
  e.pause = quota || s >= 500; e.skipProvider = !modele;
  return e;
}

async function callProvider(env, p, model, parts, json, signal) {
  if (p === 'gemini') {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: json ? { responseMimeType: 'application/json', temperature: .6 } : { temperature: .7 } }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw fail(r, j);
    return j.candidates?.[0]?.content?.parts?.map(x => x.text || '').join('') || '';
  }
  if (p === 'cloudflare') {
    const messages = toOpenAI(parts);
    const o = await env.AI.run(model, { messages, max_tokens: 3000, ...(json ? { response_format: { type: 'json_object' } } : {}) }).catch(e => { throw fail({ status: 500 }, { error: String(e.message || e) }); });
    const t = o?.response ?? o?.choices?.[0]?.message?.content;
    return typeof t === 'string' ? t : JSON.stringify(t);
  }
  const base = { groq: 'https://api.groq.com/openai/v1', mistral: 'https://api.mistral.ai/v1', openrouter: 'https://openrouter.ai/api/v1' }[p] || 'https://integrate.api.nvidia.com/v1';
  const key = { groq: env.GROQ_KEY, mistral: env.MISTRAL_KEY, openrouter: env.OPENROUTER_KEY }[p] || env.NVIDIA_KEY;
  const r = await fetch(base + '/chat/completions', {
    method: 'POST', signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
    body: JSON.stringify({ model, messages: toOpenAI(parts), temperature: .6, max_tokens: 3000, ...(json ? { response_format: { type: 'json_object' } } : {}) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw fail(r, j);
  return j.choices?.[0]?.message?.content || '';
}

// Bouton « Tester » : chaque IA configurée répond ou dit pourquoi, toutes en même temps
export async function testAll(env) {
  const la = available(env);
  return Object.fromEntries(await Promise.all(Object.keys(MODELS).map(async p => {
    if (!la.includes(p)) return [p, 'non configurée'];
    let dit = 'aucun modèle';
    for (const m of await liveModels(env, p, false)) {
      try { await avant(12000, signal => callProvider(env, p, m, [{ text: 'Réponds juste OK' }], false, signal)); return [p, 'OK (' + m + ')']; }
      catch (e) { dit = 'Erreur : ' + cause(e); if (e.skipProvider) break; }
    }
    return [p, dit];
  })));
}

// Relais IA de « Ce soir on mange quoi » — Cloudflare Worker (gratuit). Déployé automatiquement depuis GitHub (dossier relais).
// Les clés restent ici, dans les secrets Cloudflare : jamais sur GitHub ni dans les téléphones.
// Secrets à créer (Settings > Variables and Secrets) : APP_TOKEN (obligatoire, un mot de passe au choix),
// puis ceux que tu as : GROQ_KEY, GEMINI_KEY, NVIDIA_KEY, PEXELS_KEY (facultatif).
// Binding Workers AI (Settings > Bindings > Workers AI) nommé AI : active l'IA Cloudflare sans clé.
// Ordre de secours modifiable avec la variable ORDER, ex. "groq,gemini,cloudflare,nvidia".

import { WorkflowEntrypoint } from 'cloudflare:workers';

const MODELS = {
  groq: { text: ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant'], vision: ['meta-llama/llama-4-scout-17b-16e-instruct', 'meta-llama/llama-4-maverick-17b-128e-instruct'] },
  nvidia: { text: ['meta/llama-3.3-70b-instruct', 'mistralai/mistral-small-24b-instruct', 'meta/llama-3.1-70b-instruct'], vision: ['meta/llama-4-maverick-17b-128e-instruct', 'meta/llama-3.2-90b-vision-instruct'] },
  gemini: { text: ['gemini-3.5-flash-lite', 'gemini-3.8-flash'], vision: ['gemini-3.5-flash-lite', 'gemini-3.8-flash'] },
  mistral: { text: ['mistral-small-latest', 'mistral-medium-latest'], vision: ['mistral-small-latest', 'pixtral-12b-latest'] },
  openrouter: { text: ['openrouter/free'], vision: ['openrouter/free'] },
  cloudflare: { text: ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct'], vision: ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/mistralai/mistral-small-3.1-24b-instruct'] },
};
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type,x-app-token', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Max-Age': '86400' };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' } });

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);
    if (url.pathname === '/') return J({ ok: true, app: 'ce-soir', token: !!env.APP_TOKEN, providers: available(env) });
    if (url.pathname.startsWith('/ph/')) return servePhoto(env, url.pathname.slice(4).replace(/\.jpg$/, ''));
    const refus = await verifierCode(req, env);
    if (refus) return refus;
    try {
      if (url.pathname === '/status') return J({ providers: available(env) });
      if (url.pathname === '/test') return J(await testAll(env));
      if (url.pathname === '/ai') return J(await askChain(env, await req.json()));
      // Dictée : l'audio est transcrit puis oublié (rien n'est gardé)
      if (url.pathname === '/stt' && req.method === 'POST') { const mime = (req.headers.get('content-type') || 'audio/webm').split(';')[0]; const buf = await req.arrayBuffer(); if (buf.byteLength > 24e6) return J({ error: 'Message trop long.' }, 413); return J({ text: await transcribe(env, '', buf, mime) }); }
      if (url.pathname === '/link') { const d = await readLink((await req.json()).url); if (d.video && (d.text.length < 300 || !/\d/.test(d.text))) d.transcript = await transcribe(env, d.video).catch(e => ''); return J(d); }
      if (url.pathname === '/img') return J(await findImages(env, url.searchParams.get('q') || ''));
      if (url.pathname === '/import' && req.method === 'POST') return J(await startImport(env, await req.json()));
      if (url.pathname === '/import') return J(await importStatus(env, url.searchParams.get('id') || ''));
      if (url.pathname === '/raw') return rawImage(url.searchParams.get('u'));
      if (url.pathname === '/vid') return rawVideo(url.searchParams.get('u'));
      if (url.pathname === '/gen') return J(await genPhoto(env, await req.json()));
      if (url.pathname === '/push/key') return J({ key: (await vapid(env)).pub });
      if (url.pathname === '/timer' && req.method === 'POST') return J(await startTimer(env, await req.json()));
      // Synchro partagée : tous les téléphones activés avec ce code rejoignent le même foyer
      if (url.pathname === '/sync/cfg') {
        if (req.method === 'POST') { const b = await req.json(); const cur = await env.JOBS.get('synccfg'); if (b.code && (!cur || b.force)) await env.JOBS.put('synccfg', String(b.code).slice(0, 2000)); return J({ ok: true, code: b.force || !cur ? b.code : cur }); }
        return J({ code: (await env.JOBS.get('synccfg')) || '' });
      }
      if (url.pathname === '/timer/cancel') return J(await cancelTimer(env, await req.json()));
      return J({ error: 'Chemin inconnu.' }, 404);
    } catch (e) { return J({ error: String(e.message || e) }, 500); }
  },
};

// ---------- Code du relais : après trop de codes faux, l'adresse est bloquée 10 minutes, même si elle finit par envoyer le bon ----------
const BLOCAGE_S = 600;
const bloquees = new Map(); // mémoire locale : KV met jusqu'à une minute à propager le blocage
// En IPv6, un même abonné dispose de toute une plage /64 : on la compte comme une seule adresse
function adresse(req) {
  const ip = req.headers.get('cf-connecting-ip') || 'inconnue';
  if (!ip.includes(':')) return ip;
  const [debut, fin] = ip.split('::'), a = debut ? debut.split(':') : [], b = fin ? fin.split(':') : [];
  const blocs = fin === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b];
  return blocs.slice(0, 4).map(x => x.replace(/^0+(?=.)/, '')).join(':');
}
async function verifierCode(req, env) {
  const code = req.headers.get('x-app-token');
  const faux = () => J({ error: 'Code du relais incorrect.' }, 401);
  if (!env.APP_TOKEN || !code) return faux();
  const ip = adresse(req), cle = 'bloc:' + ip;
  const trop = () => J({ error: 'Trop de codes faux. Réessaie dans 10 minutes.' }, 429);
  if ((bloquees.get(ip) || 0) > Date.now()) return trop();
  // Si KV ou le compteur est en panne, l'app doit continuer à marcher : seul le code compte alors
  if (await env.JOBS?.get(cle).catch(() => null)) return trop();
  if (code === env.APP_TOKEN) return null;
  const { success } = await (env.ESSAIS?.limit({ key: ip }).catch(() => null)) || { success: true };
  if (success) return faux();
  if (bloquees.size > 1000) bloquees.clear();
  bloquees.set(ip, Date.now() + BLOCAGE_S * 1000);
  await env.JOBS?.put(cle, '1', { expirationTtl: BLOCAGE_S }).catch(() => {});
  return trop();
}

function available(env) {
  const all = (env.ORDER || 'groq,gemini,mistral,openrouter,cloudflare,nvidia').split(',').map(s => s.trim());
  return all.filter(p => (p === 'groq' && env.GROQ_KEY) || (p === 'gemini' && env.GEMINI_KEY) || (p === 'nvidia' && env.NVIDIA_KEY) || (p === 'mistral' && env.MISTRAL_KEY) || (p === 'openrouter' && env.OPENROUTER_KEY) || (p === 'cloudflare' && env.AI));
}

// ---------- Modèles : les fournisseurs retirent souvent des modèles ; on complète la liste avec ceux qu'ils proposent vraiment (gardé 12 h) ----------
async function liveModels(env, p, vision) {
  const base = MODELS[p][vision ? 'vision' : 'text'];
  let found = [];
  try {
    const ck = 'models:' + p + (p === 'openrouter' && vision ? ':v' : '');
    let ids = env.JOBS ? await env.JOBS.get(ck, 'json') : null;
    if (!ids) {
      ids = [];
      if (p === 'gemini' && env.GEMINI_KEY) { const j = await (await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': env.GEMINI_KEY } })).json(); ids = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', '')); }
      if (p === 'groq' && env.GROQ_KEY) { const j = await (await fetch('https://api.groq.com/openai/v1/models', { headers: { authorization: 'Bearer ' + env.GROQ_KEY } })).json(); ids = (j.data || []).filter(m => m.active !== false).map(m => m.id); }
      if (p === 'mistral' && env.MISTRAL_KEY) { const j = await (await fetch('https://api.mistral.ai/v1/models', { headers: { authorization: 'Bearer ' + env.MISTRAL_KEY } })).json(); ids = (j.data || []).map(m => m.id); }
      if (p === 'openrouter' && env.OPENROUTER_KEY) { const j = await (await fetch('https://openrouter.ai/api/v1/models')).json(); ids = (j.data || []).filter(m => /:free$/.test(m.id) && (!vision || (m.architecture?.input_modalities || []).includes('image'))).map(m => m.id); }
      if (p === 'nvidia' && env.NVIDIA_KEY) { const j = await (await fetch('https://integrate.api.nvidia.com/v1/models', { headers: { authorization: 'Bearer ' + env.NVIDIA_KEY } })).json(); ids = (j.data || []).map(m => m.id); }
      if (ids.length && env.JOBS) await env.JOBS.put(ck, JSON.stringify(ids), { expirationTtl: 43200 });
    }
    const bad = /embed|tts|audio|image-gen|imagen|veo|live|guard|whisper|rerank|aqa|learnlm|robotics|computer-use|native-audio|thinking-exp|preview-tts/i;
    const ok = p === 'openrouter' ? /:free$/ : p === 'mistral' ? (vision ? /pixtral|mistral-(small|medium)/i : /mistral-(small|medium|large)/i) : p === 'gemini' ? (vision ? /flash/i : /flash/i) : vision ? /vision|vl\b|-vl|scout|maverick|llama-4|gemma-3|pixtral|qwen.*vl|kimi.*vl/i : /gpt-oss|llama-3\.3-70b|llama-4|qwen3|kimi|nemotron|mistral-(small|medium|large)|deepseek-v3/i;
    found = ids.filter(id => ok.test(id) && !bad.test(id) && !(p === 'gemini' && /image/i.test(id)));
    if (p === 'gemini') found.sort((a, b) => (/lite/.test(b) - /lite/.test(a)) || b.localeCompare(a, 'en', { numeric: true }));
  } catch (e) {}
  return [...new Set([...base, ...found])].slice(0, 5);
}

// ---------- IA avec relais automatique ----------
async function askChain(env, { parts = [], json = true, skip = '' }) {
  const vision = parts.some(p => p.inline_data);
  const tried = [];
  const list = available(env), alt = list.filter(p => p !== skip);
  for (const p of (alt.length ? alt : list)) {
    for (const m of await liveModels(env, p, vision)) {
      try {
        const text = await callProvider(env, p, m, parts, json);
        if (json) JSON.parse(clean(text));
        return { text: clean(text), provider: p, model: m, tried };
      } catch (e) {
        tried.push(`${p}/${m} : ${String(e.message || e).slice(0, 140)}`);
        if (e.skipProvider) break; // quota ou clé : on passe à l'IA suivante
      }
    }
  }
  throw new Error(tried.length ? 'Toutes les IA ont échoué. ' + tried.join(' | ') : 'Aucune IA configurée dans le relais.');
}
const clean = t => String(t || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();

function toOpenAI(parts) {
  const content = parts.map(p => p.inline_data ? { type: 'image_url', image_url: { url: `data:${p.inline_data.mime_type};base64,${p.inline_data.data}` } } : { type: 'text', text: p.text || '' });
  return [{ role: 'user', content: content.every(c => c.type === 'text') ? content.map(c => c.text).join('\n') : content }];
}
function fail(r, j) {
  const msg = j?.error?.message || j?.error || j?.detail || j?.title || ('HTTP ' + r.status);
  const e = new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  // 404 / modèle inconnu : on essaie le modèle suivant ; quota, clé, panne : IA suivante
  e.skipProvider = !(r.status === 404 || /model|not found|does not exist|decommission/i.test(e.message));
  return e;
}

async function callProvider(env, p, model, parts, json) {
  if (p === 'gemini') {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: json ? { responseMimeType: 'application/json', temperature: .6 } : { temperature: .7 } }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw fail(r, j);
    return j.candidates?.[0]?.content?.parts?.map(x => x.text || '').join('') || '';
  }
  if (p === 'cloudflare') {
    const messages = toOpenAI(parts);
    const o = await env.AI.run(model, { messages, max_tokens: 3000, ...(json ? { response_format: { type: 'json_object' } } : {}) });
    const t = o?.response ?? o?.choices?.[0]?.message?.content;
    return typeof t === 'string' ? t : JSON.stringify(t);
  }
  const base = { groq: 'https://api.groq.com/openai/v1', mistral: 'https://api.mistral.ai/v1', openrouter: 'https://openrouter.ai/api/v1' }[p] || 'https://integrate.api.nvidia.com/v1';
  const key = { groq: env.GROQ_KEY, mistral: env.MISTRAL_KEY, openrouter: env.OPENROUTER_KEY }[p] || env.NVIDIA_KEY;
  const r = await fetch(base + '/chat/completions', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
    body: JSON.stringify({ model, messages: toOpenAI(parts), temperature: .6, max_tokens: 3000, ...(json ? { response_format: { type: 'json_object' } } : {}) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw fail(r, j);
  return j.choices?.[0]?.message?.content || '';
}

async function testAll(env) {
  const out = {};
  for (const p of ['groq', 'gemini', 'cloudflare', 'nvidia']) {
    if (!available(env).includes(p)) { out[p] = 'non configurée'; continue; }
    let ok = '';
    for (const m of await liveModels(env, p, false)) {
      try { await callProvider(env, p, m, [{ text: 'Réponds juste OK' }], false); ok = 'OK (' + m + ')'; break; }
      catch (e) { ok = 'Erreur : ' + String(e.message).slice(0, 120); if (e.skipProvider) break; }
    }
    out[p] = ok;
  }
  return out;
}

// ---------- lecture d'un lien (Instagram, TikTok, YouTube, site de recettes) ----------
const dec = s => String(s || '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ');
const meta = (h, k) => dec((h.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]+content=["']([^"']*)`, 'i')) || h.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${k}["']`, 'i')) || [])[1] || '');
const strip = h => dec(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|h\d|div)>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();

async function readLink(link, keepUrl) {
  if (!/^https?:\/\//i.test(link || '')) throw new Error('Lien invalide.');
  const u = new URL(link);
  let title = '', text = '', image = '', recipe = null, video = '';
  if (/instagram\.com$/.test(u.hostname.replace(/^www\./, '')) || /instagram\.com/.test(u.hostname)) {
    const code = (u.pathname.match(/\/(?:p|reel|reels|tv)\/([^/?#]+)/) || [])[1];
    if (!code) throw new Error('Lien Instagram non reconnu.');
    const kind = /\/reels?\//.test(u.pathname) ? 'reel' : 'p';
    try {
      const h = await (await fetch(`https://www.instagram.com/${kind}/${code}/embed/captioned/`, { headers: { 'user-agent': UA } })).text();
      const cap = (h.match(/<div class="Caption"[^>]*>([\s\S]*?)<div class="CaptionComments"/) || h.match(/<div class="Caption"[^>]*>([\s\S]*?)<\/div>/) || [])[1];
      if (cap) text = strip(cap.replace(/<a class="CaptionUsername"[\s\S]*?<\/a>/, ''));
      image = dec((h.match(/<img[^>]+class="[^"]*EmbeddedMediaImage[^"]*"[^>]+src="([^"]+)"/) || [])[1] || '');
      video = jsonStr((h.match(/\\?"video_url\\?":\\?"((?:[^"\\]|\\.)*?)\\?"/) || [])[1]);
    } catch (e) { }
    if (!text || !image) {
      const h = await (await fetch(`https://www.instagram.com/${kind}/${code}/`, { headers: { 'user-agent': 'facebookexternalhit/1.1' } })).text();
      text = text || meta(h, 'og:description') || meta(h, 'description');
      image = image || meta(h, 'og:image');
      title = meta(h, 'og:title');
      video = video || meta(h, 'og:video') || meta(h, 'og:video:secure_url');
    }
  } else if (/tiktok\.com/.test(u.hostname)) {
    const j = await (await fetch('https://www.tiktok.com/oembed?url=' + encodeURIComponent(link))).json();
    title = j.author_name || ''; text = j.title || ''; image = j.thumbnail_url || '';
  } else if (/youtube\.com|youtu\.be/.test(u.hostname)) {
    const j = await (await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(link))).json();
    title = j.title || ''; image = j.thumbnail_url || '';
    const h = await (await fetch(link, { headers: { 'user-agent': UA, 'accept-language': 'fr' } })).text();
    text = (h.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/) || [])[1]?.replace(/\\n/g, '\n').replace(/\\"/g, '"') || meta(h, 'og:description');
  } else {
    const h = await (await fetch(link, { headers: { 'user-agent': UA, 'accept-language': 'fr' } })).text();
    for (const m of h.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        const find = o => !o ? null : Array.isArray(o) ? o.map(find).find(Boolean) : (o['@type'] === 'Recipe' || (Array.isArray(o['@type']) && o['@type'].includes('Recipe'))) ? o : find(o['@graph']);
        recipe = find(JSON.parse(m[1].trim())); if (recipe) break;
      } catch (e) { }
    }
    title = meta(h, 'og:title') || (h.match(/<title>([^<]*)/i) || [])[1] || '';
    image = meta(h, 'og:image');
    if (recipe) {
      const steps = (recipe.recipeInstructions || []).flatMap(s => typeof s === 'string' ? [s] : s.itemListElement ? s.itemListElement.map(x => x.text) : [s.text]).filter(Boolean);
      text = `${recipe.name}\nPour ${recipe.recipeYield}\nTemps : ${recipe.totalTime || ''} ${recipe.prepTime || ''} ${recipe.cookTime || ''}\nIngrédients :\n${(recipe.recipeIngredient || []).join('\n')}\nÉtapes :\n${steps.join('\n')}`;
      const im = recipe.image; image = (typeof im === 'string' ? im : Array.isArray(im) ? (typeof im[0] === 'string' ? im[0] : im[0]?.url) : im?.url) || image;
    } else {
      const og = [meta(h, 'og:title'), meta(h, 'og:description') || meta(h, 'description'), meta(h, 'twitter:description')].filter(Boolean);
      text = [...new Set(og)].join('\n') + '\n' + strip(h).slice(0, 8000);
      video = meta(h, 'og:video:secure_url') || meta(h, 'og:video') || meta(h, 'og:video:url') || '';
    }
  }
  return { title: dec(title), text: (text || '').slice(0, 9000), image: image ? (keepUrl ? image : await toDataUrl(image)) : '', source: link, video };
}

const jsonStr = s => { if (!s) return ''; try { return JSON.parse('"' + s.replace(/\\\\/g, '\\') + '"'); } catch (e) { return s.replace(/\\\//g, '/').replace(/\\u0026/g, '&'); } };

// ---------- écoute de la vidéo (reels sans légende) : Whisper chez Groq, sinon Cloudflare ----------
async function transcribe(env, videoUrl, raw, mime) {
  let buf = raw;
  if (!buf) { const r = await fetch(videoUrl, { headers: { 'user-agent': UA } }); if (!r.ok) return ''; buf = await r.arrayBuffer(); }
  if (buf.byteLength > 24e6) return '';
  if (env.GROQ_KEY) {
    for (const model of ['whisper-large-v3-turbo', 'whisper-large-v3']) {
      const f = new FormData();
      f.append('file', new Blob([buf], { type: mime || 'video/mp4' }), mime ? 'voix.' + (/mp4|m4a|aac/.test(mime) ? 'm4a' : /ogg/.test(mime) ? 'ogg' : 'webm') : 'reel.mp4');
      f.append('model', model); f.append('response_format', 'json'); f.append('language', 'fr');
      const t = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { authorization: 'Bearer ' + env.GROQ_KEY }, body: f });
      if (t.ok) { const j = await t.json(); if (j.text) return j.text.slice(0, 6000); }
    }
  }
  if (env.AI) {
    try {
      const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
      const o = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: btoa(s), language: 'fr' });
      if (o?.text) return o.text.slice(0, 6000);
    } catch (e) { }
  }
  return '';
}

async function toDataUrl(src, max = 4e6) {
  try {
    const r = await fetch(src, { headers: { 'user-agent': UA } });
    const ct = r.headers.get('content-type') || 'image/jpeg';
    if (!r.ok || !/^image\//.test(ct)) return '';
    const b = new Uint8Array(await r.arrayBuffer());
    if (b.length > max) return '';
    let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
    return `data:${ct};base64,${btoa(s)}`;
  } catch (e) { return ''; }
}

// ---------- photos libres ----------
async function findImages(env, q) {
  if (!q) return { images: [] };
  let images = [];
  if (env.PIXABAY_KEY) images = (await pixabay(env, q)).map(h => ({ thumb: h.webformatURL.replace('_640', '_340'), full: h.largeImageURL || h.webformatURL }));
  if (images.length < 6 && env.PEXELS_KEY) {
    try {
      const j = await (await fetch('https://api.pexels.com/v1/search?per_page=12&query=' + encodeURIComponent(q), { headers: { authorization: env.PEXELS_KEY } })).json();
      images = (j.photos || []).map(p => ({ thumb: p.src.medium, full: p.src.large }));
    } catch (e) { }
  }
  if (images.length < 6) {
    try {
      const j = await (await fetch('https://api.openverse.org/v1/images/?page_size=12&mature=false&q=' + encodeURIComponent(q), { headers: { 'user-agent': 'ce-soir-recettes/1.0' } })).json();
      images = images.concat((j.results || []).map(p => ({ thumb: p.thumbnail || p.url, full: p.url })));
    } catch (e) { }
  }
  if (images.length < 6) {
    try {
      const j = await (await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&gsrsearch=' + encodeURIComponent(q + ' food'), { headers: { 'user-agent': 'ce-soir-recettes/1.0' } })).json();
      images = images.concat(Object.values(j.query?.pages || {}).filter(p => /jpeg|png|webp/.test(p.imageinfo?.[0]?.mime)).map(p => ({ thumb: p.imageinfo[0].thumburl, full: p.imageinfo[0].thumburl })));
    } catch (e) { }
  }
  return { images: images.slice(0, 12) };
}

// Vidéo d'un post importé, pour en tirer plusieurs images dans l'app (max 60 Mo).
async function rawVideo(u) {
  if (!/^https:\/\//.test(u || '')) return J({ error: 'Lien invalide.' }, 400);
  const r = await fetch(u, { headers: { 'user-agent': UA } });
  const ct = r.headers.get('content-type') || '';
  if (!r.ok || !/^(video\/|application\/octet-stream)/.test(ct)) return J({ error: 'Pas une vidéo.' }, 400);
  if (+(r.headers.get('content-length') || 0) > 60e6) return J({ error: 'Vidéo trop lourde.' }, 413);
  return new Response(r.body, { headers: { ...cors, 'content-type': 'video/mp4', 'cache-control': 'no-store' } });
}

async function rawImage(u) {
  if (!/^https:\/\//.test(u || '')) return J({ error: 'Lien invalide.' }, 400);
  const r = await fetch(u, { headers: { 'user-agent': UA } });
  const ct = r.headers.get('content-type') || '';
  if (!/^image\//.test(ct)) return J({ error: 'Pas une image.' }, 400);
  return new Response(r.body, { headers: { ...cors, 'content-type': ct, 'cache-control': 'max-age=86400' } });
}

// ---------- Pixabay (clé PIXABAY_KEY). Les images choisies sont téléchargées dans l'app, jamais affichées depuis Pixabay en permanence ----------
async function pixabay(env, q) {
  const words = q.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const go = async extra => {
    const u = 'https://pixabay.com/api/?' + new URLSearchParams({ key: env.PIXABAY_KEY, q: q.slice(0, 90), image_type: 'photo', safesearch: 'true', per_page: '30', ...extra });
    const r = await fetch(u, { headers: { 'user-agent': 'CeSoirRecettes/1.0' } }); if (!r.ok) return [];
    return (await r.json()).hits || [];
  };
  let hits = await go({ category: 'food', orientation: 'horizontal' });
  if (hits.length < 4) hits = hits.concat(await go({ category: 'food' }));
  if (hits.length < 4 && words.length > 2) hits = hits.concat(await go({ q: words.slice(0, 2).join(' '), category: 'food' }));
  const score = h => words.reduce((n, w) => n + (h.tags.toLowerCase().includes(w) ? 3 : 0), 0) + Math.min(h.likes, 400) / 100;
  const seen = new Set();
  return hits.filter(h => !seen.has(h.id) && seen.add(h.id)).sort((a, b) => score(b) - score(a)).slice(0, 12);
}

// ---------- Import en tâche de fond (Cloudflare Workflows) : continue même si on quitte l'app ----------
const RECIPE_PROMPT = (tastes, noText) => `Tu es le chef de l'app « Ce soir on mange quoi » d'un couple. À partir de ce contenu (post Instagram, TikTok, Facebook, YouTube, site, capture ou texte), écris la recette COMPLÈTE, aussi soignée qu'une recette de livre. Garde le plat d'origine, n'en invente pas un autre.${noText ? " Il n'y a pas de texte : déduis la recette du titre, de l'image et de ce qui est dit." : ''}

Réponds en JSON strict, sans texte autour :
{"t":"titre court et appétissant en français, 40 caractères max, sans emoji",
"d":"une phrase qui donne envie",
"l":1|2|3,
"a":["air"|"four"|"poele"|"zero"] (appareils vraiment utilisés ; zero = sans cuisson),
"cu":"asie"|"fr"|"it"|"orient"|"inde"|"mex"|"street"|"dessert",
"tm":temps total réaliste en minutes (marinade longue exclue),
"ta":minutes de travail actif (éplucher, couper, paner, surveiller la poêle),
"v":nombre d'ustensiles à laver,
"bx":true si ça se garde bien en gamelle le lendemain,
"fz":true si ce sont surtout des surgelés qui vont directement au air fryer,
"x":[étiquettes parmi "poisson","fruits de mer","porc","agneau","canard","grosse pièce rouge","fromage","lactose","gluten","œufs","piquant","champignons","coriandre","alcool","arachides","poivron"],
"i":[{"q":quantité POUR 2 PERSONNES (nombre, 0 si « à volonté »),"u":"g"|"kg"|"cl"|"l"|"cs"|"cc"|"pc"|"","n":"nom de l'ingrédient en français, précis, SANS la quantité (ex. « filets de saumon surgelés »)","p":1 si placard (sel, poivre, huile, épices, sauces de base) sinon 0}] — un objet par ingrédient, TOUS les ingrédients de la recette,
"s":["étapes"],
"tip":"une astuce de chef utile (variante, conservation, ou comment réussir)",
"est":["ingrédients dont tu as estimé la quantité"],
"q":"3 à 5 mots en anglais pour trouver une belle photo de ce plat fini, ex. salmon teriyaki rice bowl"}

ÉTAPES (champ s) : 5 à 9 étapes, chacune commence par un verbe, une seule action principale, avec quantités, feu, température, durée et le signe que c'est prêt. Si le plat gagne à mariner, ajoute une étape de marinade au début (ingrédients, durée minimum, et « ou la veille au frigo » si c'est mieux). Si des éléments peuvent cuire en même temps, dis-le.

CUISSON : leur air fryer est un Cosori Turbo Tower 10,8 L à deux tiroirs : tiroir du haut 4,3 L (poissons, légumes, petites portions, panés) et tiroir du bas 6,5 L avec chauffe haut et bas (gros morceaux, frites, gratins, gâteaux). Modes AIR FRY, ROAST, BAKE, GRILL. Pas de préchauffage, 2 cs d'huile maximum, secouer à mi-cuisson, SYNC quand les deux tiroirs servent. Écris par exemple « Tiroir du bas, AIR FRY 200 °C, 18 min, secoue à mi-cuisson. » Quand une étape au four peut se faire au air fryer, convertis-la (environ 20 °C de moins et 20 % de temps en moins) et ne mets pas "four" dans a. Les surgelés vont directement au air fryer sans décongeler (ajoute 2 à 4 min). Garde la poêle ou la casserole pour les sauces, pâtes, riz, nouilles, en donnant le feu (doux, moyen, vif) et la durée. Prends les temps de la vidéo s'ils sont plausibles, sinon donne les bons temps toi-même : jamais d'étape de cuisson sans température ni durée.

DIFFICULTÉ (champ l), calcule des points :
+1 si travail actif > 10 min, +2 si > 20 min ;
+1 si temps total > 30 min, +2 si > 50 min ;
+1 si deux appareils (poêle, casserole, four, air fryer, mixeur), +2 si trois ou plus ;
+1 s'il faut éplucher ou émincer plus de deux légumes, ou parer une viande ;
+1 pour une technique (pâte, panure maison, farce, sauce montée, marinade longue) ;
-1 si ce sont des surgelés directement au air fryer.
Total 0 ou 1 → 1 (Flemme) ; 2 ou 3 → 2 (Intermédiaire) ; 4 et plus → 3 (Élaboré). Un plat long est plus pénible qu'un plat court, plusieurs appareils sont plus pénibles qu'un seul.

QUANTITÉS : toujours pour 2 personnes, ajuste si la source est pour 4 ou plus. Si une quantité manque, estime-la et mets l'ingrédient dans est.
GOÛTS DU FOYER (n'adapte que les détails, ex. lactose, garde le plat) : ${tastes || 'aucun'}.
Tout en français.`;

async function startImport(env, p) {
  if (!env.IMPORT) throw new Error("Le relais n'a pas encore l'import en arrière-plan. Réessaie dans une minute.");
  const id = 'imp-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const params = { url: String(p.url || '').slice(0, 500), text: String(p.text || '').slice(0, 9000), imgs: (p.imgs || []).slice(0, 3), tastes: String(p.tastes || '').slice(0, 1500) };
  await env.JOBS?.put('j:' + id, JSON.stringify({ k: 0, at: Date.now() }), { expirationTtl: 259200 });
  await env.IMPORT.create({ id, params });
  return { id };
}
async function importStatus(env, id) {
  if (!/^imp-[a-z0-9]+$/.test(id)) throw new Error('Import inconnu.');
  const s = await (await env.IMPORT.get(id)).status();
  const j = JSON.parse((await env.JOBS?.get('j:' + id)) || '{}');
  return { status: s.status, k: j.k ?? 0, output: s.status === 'complete' ? s.output : null, error: s.error?.message || '' };
}

const CHECK_PROMPT = (src, r) => `Tu es un 2e chef qui relit une fiche recette écrite par une autre IA à partir d'une source. Ton but : qu'il n'y ait AUCUNE erreur dans la fiche.
Source :
${src}

Fiche à vérifier (JSON) :
${JSON.stringify(r)}

Vérifie point par point :
- chaque ingrédient est un objet {"q":nombre ou null,"u":"unité","n":"nom de l'ingrédient SANS la quantité","p":0 ou 1} ; aucun nom vide ou réduit à un chiffre ;
- aucun ingrédient de la source n'est oublié, aucun n'est inventé ; les quantités sont pour 2 personnes et cohérentes (pas 1 kg de sel) ;
- chaque ingrédient utilisé dans les étapes est dans la liste, et inversement ;
- les étapes sont dans le bon ordre, avec temps et températures plausibles ; le titre correspond au plat ;
- les temps (t, ta) et la difficulté (l) sont cohérents avec les étapes.
Corrige seulement ce qui est faux, garde tout le reste à l'identique (mêmes clés, même style).
Réponds en JSON : {"recette": la fiche complète corrigée (mêmes clés que l'entrée), "corrections": ["phrase courte par correction faite"]} . Si tout est juste, renvoie la fiche telle quelle et "corrections": [].`;

export class ImportFlow extends WorkflowEntrypoint {
  async run(event, step) {
    const env = this.env, p = event.payload, id = event.instanceId;
    const mark = k => env.JOBS?.put('j:' + id, JSON.stringify({ k, at: Date.now() }), { expirationTtl: 259200 });
    let src = { title: '', text: p.text || '', image: '', video: '', transcript: '' };
    if (p.url) {
      src = await step.do('lire le lien', { retries: { limit: 2, delay: '3 seconds', backoff: 'linear' }, timeout: '3 minutes' }, async () => {
        const d = await readLink(p.url, true);
        if (d.video && (d.text.length < 300 || !/\d/.test(d.text))) d.transcript = await transcribe(env, d.video).catch(() => '');
        return d;
      });
    }
    await mark(1);
    const ok = j => { const named = (Array.isArray(j?.i) ? j.i : []).filter(x => { const n = typeof x === 'string' ? x : Array.isArray(x) ? x.find(v => typeof v === 'string' && /[a-zà-ÿ]{3}/i.test(v)) : (x && (x.n || x.name || x.nom)); return typeof n === 'string' && /[a-zà-ÿ]{3}/i.test(n); }); return !!(j && j.t && Array.isArray(j.s) && j.s.length && named.length >= 2); };
    const r0 = await step.do('écrire la recette', { retries: { limit: 2, delay: '5 seconds', backoff: 'linear' }, timeout: '4 minutes' }, async (sc) => {
      const parts = [{ text: `Source : ${p.url || 'texte ou capture'}\nTitre : ${src.title || ''}\nTexte :\n${src.text || '(pas de texte)'}${src.transcript ? '\nCe qui est dit dans la vidéo :\n' + src.transcript : ''}` }];
      if (src.image) { const du = await toDataUrl(src.image, 1.2e6); if (du) parts.push({ inline_data: { mime_type: du.slice(5, du.indexOf(';')), data: du.split(',')[1] } }); }
      for (const b of p.imgs || []) parts.push({ inline_data: { mime_type: 'image/jpeg', data: b } });
      parts.push({ text: RECIPE_PROMPT(p.tastes, !src.text && !src.transcript && !(p.imgs || []).length) + ((sc?.attempt || 1) > 1 ? "\nATTENTION : la réponse précédente était inutilisable. Chaque ingrédient doit être un objet {\"q\":nombre,\"u\":unité,\"n\":\"nom\",\"p\":0 ou 1} avec un vrai nom dans n." : '') });
      const o = await askChain(env, { parts, json: true });
      const j = JSON.parse(o.text);
      if (!ok(j)) throw new Error("L'IA n'a pas su lire les ingrédients de cette recette. Réessaie.");
      return { ...j, ai: o.provider };
    });
    // Une 2e IA (autre fournisseur) relit la fiche et corrige les erreurs, sans rien inventer.
    const r = await step.do('vérifier la recette', { retries: { limit: 1, delay: '3 seconds' }, timeout: '3 minutes' }, async () => {
      try {
        const srcTxt = `Titre : ${src.title || ''}\nTexte :\n${(src.text || p.text || '').slice(0, 6000)}${src.transcript ? '\nCe qui est dit dans la vidéo :\n' + src.transcript.slice(0, 4000) : ''}`;
        const o = await askChain(env, { skip: r0.ai, json: true, parts: [{ text: CHECK_PROMPT(srcTxt, r0) }] });
        const j = JSON.parse(o.text), c = j.recette || j.recipe || j;
        if (!ok(c)) return r0;
        const out = { ...r0, ...c, ai: r0.ai, chk: o.provider };
        if (Array.isArray(j.corrections) && j.corrections.length) out.fix = j.corrections.slice(0, 8).map(String);
        return out;
      } catch (e) { return r0; }
    });
    await mark(2);
    const ph = await step.do('trouver la photo', { retries: { limit: 1, delay: '3 seconds' }, timeout: '3 minutes' }, async () => {
      let main = '', alts = [];
      if (src.image) main = await toDataUrl(src.image, 7e5);
      // Les miniatures Instagram ont souvent le titre écrit par-dessus : on les écarte
      let postImg = '';
      if (main && !(await cleanDish(env, main))) { postImg = main; main = ''; }
      if (env.PIXABAY_KEY && r.q) {
        const hits = await pixabay(env, r.q).catch(() => []);
        alts = hits.slice(0, 9).map(h => ({ thumb: h.webformatURL.replace('_640', '_340'), full: h.largeImageURL || h.webformatURL }));
        if (!main && hits[0]) main = await toDataUrl(hits[0].webformatURL, 7e5);
      }
      if (!main && env.AI) {
        try {
          const o = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', { prompt: `Appetizing overhead food photography of ${r.q || r.t}, home cooked, natural light, on a ceramic plate, shallow depth of field, no text`, steps: 6 });
          if (o?.image) main = 'data:image/jpeg;base64,' + o.image;
        } catch (e) { }
      }
      if (!main && postImg) main = postImg;
      return { main, alts };
    });
    await mark(3);
    return { recipe: r, ph: ph.main, alts: ph.alts, video: src.video || '', src: p.url || '' };
  }
}

// ---------- Photos des plats générées par IA (naturelles, gardées dans KV, servies sans code) ----------
const PH_STYLE = 'Real photograph taken with an iPhone by a guest at a good neighbourhood bistro: the dish was plated with care by a skilled chef, generous and appetising, but it is a real dish photographed as is. Natural light from a nearby window, true-to-life colours (not oversaturated), real textures with small natural imperfections (uneven browning, a drip of sauce, crumbs), slight natural depth of field, simple ceramic plate on a real table, framing a little off-centre. Must be indistinguishable from a genuine photo: no AI look, no glossy plastic sheen, no hyper-detailed perfection, no perfect symmetry, no studio lighting, no 3D render, no advertising. No text, no hands, no people, no glasses of water, no logos, nothing that is not in the dish.';
const b64u8 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
async function cleanDish(env, dataUrl) {
  try {
    const o = await askChain(env, { parts: [{ inline_data: { mime_type: dataUrl.slice(5, dataUrl.indexOf(';')), data: dataUrl.split(',')[1] } }, { text: 'Regarde cette image. Réponds uniquement en JSON : {"texte": true si un titre, des mots ou une légende sont écrits par-dessus l\'image (hors petit logo), sinon false, "plat": true si on voit bien le plat cuisiné en entier, sinon false}' }], json: true });
    const j = JSON.parse(o.text); return !j.texte && j.plat !== false;
  } catch (e) { return true; }
}
async function genPhoto(env, { id = '', prompt = '', title = '', ing = '' }) {
  if (!/^[a-z0-9-]{2,80}$/.test(id)) throw new Error('Identifiant de recette invalide.');
  const what = String(prompt || `${title}${ing ? ', with ' + ing : ''}`).slice(0, 700);
  const full = `${what}. ${PH_STYLE}`;
  const errs = [];
  let img = null, src = '';
  if (env.GEMINI_KEY) for (const m of ['gemini-2.5-flash-image', 'gemini-3-pro-image-preview']) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: full }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '3:2' } } }) });
      const j = await r.json();
      const part = (j.candidates?.[0]?.content?.parts || []).find(x => x.inlineData?.data);
      if (part) { img = b64u8(part.inlineData.data); src = m; break; }
      errs.push(m + ' ' + (j.error?.status || r.status));
    } catch (e) { errs.push(m + ' ' + e.message); }
  }
  // Cloudflare gratuit = 10 000 neurones/jour (remise à zéro 00:00 UTC). klein-4b ≈ 110 et schnell ≈ 100 neurones par photo
  // (≈ 90 photos/jour) ; klein-9b (≈ 1 400) et flux-2-dev (bien plus) vidaient le quota en quelques photos.
  const day = new Date().toISOString().slice(0, 10), cfOut = env.JOBS && await env.JOBS.get('cfq2:' + day);
  if (cfOut) errs.push('cloudflare quota du jour épuisé (' + cfOut + ')');
  if (!img && env.AI && !cfOut) for (const m of ['@cf/black-forest-labs/flux-2-klein-4b', '@cf/black-forest-labs/flux-1-schnell']) {
    try {
      let r;
      if (m.includes('flux-2')) { const f = new FormData(); f.append('prompt', full); f.append('width', '1024'); f.append('height', '672'); const fr = new Response(f); r = await env.AI.run(m, { multipart: { body: fr.body, contentType: fr.headers.get('content-type') } }); }
      else r = await env.AI.run(m, { prompt: full, steps: 8 });
      if (r?.image) { img = b64u8(r.image); src = m; break; }
      errs.push(m + ' vide');
    } catch (e) { const t = String(e.message || e); errs.push(m + ' ' + t.slice(0, 80)); if (/4006|neuron|allocation/i.test(t)) { await env.JOBS?.put('cfq2:' + day, t.slice(0, 60), { expirationTtl: 90000 }); break; } }
  }
  // NVIDIA (clé gratuite déjà en place) : FLUX.1 schnell, 1024×1024, quota séparé de Cloudflare
  if (!img && env.NVIDIA_KEY) for (const m of ['flux.1-dev', 'flux.1-schnell']) try {
    const r = await fetch('https://ai.api.nvidia.com/v1/genai/black-forest-labs/' + m, { method: 'POST', headers: { authorization: 'Bearer ' + env.NVIDIA_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ prompt: full.slice(0, 9000), width: 1024, height: 1024, steps: m === 'flux.1-dev' ? 30 : 4, seed: 0 }) });
    const j = await r.json().catch(() => ({})), a = j.artifacts?.[0];
    if (a?.base64 && a.finishReason === 'SUCCESS') { img = b64u8(a.base64); src = 'nvidia/' + m; break; }
    errs.push('nvidia ' + m + ' ' + (a?.finishReason || r.status));
  } catch (e) { errs.push('nvidia ' + m + ' ' + e.message); }
  if (!img) throw new Error('Aucune IA image disponible (' + errs.join(' · ') + ')');
  const v = Date.now().toString(36);
  await env.JOBS.put('ph:' + id, img, { metadata: { v, src, mime: img[0] === 0x89 ? 'image/png' : 'image/jpeg' } });
  return { ok: true, id, v, src };
}
async function servePhoto(env, id) {
  if (!/^[a-z0-9-]{2,80}$/.test(id) || !env.JOBS) return new Response('', { status: 404 });
  const { value, metadata } = await env.JOBS.getWithMetadata('ph:' + id, 'arrayBuffer');
  if (!value) return new Response('', { status: 404, headers: cors });
  return new Response(value, { headers: { ...cors, 'content-type': metadata?.mime || 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' } });
}

// ---------- Minuteurs : vraie notification même app fermée (Web Push, clés VAPID créées et gardées dans KV) ----------
const b64u = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => b64u8(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const te = new TextEncoder();
async function vapid(env) {
  let k = await env.JOBS.get('vapid', 'json');
  if (!k) {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    k = { jwk: await crypto.subtle.exportKey('jwk', kp.privateKey), pub: b64u(await crypto.subtle.exportKey('raw', kp.publicKey)) };
    await env.JOBS.put('vapid', JSON.stringify(k));
  }
  return k;
}
async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, len * 8));
}
async function sendPush(env, sub, data) {
  const k = await vapid(env), ep = new URL(sub.endpoint);
  const priv = await crypto.subtle.importKey('jwk', k.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const h = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), pl = b64u(te.encode(JSON.stringify({ aud: ep.origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://derck75.github.io/ce-soir/' })));
  const sig = b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, priv, te.encode(h + '.' + pl)));
  // Chiffrement aes128gcm (RFC 8291)
  const uaPub = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(auth, ecdh, cat(te.encode('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const ck = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, ck, cat(te.encode(JSON.stringify(data)), new Uint8Array([2]))));
  const head = new Uint8Array(21); head.set(salt, 0); new DataView(head.buffer).setUint32(16, 4096); head[20] = 65;
  const r = await fetch(sub.endpoint, { method: 'POST', headers: { Authorization: `vapid t=${h}.${pl}.${sig}, k=${k.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '900', Urgency: 'high' }, body: cat(head, asPub, ct) });
  return r.status;
}
async function startTimer(env, { sub, at, title = 'Minuteur terminé', body = '', tag = 'minuteur' }) {
  if (!env.TIMER) throw new Error("Le relais n'a pas encore les minuteurs.");
  if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth || !/^https:\/\//.test(sub.endpoint)) throw new Error('Abonnement aux notifications invalide.');
  const ms = Number(at) - Date.now(); if (!(ms > 0 && ms < 864e5)) throw new Error('Heure du minuteur invalide.');
  const id = 'tim-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  await env.TIMER.create({ id, params: { sub, at: Number(at), data: { title: String(title).slice(0, 80), body: String(body).slice(0, 160), tag: String(tag).slice(0, 40) } } });
  return { id };
}
async function cancelTimer(env, { id = '' }) {
  if (!/^tim-[a-z0-9]+$/.test(id) || !env.TIMER) return { ok: false };
  try { await (await env.TIMER.get(id)).terminate(); } catch (e) {}
  return { ok: true };
}
export class TimerFlow extends WorkflowEntrypoint {
  async run(event, step) {
    const p = event.payload;
    await step.sleepUntil('attente', new Date(p.at));
    return await step.do('notification', { retries: { limit: 2, delay: '5 seconds' } }, async () => {
      const st = await sendPush(this.env, p.sub, p.data);
      if (st >= 500) throw new Error('push ' + st);
      return st;
    });
  }
}

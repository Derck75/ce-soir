// Relais IA de « Ce soir on mange quoi » — Cloudflare Worker (gratuit). Déployé automatiquement depuis GitHub (dossier relais).
// Les clés restent ici, dans les secrets Cloudflare : jamais sur GitHub ni dans les téléphones.
// Secrets à créer (Settings > Variables and Secrets) : APP_TOKEN (obligatoire, un mot de passe au choix),
// puis ceux que tu as : GROQ_KEY, GEMINI_KEY, NVIDIA_KEY, PEXELS_KEY (facultatif).
// Binding Workers AI (Settings > Bindings > Workers AI) nommé AI : active l'IA Cloudflare sans clé.
// Ordre de secours modifiable avec la variable ORDER, ex. "groq,gemini,cloudflare,nvidia".

const MODELS = {
  groq: { text: ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'llama-3.1-8b-instant'], vision: ['meta-llama/llama-4-scout-17b-16e-instruct', 'meta-llama/llama-4-maverick-17b-128e-instruct'] },
  nvidia: { text: ['meta/llama-3.3-70b-instruct', 'mistralai/mistral-small-24b-instruct', 'meta/llama-3.1-70b-instruct'], vision: ['meta/llama-4-maverick-17b-128e-instruct', 'meta/llama-3.2-90b-vision-instruct'] },
  gemini: { text: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'], vision: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'] },
  cloudflare: { text: ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/mistralai/mistral-small-3.1-24b-instruct'], vision: ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/mistralai/mistral-small-3.1-24b-instruct'] },
};
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type,x-app-token', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Max-Age': '86400' };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' } });

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);
    if (url.pathname === '/') return J({ ok: true, app: 'ce-soir', token: !!env.APP_TOKEN, providers: available(env) });
    if (!env.APP_TOKEN || req.headers.get('x-app-token') !== env.APP_TOKEN) return J({ error: 'Code du relais incorrect.' }, 401);
    try {
      if (url.pathname === '/status') return J({ providers: available(env) });
      if (url.pathname === '/test') return J(await testAll(env));
      if (url.pathname === '/ai') return J(await askChain(env, await req.json()));
      if (url.pathname === '/link') { const d = await readLink((await req.json()).url); if (d.video && (d.text.length < 300 || !/\d/.test(d.text))) d.transcript = await transcribe(env, d.video).catch(e => ''); delete d.video; return J(d); }
      if (url.pathname === '/img') return J(await findImages(env, url.searchParams.get('q') || ''));
      if (url.pathname === '/raw') return rawImage(url.searchParams.get('u'));
      if (url.pathname === '/vid') return rawVideo(url.searchParams.get('u'));
      return J({ error: 'Chemin inconnu.' }, 404);
    } catch (e) { return J({ error: String(e.message || e) }, 500); }
  },
};

function available(env) {
  const all = (env.ORDER || 'groq,gemini,cloudflare,nvidia').split(',').map(s => s.trim());
  return all.filter(p => (p === 'groq' && env.GROQ_KEY) || (p === 'gemini' && env.GEMINI_KEY) || (p === 'nvidia' && env.NVIDIA_KEY) || (p === 'cloudflare' && env.AI));
}

// ---------- IA avec relais automatique ----------
async function askChain(env, { parts = [], json = true }) {
  const vision = parts.some(p => p.inline_data);
  const tried = [];
  for (const p of available(env)) {
    for (const m of MODELS[p][vision ? 'vision' : 'text']) {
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
  const base = p === 'groq' ? 'https://api.groq.com/openai/v1' : 'https://integrate.api.nvidia.com/v1';
  const key = p === 'groq' ? env.GROQ_KEY : env.NVIDIA_KEY;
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
    for (const m of MODELS[p].text) {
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

async function readLink(link) {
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
    } else text = strip(h).slice(0, 9000);
  }
  return { title: dec(title), text: (text || '').slice(0, 9000), image: image ? await toDataUrl(image) : '', source: link, video };
}

const jsonStr = s => { if (!s) return ''; try { return JSON.parse('"' + s.replace(/\\\\/g, '\\') + '"'); } catch (e) { return s.replace(/\\\//g, '/').replace(/\\u0026/g, '&'); } };

// ---------- écoute de la vidéo (reels sans légende) : Whisper chez Groq, sinon Cloudflare ----------
async function transcribe(env, videoUrl) {
  const r = await fetch(videoUrl, { headers: { 'user-agent': UA } });
  if (!r.ok) return '';
  const buf = await r.arrayBuffer();
  if (buf.byteLength > 24e6) return '';
  if (env.GROQ_KEY) {
    for (const model of ['whisper-large-v3-turbo', 'whisper-large-v3']) {
      const f = new FormData();
      f.append('file', new Blob([buf], { type: 'video/mp4' }), 'reel.mp4');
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

async function toDataUrl(src) {
  try {
    const r = await fetch(src, { headers: { 'user-agent': UA } });
    const ct = r.headers.get('content-type') || 'image/jpeg';
    if (!r.ok || !/^image\//.test(ct)) return '';
    const b = new Uint8Array(await r.arrayBuffer());
    if (b.length > 4e6) return '';
    let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
    return `data:${ct};base64,${btoa(s)}`;
  } catch (e) { return ''; }
}

// ---------- photos libres ----------
async function findImages(env, q) {
  if (!q) return { images: [] };
  let images = [];
  if (env.PEXELS_KEY) {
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

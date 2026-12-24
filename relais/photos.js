import { cors, Refus, appel, deBase64 } from './commun.js';
import { askChain } from './ia.js';
import { SEC } from './liens.js';

// ---------- photos libres ----------
export async function findImages(env, q) {
  if (!q) return { images: [] };
  let images = [];
  if (env.PIXABAY_KEY) images = (await pixabay(env, q)).map(h => ({ thumb: h.webformatURL.replace('_640', '_340'), full: h.largeImageURL || h.webformatURL }));
  if (images.length < 6 && env.PEXELS_KEY) {
    try {
      const j = await (await appel('https://api.pexels.com/v1/search?per_page=12&query=' + encodeURIComponent(q), { headers: { authorization: env.PEXELS_KEY } })).json();
      images = (j.photos || []).map(p => ({ thumb: p.src.medium, full: p.src.large }));
    } catch (e) { }
  }
  if (images.length < 6) {
    try {
      const j = await (await appel('https://api.openverse.org/v1/images/?page_size=12&mature=false&q=' + encodeURIComponent(q), { headers: { 'user-agent': 'ce-soir-recettes/1.0' } })).json();
      images = images.concat((j.results || []).map(p => ({ thumb: p.thumbnail || p.url, full: p.url })));
    } catch (e) { }
  }
  if (images.length < 6) {
    try {
      const j = await (await appel('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=900&gsrsearch=' + encodeURIComponent(q + ' food'), { headers: { 'user-agent': 'ce-soir-recettes/1.0' } })).json();
      images = images.concat(Object.values(j.query?.pages || {}).filter(p => /jpeg|png|webp/.test(p.imageinfo?.[0]?.mime)).map(p => ({ thumb: p.imageinfo[0].thumburl, full: p.imageinfo[0].thumburl })));
    } catch (e) { }
  }
  return { images: images.slice(0, 12) };
}

// ---------- Pixabay (clé PIXABAY_KEY). Les images choisies sont téléchargées dans l'app, jamais affichées depuis Pixabay en permanence ----------
export async function pixabay(env, q) {
  const words = q.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const go = async extra => {
    const u = 'https://pixabay.com/api/?' + new URLSearchParams({ key: env.PIXABAY_KEY, q: q.slice(0, 90), image_type: 'photo', safesearch: 'true', per_page: '30', ...extra });
    const r = await appel(u, { headers: { 'user-agent': 'CeSoirRecettes/1.0' } }, 8000); if (!r.ok) return [];
    return (await r.json()).hits || [];
  };
  let hits = await go({ category: 'food', orientation: 'horizontal' });
  if (hits.length < 4) hits = hits.concat(await go({ category: 'food' }));
  if (hits.length < 4 && words.length > 2) hits = hits.concat(await go({ q: words.slice(0, 2).join(' '), category: 'food' }));
  const score = h => words.reduce((n, w) => n + (h.tags.toLowerCase().includes(w) ? 3 : 0), 0) + Math.min(h.likes, 400) / 100;
  const seen = new Set();
  return hits.filter(h => !seen.has(h.id) && seen.add(h.id)).sort((a, b) => score(b) - score(a)).slice(0, 12);
}

// ---------- Photos des plats générées par IA (naturelles, gardées dans KV, servies sans code) ----------
const PH_STYLE = 'Real photograph taken with an iPhone by a guest at a good neighbourhood bistro: the dish was plated with care by a skilled chef, generous and appetising, but it is a real dish photographed as is. Natural light from a nearby window, true-to-life colours (not oversaturated), real textures with small natural imperfections (uneven browning, a drip of sauce, crumbs), slight natural depth of field, simple ceramic plate on a real table, framing a little off-centre. Must be indistinguishable from a genuine photo: no AI look, no glossy plastic sheen, no hyper-detailed perfection, no perfect symmetry, no studio lighting, no 3D render, no advertising. No text, no hands, no people, no glasses of water, no logos, nothing that is not in the dish.';
export async function cleanDish(env, dataUrl) {
  try {
    const o = await askChain(env, { parts: [{ inline_data: { mime_type: dataUrl.slice(5, dataUrl.indexOf(';')), data: dataUrl.split(',')[1] } }, { text: 'Regarde cette image. Réponds uniquement en JSON : {"texte": true si un titre, des mots ou une légende sont écrits par-dessus l\'image (hors petit logo), sinon false, "plat": true si on voit bien le plat cuisiné en entier, sinon false}' }], json: true });
    const j = JSON.parse(o.text); return !j.texte && j.plat !== false;
  } catch (e) { return true; }
}
export async function genPhoto(env, { id = '', prompt = '', title = '', ing = '' }) {
  if (!/^[a-z0-9-]{2,80}$/.test(id)) throw new Refus(400, 'Identifiant de recette invalide.', 'format');
  const what = String(prompt || `${title}${ing ? ', with ' + ing : ''}`).slice(0, 700);
  const full = `${what}. ${PH_STYLE}`;
  const errs = [];
  let img = null, src = '';
  if (env.GEMINI_KEY) for (const m of ['gemini-2.5-flash-image', 'gemini-3-pro-image-preview']) {
    try {
      const r = await appel(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
        body: JSON.stringify({ contents: [{ parts: [{ text: full }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '3:2' } } }) }, 40000);
      const j = await r.json();
      const part = (j.candidates?.[0]?.content?.parts || []).find(x => x.inlineData?.data);
      if (part) { img = deBase64(part.inlineData.data); src = m; break; }
      errs.push(m + ' ' + (j.error?.status || r.status));
    } catch (e) { errs.push(m + ' ' + motif(e)); }
  }
  // Cloudflare gratuit = 10 000 neurones/jour (remise à zéro 00:00 UTC). klein-4b ≈ 110 et schnell ≈ 100 neurones par photo
  // (≈ 90 photos/jour) ; klein-9b (≈ 1 400) et flux-2-dev (bien plus) vidaient le quota en quelques photos.
  const day = new Date().toISOString().slice(0, 10), cfOut = env.JOBS && await env.JOBS.get('cfq2:' + day);
  if (cfOut) errs.push('cloudflare quota du jour épuisé');
  if (!img && env.AI && !cfOut) for (const m of ['@cf/black-forest-labs/flux-2-klein-4b', '@cf/black-forest-labs/flux-1-schnell']) {
    try {
      let r;
      if (m.includes('flux-2')) { const f = new FormData(); f.append('prompt', full); f.append('width', '1024'); f.append('height', '672'); const fr = new Response(f); r = await env.AI.run(m, { multipart: { body: fr.body, contentType: fr.headers.get('content-type') } }); }
      else r = await env.AI.run(m, { prompt: full, steps: 8 });
      if (r?.image) { img = deBase64(r.image); src = m; break; }
      errs.push(m + ' vide');
    } catch (e) { const t = String(e.message || e); errs.push(m + ' ' + motif(e)); if (/4006|neuron|allocation/i.test(t)) { await env.JOBS?.put('cfq2:' + day, '1', { expirationTtl: 90000 }); break; } }
  }
  // NVIDIA (clé gratuite déjà en place) : FLUX.1 schnell, 1024×1024, quota séparé de Cloudflare
  if (!img && env.NVIDIA_KEY) for (const m of ['flux.1-dev', 'flux.1-schnell']) try {
    const r = await appel('https://ai.api.nvidia.com/v1/genai/black-forest-labs/' + m, { method: 'POST', headers: { authorization: 'Bearer ' + env.NVIDIA_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ prompt: full.slice(0, 9000), width: 1024, height: 1024, steps: m === 'flux.1-dev' ? 30 : 4, seed: 0 }) }, 40000);
    const j = await r.json().catch(() => ({})), a = j.artifacts?.[0];
    if (a?.base64 && a.finishReason === 'SUCCESS') { img = deBase64(a.base64); src = 'nvidia/' + m; break; }
    errs.push('nvidia ' + m + ' ' + (a?.finishReason || r.status));
  } catch (e) { errs.push('nvidia ' + m + ' ' + motif(e)); }
  if (!img) throw new Refus(502, 'Aucune IA image disponible (' + errs.join(' · ') + ')', /quota|neuron|429|RESOURCE/i.test(errs.join()) ? 'quota' : 'ia');
  const v = Date.now().toString(36);
  await env.JOBS.put('ph:' + id, img, { metadata: { v, src, mime: img[0] === 0x89 ? 'image/png' : 'image/jpeg' } });
  return { ok: true, id, v, src };
}
const motif = e => e.name === 'TimeoutError' ? 'trop lent' : /4006|neuron|allocation|quota/i.test(e.message) ? 'quota du jour épuisé' : 'en panne';
export async function servePhoto(env, id, v) {
  if (!/^[a-z0-9-]{2,80}$/.test(id) || !env.JOBS) return new Response('', { status: 404 });
  const { value, metadata } = await env.JOBS.getWithMetadata('ph:' + id, 'arrayBuffer');
  if (!value) return new Response('', { status: 404, headers: cors });
  // Juste après une photo refaite, KV peut encore rendre l'ancienne : on ne la laisse pas se faire garder sous la nouvelle adresse
  const ajour = !v || !metadata?.v || v.endsWith(metadata.v);
  return new Response(value, { headers: { ...cors, ...SEC, 'content-type': metadata?.mime || 'image/jpeg', 'cache-control': ajour ? 'public, max-age=31536000, immutable' : 'no-store' } });
}

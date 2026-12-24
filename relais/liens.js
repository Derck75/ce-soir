import { UA, cors, Refus, appel, sitePublic, octets, page, enBase64 } from './commun.js';

// ---------- lecture d'un lien (Instagram, TikTok, YouTube, site de recettes) ----------
const dec = s => String(s || '').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ');
const meta = (h, k) => dec((h.match(new RegExp(`<meta[^>]+(?:property|name)=["']${k}["'][^>]+content=["']([^"']*)`, 'i')) || h.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${k}["']`, 'i')) || [])[1] || '');
const strip = h => dec(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|h\d|div)>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();

export async function readLink(link, keepUrl) {
  const u = sitePublic(link);
  if (!u) throw new Refus(400, 'Lien invalide.', 'lien');
  let title = '', text = '', image = '', recipe = null, video = '';
  if (chez(u, 'instagram.com')) {
    const code = (u.pathname.match(/\/(?:p|reel|reels|tv)\/([^/?#]+)/) || [])[1];
    if (!code) throw new Refus(400, 'Lien Instagram non reconnu.', 'lien');
    const kind = /\/reels?\//.test(u.pathname) ? 'reel' : 'p';
    try {
      const h = await page(`https://www.instagram.com/${kind}/${code}/embed/captioned/`, { headers: { 'user-agent': UA } });
      const cap = (h.match(/<div class="Caption"[^>]*>([\s\S]*?)<div class="CaptionComments"/) || h.match(/<div class="Caption"[^>]*>([\s\S]*?)<\/div>/) || [])[1];
      if (cap) text = strip(cap.replace(/<a class="CaptionUsername"[\s\S]*?<\/a>/, ''));
      image = dec((h.match(/<img[^>]+class="[^"]*EmbeddedMediaImage[^"]*"[^>]+src="([^"]+)"/) || [])[1] || '');
      video = jsonStr((h.match(/\\?"video_url\\?":\\?"((?:[^"\\]|\\.)*?)\\?"/) || [])[1]);
    } catch (e) { }
    if (!text || !image) {
      const h = await page(`https://www.instagram.com/${kind}/${code}/`, { headers: { 'user-agent': 'facebookexternalhit/1.1' } });
      text = text || meta(h, 'og:description') || meta(h, 'description');
      image = image || meta(h, 'og:image');
      title = meta(h, 'og:title');
      video = video || meta(h, 'og:video') || meta(h, 'og:video:secure_url');
    }
  } else if (chez(u, 'tiktok.com')) {
    const j = JSON.parse(await page('https://www.tiktok.com/oembed?url=' + encodeURIComponent(link)));
    title = j.author_name || ''; text = j.title || ''; image = j.thumbnail_url || '';
  } else if (chez(u, 'youtube.com') || chez(u, 'youtu.be')) {
    const j = JSON.parse(await page('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(link)));
    title = j.title || ''; image = j.thumbnail_url || '';
    const h = await page(link, { headers: { 'user-agent': UA, 'accept-language': 'fr' } });
    text = (h.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/) || [])[1]?.replace(/\\n/g, '\n').replace(/\\"/g, '"') || meta(h, 'og:description');
  } else {
    const h = await page(link, { headers: { 'user-agent': UA, 'accept-language': 'fr' } });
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

const chez = (u, site) => u.hostname === site || u.hostname.endsWith('.' + site);
const jsonStr = s => { if (!s) return ''; try { return JSON.parse('"' + s.replace(/\\\\/g, '\\') + '"'); } catch (e) { return s.replace(/\\\//g, '/').replace(/\\u0026/g, '&'); } };

// ---------- écoute de la vidéo (reels sans légende) : Whisper chez Groq, sinon Cloudflare ----------
export async function transcribe(env, videoUrl, raw, mime) {
  let buf = raw;
  if (!buf) { if (!sitePublic(videoUrl)) return ''; const r = await appel(videoUrl, { headers: { 'user-agent': UA } }, 30000); if (!r.ok) return ''; buf = await octets(r, 24e6); }
  if (!buf || buf.byteLength > 24e6) return '';
  if (env.GROQ_KEY) {
    for (const model of ['whisper-large-v3-turbo', 'whisper-large-v3']) {
      const f = new FormData();
      f.append('file', new Blob([buf], { type: mime || 'video/mp4' }), mime ? 'voix.' + (/mp4|m4a|aac/.test(mime) ? 'm4a' : /ogg/.test(mime) ? 'ogg' : 'webm') : 'reel.mp4');
      f.append('model', model); f.append('response_format', 'json'); f.append('language', 'fr');
      const t = await appel('https://api.groq.com/openai/v1/audio/transcriptions', { method: 'POST', headers: { authorization: 'Bearer ' + env.GROQ_KEY }, body: f }, 25000).catch(() => null);
      if (t?.ok) { const j = await t.json(); if (j.text) return j.text.slice(0, 6000); }
    }
  }
  if (env.AI) {
    try {
      const o = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: enBase64(new Uint8Array(buf)), language: 'fr' });
      if (o?.text) return o.text.slice(0, 6000);
    } catch (e) { }
  }
  return '';
}

export async function toDataUrl(src, max = 4e6) {
  try {
    if (!sitePublic(src)) return '';
    const r = await appel(src, { headers: { 'user-agent': UA } });
    const ct = r.headers.get('content-type') || 'image/jpeg';
    if (!r.ok || !/^image\//.test(ct)) return '';
    const b = await octets(r, max);
    return b ? `data:${ct};base64,${enBase64(b)}` : '';
  } catch (e) { return ''; }
}

// Image ou vidéo d'un autre site, que le téléphone ne peut pas lire lui-même. La vidéo passe au fil de l'eau, coupée au-delà de la limite.
export async function rawImage(u) {
  if (!sitePublic(u, true)) throw new Refus(400, 'Lien invalide.', 'lien');
  const r = await appel(u, { headers: { 'user-agent': UA } }), ct = r.headers.get('content-type') || '';
  if (!r.ok || !/^image\/(jpe?g|png|webp|gif|avif)/.test(ct)) throw new Refus(400, 'Pas une image.', 'type');
  const b = await octets(r, 8e6); if (!b) throw new Refus(413, 'Image trop lourde.', 'taille');
  return new Response(b, { headers: { ...cors, ...SEC, 'content-type': ct, 'cache-control': 'private, max-age=86400' } });
}
export async function rawVideo(u) {
  if (!sitePublic(u, true)) throw new Refus(400, 'Lien invalide.', 'lien');
  const r = await appel(u, { headers: { 'user-agent': UA } }, 60000), ct = r.headers.get('content-type') || '', max = 40e6;
  if (!r.ok || !/^(video\/|application\/octet-stream)/.test(ct)) throw new Refus(400, 'Pas une vidéo.', 'type');
  if (+(r.headers.get('content-length') || 0) > max) { r.body?.cancel().catch(() => {}); throw new Refus(413, 'Vidéo trop lourde.', 'taille'); }
  let n = 0;
  const borne = new TransformStream({ transform(m, c) { n += m.byteLength; if (n > max) c.error(new Error('Vidéo trop lourde.')); else c.enqueue(m); } });
  return new Response(r.body.pipeThrough(borne), { headers: { ...cors, ...SEC, 'content-type': 'video/mp4', 'cache-control': 'no-store' } });
}
// Un fichier venu d'ailleurs n'est jamais interprété comme une page
export const SEC = { 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" };

// ---------- Outils communs du relais : réponses, limites de temps et de taille, adresses permises ----------
export const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
export const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type,x-app-token', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Max-Age': '86400' };
export const J = (o, s = 200) => new Response(typeof o === 'string' ? o : JSON.stringify(o), { status: s, headers: { ...cors, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
// Erreur prévue : son texte est montré tel quel dans l'app, son code sert à l'app pour décider quoi faire
export class Refus extends Error { constructor(statut, texte, code = '') { super(texte); this.statut = statut; this.code = code; } }

// Toute requête sortante a une limite de temps
export const appel = (url, opt = {}, ms = 15000) => fetch(url, { ...opt, signal: opt.signal || AbortSignal.timeout(ms) });
// Seuls de vrais sites publics sont visités : ni adresse IP, ni nom interne, ni port ou identifiant glissé dans le lien
export function sitePublic(lien, seulementHttps) {
  let u; try { u = new URL(String(lien || '')); } catch (e) { return null; }
  if (!(seulementHttps ? /^https:$/ : /^https?:$/).test(u.protocol) || u.port || u.username || u.password) return null;
  return /^([a-z0-9_-]+\.)+(?=[a-z0-9-]*[a-z])[a-z0-9-]{2,}$/i.test(u.hostname) && !/\.(local|localhost|internal|intranet|lan|home|corp|arpa)$/i.test(u.hostname) ? u : null;
}
// Visite une adresse donnée par quelqu'un (lien, photo, vidéo) : chaque redirection est contrôlée comme la première, cinq au plus
export async function visiter(lien, opt = {}, ms = 15000, seulementHttps = false) {
  const signal = AbortSignal.timeout(ms); let u = sitePublic(lien, seulementHttps);
  for (let k = 0; u && k <= 5; k++) {
    const r = await fetch(u.href, { ...opt, signal, redirect: 'manual' }), suite = r.status >= 300 && r.status < 400 && r.headers.get('location');
    if (!suite) return r;
    r.body?.cancel().catch(() => {});
    u = sitePublic(URL.canParse(suite, u) && new URL(suite, u).href, seulementHttps);
  }
  throw new Refus(400, 'Ce lien mène à une adresse refusée.', 'lien');
}
// Lit au plus max octets, sans jamais charger davantage en mémoire. null : trop lourd.
export async function octets(r, max) {
  if (+(r.headers.get('content-length') || 0) > max) { r.body?.cancel().catch(() => {}); return null; }
  const morceaux = []; let n = 0;
  for await (const m of r.body || []) { n += m.byteLength; if (n > max) return null; morceaux.push(m); }
  const o = new Uint8Array(n); let i = 0; for (const m of morceaux) { o.set(m, i); i += m.byteLength; }
  return o;
}
export async function page(url, opt, ms = 12000) {
  const r = await visiter(url, opt, ms), b = await octets(r, 3e6);
  if (!b) throw new Refus(413, 'Cette page est trop lourde.');
  return new TextDecoder().decode(b);
}
export async function corps(req, max = 8e6) {
  const b = await octets(req, max); if (!b) throw new Refus(413, 'Envoi trop lourd.', 'taille');
  try { const o = JSON.parse(new TextDecoder().decode(b)); if (o && typeof o === 'object') return o; } catch (e) { }
  throw new Refus(400, 'Demande illisible.', 'format');
}
export const enBase64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
export const deBase64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
// Type d'une image d'après le site qui l'envoie : un seul type connu, sans rien autour. Vide sinon.
export const genreImage = r => (/^\s*(image\/(?:jpe?g|png|webp|gif|avif))\s*(?:;|$)/i.exec(r.headers.get('content-type') || '') || [])[1]?.toLowerCase() || '';
export const typeImage = b => b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 ? 'image/webp' : '';

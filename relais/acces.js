import { J } from './commun.js';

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
export async function verifierCode(req, env) {
  const code = req.headers.get('x-app-token');
  const faux = () => J({ error: 'Code du relais incorrect.', code: 'code' }, 401);
  if (!env.APP_TOKEN || !code) return faux();
  const ip = adresse(req), cle = 'bloc:' + ip;
  const trop = () => J({ error: 'Trop de codes faux. Réessaie dans 10 minutes.', code: 'bloque' }, 429);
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

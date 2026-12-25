// Relais de « Ce soir » (Cloudflare Worker) : garde les clés des IA, lit les liens, partage les données entre téléphones.
// Déployé par Cloudflare à chaque fusion sur main (réglages : wrangler.toml). Secrets, dans Cloudflare > Settings > Variables and Secrets :
// APP_TOKEN (obligatoire, un code long au choix) puis, facultatifs, GROQ_KEY, GEMINI_KEY, MISTRAL_KEY, OPENROUTER_KEY, NVIDIA_KEY, PIXABAY_KEY, PEXELS_KEY.
// La variable ORDER change l'ordre des IA (ex. « groq,gemini,cloudflare »).
import { cors, J, Refus, corps, octets } from './commun.js';
import { verifierCode } from './acces.js';
import { available, askChain, testAll } from './ia.js';
import { readLink, transcribe, rawImage, rawVideo } from './liens.js';
import { findImages, genPhoto, servePhoto } from './photos.js';
import { startImport, importStatus } from './import.js';
import { vapid, startTimer, cancelTimer } from './minuteurs.js';
import { foyer, plafond, echanger, deposerPhoto, photoFoyer } from './foyer.js';
export { ImportFlow } from './import.js';
export { TimerFlow } from './minuteurs.js';
export { Foyer } from './foyer.js';

// Une ligne par service. q = paramètres de l'adresse.
const ROUTES = {
  'GET /status': env => ({ providers: available(env) }),
  'GET /test': env => testAll(env),
  'POST /ai': async (env, req) => { await plafond(env, 'ia', 400); return askChain(env, await corps(req)); },
  // Dictée : l'audio est transcrit puis oublié (rien n'est gardé)
  'POST /stt': async (env, req) => {
    await plafond(env, 'voix', 100);
    const b = await octets(req, 24e6); if (!b) throw new Refus(413, 'Message trop long.', 'taille');
    return { text: await transcribe(env, '', b, (req.headers.get('content-type') || 'audio/webm').split(';')[0]) };
  },
  'POST /link': async (env, req) => {
    const d = await readLink((await corps(req)).url);
    if (d.video && (d.text.length < 300 || !/\d/.test(d.text))) d.transcript = await transcribe(env, d.video).catch(() => '');
    return d;
  },
  'GET /img': (env, req, q) => findImages(env, (q.get('q') || '').slice(0, 200)),
  'POST /import': async (env, req) => { await plafond(env, 'ia', 400); return startImport(env, await corps(req)); },
  'GET /import': (env, req, q) => importStatus(env, q.get('id') || ''),
  'GET /raw': (env, req, q) => rawImage(q.get('u')),
  'GET /vid': (env, req, q) => rawVideo(q.get('u')),
  'POST /gen': async (env, req) => { await plafond(env, 'photo', 60); return genPhoto(env, await corps(req)); },
  'GET /push/key': async env => ({ key: (await vapid(env)).pub }),
  'POST /timer': async (env, req) => startTimer(env, await corps(req), new URL(req.url).origin),
  'POST /timer/cancel': async (env, req) => cancelTimer(env, await corps(req)),
  'POST /foyer': (env, req) => echanger(env, req),
  'POST /foyer/effacer': async env => { const r = await foyer(env).effacer(); await viderDepots(env); return r; },
  'POST /photo': (env, req) => deposerPhoto(env, req),
  // Ancien partage (Firebase) : lu une dernière fois par les téléphones qui passent au nouveau. À retirer avec sources/app/ancien-partage.js.
  'GET /sync/cfg': async env => ({ code: (await env.JOBS?.get('synccfg')) || '' }),
  'POST /sync/cfg': async (env, req) => {
    const b = await corps(req), cur = await env.JOBS.get('synccfg');
    if (b.code && (!cur || b.force)) await env.JOBS.put('synccfg', String(b.code).slice(0, 2000));
    return { ok: true, code: b.force || !cur ? b.code : cur };
  },
};

// Ce que le relais garde hors du foyer : photos de plats faites par l'IA, imports des trois derniers jours, adresse de l'ancien partage
async function viderDepots(env) {
  await env.JOBS?.delete('synccfg');
  for (const prefix of ['ph:', 'j:']) for (let cursor, suite = !!env.JOBS; suite;) {
    const l = await env.JOBS.list({ prefix, cursor });
    await Promise.all(l.keys.map(k => env.JOBS.delete(k.name)));
    suite = !l.list_complete; cursor = l.cursor;
  }
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url), chemin = url.pathname.replace(/^\/api(?=\/|$)/, '').replace(/\/+$/, '') || '/';
    try {
      // Public : l'état du relais (sans rien de secret), les photos de plats faites par l'IA, et celles des recettes du foyer, dont l'adresse ne se devine pas
      if (chemin === '/') return J({ ok: true, app: 'ce-soir', token: !!env.APP_TOKEN, providers: available(env), partage: !!env.FOYER });
      if (chemin.startsWith('/ph/')) return await servePhoto(env, chemin.slice(4).replace(/\.jpg$/, ''), url.searchParams.get('v'));
      if (/^\/photo\/./.test(chemin)) return await photoFoyer(env, chemin.slice(7));
      const refus = await verifierCode(req, env); if (refus) return refus;
      const f = ROUTES[`${req.method} ${chemin}`];
      if (!f) return J({ error: 'Chemin inconnu.', code: 'chemin' }, 404);
      const r = await f(env, req, url.searchParams);
      return r instanceof Response ? r : J(r);
    } catch (e) {
      if (e instanceof Refus) return J({ error: e.message, code: e.code }, e.statut);
      console.error(chemin, e.name); // ni le message ni la demande : ils peuvent contenir ce que la personne a écrit
      return J({ error: e.name === 'TimeoutError' ? 'Le site n\'a pas répondu à temps.' : 'Le relais a rencontré un problème, réessaie.', code: 'panne' }, 500);
    }
  },
};

import { WorkflowEntrypoint } from 'cloudflare:workers';
import { Refus } from './commun.js';
import { askChain } from './ia.js';
import { readLink, transcribe, toDataUrl } from './liens.js';
import { pixabay, cleanDish } from './photos.js';

// En arrière-plan, personne n'attend devant l'écran : les IA ont plus de temps
const LONG = { delai: 60000, total: 150000 };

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

export async function startImport(env, p) {
  if (!env.IMPORT) throw new Refus(501, "Le relais n'a pas encore l'import en arrière-plan. Réessaie dans une minute.", 'absent');
  const id = 'imp-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const params = { url: String(p.url || '').slice(0, 500), text: String(p.text || '').slice(0, 9000), imgs: (p.imgs || []).slice(0, 3), tastes: String(p.tastes || '').slice(0, 1500) };
  await env.JOBS?.put('j:' + id, JSON.stringify({ k: 0, at: Date.now() }), { expirationTtl: 259200 });
  await env.IMPORT.create({ id, params });
  return { id };
}
export async function importStatus(env, id) {
  if (!/^imp-[a-z0-9]+$/.test(id)) throw new Refus(404, 'Import inconnu.', 'inconnu');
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
      const o = await askChain(env, { parts, json: true }, LONG);
      const j = JSON.parse(o.text);
      if (!ok(j)) throw new Error("L'IA n'a pas su lire les ingrédients de cette recette. Réessaie.");
      return { ...j, ai: o.provider };
    });
    // Une 2e IA (autre fournisseur) relit la fiche et corrige les erreurs, sans rien inventer.
    const r = await step.do('vérifier la recette', { retries: { limit: 1, delay: '3 seconds' }, timeout: '3 minutes' }, async () => {
      try {
        const srcTxt = `Titre : ${src.title || ''}\nTexte :\n${(src.text || p.text || '').slice(0, 6000)}${src.transcript ? '\nCe qui est dit dans la vidéo :\n' + src.transcript.slice(0, 4000) : ''}`;
        const o = await askChain(env, { skip: r0.ai, json: true, parts: [{ text: CHECK_PROMPT(srcTxt, r0) }] }, LONG);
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

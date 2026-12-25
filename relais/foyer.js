import { DurableObject } from 'cloudflare:workers';
import { cors, J, Refus, corps, octets, typeImage } from './commun.js';
import { SEC } from './liens.js';

// ---------- Foyer : ce que partagent les téléphones d'une même maison. Une seule base par relais, gardée en Europe ----------
// Chaque donnée a un chemin (["favs","bo-bun"], ["r","perso-1"]…) et le numéro de sa dernière modification (n).
// Un téléphone envoie ce qu'il a changé et reçoit ce qui a changé depuis son dernier passage : jamais tout, jamais deux fois.
const PREMIERS = new Set(['r', 'favs', 'hidden', 'homeX', 'xtra', 'home', 'need', 'chk', 'gph', 'eq', 'week', 'skip', 'vt', 'cart', 'hist', 'pf3', 'defPortions']);
const JOUR = 864e5, VALEUR_MAX = 1.5e6, OPS_MAX = 500, PHOTO_MAX = 3e6, BASE_MAX = 8e8;
const cheminOk = p => Array.isArray(p) && p.length >= 1 && p.length <= 3 && PREMIERS.has(p[0]) && p.every(x => typeof x === 'string' && x.length <= 200 && x !== '__proto__');

export class Foyer extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => this.sql.exec(`
      CREATE TABLE IF NOT EXISTS e(k TEXT PRIMARY KEY, v TEXT, n INTEGER NOT NULL); -- données ; v vide = effacé
      CREATE INDEX IF NOT EXISTS e_n ON e(n);
      CREATE TABLE IF NOT EXISTS d(dev TEXT PRIMARY KEY, lot INTEGER, n INTEGER, at INTEGER); -- dernier envoi reçu de chaque téléphone
      CREATE TABLE IF NOT EXISTS s(k TEXT PRIMARY KEY, v TEXT); -- photo de départ, pour comparer au premier passage de l'autre téléphone
      CREATE TABLE IF NOT EXISTS p(id TEXT PRIMARY KEY, mime TEXT, b BLOB, at INTEGER, seule INTEGER); -- photos ; seule = sans recette depuis
      CREATE TABLE IF NOT EXISTS q(k TEXT PRIMARY KEY, c INTEGER); -- compteurs du jour
      CREATE TABLE IF NOT EXISTS m(k TEXT PRIMARY KEY, v TEXT);`));
  }
  lire(k) { return this.sql.exec('SELECT v FROM m WHERE k = ?', k).toArray()[0]?.v || ''; }
  noter(k, v) { this.sql.exec('INSERT INTO m(k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v', k, String(v)); }
  epoque() { let ep = this.lire('ep'); if (!ep) this.noter('ep', ep = crypto.randomUUID().slice(0, 8)); return ep; }
  // Écrit les changements sous le numéro n. Rien ne bouge si la valeur est déjà la bonne. Rend le nombre de changements et les refus.
  ecrire(ops, n) {
    let faits = 0; const refus = [];
    for (const o of ops) {
      const [p, v] = Array.isArray(o) ? o : [], txt = v == null ? null : JSON.stringify(v);
      if (!cheminOk(p) || (txt && txt.length > VALEUR_MAX)) { refus.push(p); continue; }
      const k = JSON.stringify(p);
      faits += (txt === null ? this.sql.exec('UPDATE e SET v = NULL, n = ? WHERE k = ? AND v IS NOT NULL RETURNING k', n, k)
        : this.sql.exec('INSERT INTO e(k, v, n) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, n = excluded.n WHERE e.v IS NOT excluded.v RETURNING k', k, txt, n)).toArray().length;
    }
    return { faits, refus };
  }
  // Un échange : le téléphone (dev) envoie son lot et le numéro n qu'il connaît, il reçoit la suite. Tout ou rien.
  echange({ ep = '', n = 0, dev = '', lot = 0, ops = [], semis = 0, ouvrir = 0, depart = null, ref = 0 }) {
    dev = String(dev).slice(0, 40); lot = Math.trunc(+lot) || 0; n = +n || 0; if (!Array.isArray(ops)) ops = [];
    return this.ctx.storage.transactionSync(() => {
      const ici = this.epoque(); let c = +this.lire('n') || 0;
      if (this.lire('ferme') && !(semis && ouvrir)) return rep({ ep: ici, ferme: 1 });
      if (semis && c) return rep({ ep: ici, n: c, deja: 1 }); // un autre téléphone a été plus rapide
      if (semis) { // premier téléphone de la maison : ses données deviennent celles du foyer
        const { refus } = this.ecrire(ops, 1);
        for (const [p, v] of Array.isArray(depart) ? depart : ops) if (cheminOk(p) && v != null) this.sql.exec('INSERT OR REPLACE INTO s(k, v) VALUES (?, ?)', JSON.stringify(p), JSON.stringify(v));
        this.noter('n', 1); this.noter('ferme', '');
        return rep({ ep: ici, n: 1, seme: 1, refus });
      }
      if (ep !== ici) return rep({ ep: ici, n: c, autre: 1 }, c ? this.sql.exec('SELECT k, v FROM e WHERE v IS NOT NULL').toArray() : [], c && ref ? this.sql.exec('SELECT k, v FROM s').toArray() : null);
      let mien = -1, refus = [];
      if (ops.length) {
        const vu = this.sql.exec('SELECT lot, n FROM d WHERE dev = ?', dev).toArray()[0];
        if (vu && lot <= vu.lot) mien = lot === vu.lot ? vu.n : -1; // déjà reçu : la réponse s'était perdue, ou une copie arrive en retard
        else {
          const f = this.ecrire(ops.slice(0, OPS_MAX), c + 1); refus = f.refus;
          if (f.faits) { mien = ++c; this.noter('n', c); }
          this.sql.exec('INSERT INTO d(dev, lot, n, at) VALUES (?, ?, ?, ?) ON CONFLICT(dev) DO UPDATE SET lot = excluded.lot, n = excluded.n, at = excluded.at', dev, lot, mien, Date.now());
          this.menage();
        }
      }
      return rep({ ep: ici, n: c, lot, refus }, this.sql.exec('SELECT k, v FROM e WHERE n > ? AND n <> ?', n, mien).toArray());
    });
  }
  // Une fois par jour : téléphones silencieux depuis un an, photos qu'aucune recette n'utilise depuis 30 jours, vieux compteurs
  menage(t = Date.now()) {
    if (+this.lire('menage') > t - JOUR) return;
    this.noter('menage', t);
    this.sql.exec('DELETE FROM d WHERE at < ?', t - 365 * JOUR);
    this.sql.exec(`UPDATE p SET seule = CASE WHEN EXISTS (SELECT 1 FROM e WHERE v IS NOT NULL AND k LIKE '["r",%' AND instr(v, p.id)) THEN NULL ELSE coalesce(seule, ?) END`, t);
    this.sql.exec('DELETE FROM p WHERE seule < ?', t - 30 * JOUR);
    this.sql.exec('DELETE FROM q WHERE k < ?', new Date(t - 2 * JOUR).toISOString().slice(0, 10));
  }
  ajouterPhoto(id, mime, b) {
    if (this.sql.databaseSize > BASE_MAX) return false;
    this.sql.exec('INSERT INTO p(id, mime, b, at) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET seule = NULL', id, mime, b, Date.now());
    return true;
  }
  photo(id) { return this.sql.exec('SELECT mime, b FROM p WHERE id = ?', id).toArray()[0] || null; }
  // Compteur du jour : vrai tant que la limite n'est pas atteinte
  compter(quoi, max) {
    const k = new Date().toISOString().slice(0, 10) + '|' + quoi;
    return this.sql.exec('INSERT INTO q(k, c) VALUES (?, 1) ON CONFLICT(k) DO UPDATE SET c = c + 1 RETURNING c', k).toArray()[0].c <= max;
  }
  // Tout effacer : les autres téléphones l'apprennent, arrêtent le partage et gardent ce qu'ils ont
  effacer() {
    this.ctx.storage.transactionSync(() => { for (const t of ['e', 'd', 's', 'p', 'm']) this.sql.exec('DELETE FROM ' + t); this.epoque(); this.noter('ferme', '1'); });
    return { ok: true };
  }
}
// Les valeurs sont déjà du JSON : elles sont recopiées telles quelles, sans être relues
const paires = L => '[' + L.map(r => `[${r.k},${r.v ?? 'null'}]`).join(',') + ']';
const rep = (o, set, ref) => JSON.stringify(o).slice(0, -1) + (set ? ',"set":' + paires(set) : '') + (ref ? ',"ref":' + paires(ref) : '') + '}';

// La base vit dans l'Union européenne ; seul l'essai local (workerd) ne connaît pas ce réglage
export function foyer(env) {
  if (!env.FOYER) throw new Refus(501, "Le relais n'a pas encore le partage.", 'absent');
  let ns = env.FOYER;
  try { ns = ns.jurisdiction('eu'); } catch (e) { if (!/not implemented|workerd/i.test(e.message)) throw e; }
  return ns.get(ns.idFromName('foyer'));
}
// Garde-fou si le code fuit : au-delà, le relais refuse jusqu'au lendemain (minuit, heure universelle)
export async function plafond(env, quoi, max) {
  if (env.FOYER && !await foyer(env).compter(quoi, max)) throw new Refus(429, 'Limite du jour atteinte pour ce service, réessaie demain.', 'plafond');
}
export async function echanger(env, req) { return J(await foyer(env).echange(await corps(req))); }
// Photo d'une recette : son nom est son empreinte, la même photo n'est donc gardée qu'une fois et personne ne peut deviner son adresse
export async function deposerPhoto(env, req) {
  const b = await octets(req, PHOTO_MAX); if (!b) throw new Refus(413, 'Photo trop lourde.', 'taille');
  const mime = typeImage(b); if (!mime) throw new Refus(415, 'Ce fichier n\'est pas une photo.', 'type');
  const id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('');
  if (!await foyer(env).ajouterPhoto(id, mime, b)) throw new Refus(507, 'Le relais est plein.', 'plein');
  return J({ id });
}
export async function photoFoyer(env, id) {
  const p = /^[0-9a-f]{64}$/.test(id) && env.FOYER ? await foyer(env).photo(id) : null;
  return p ? new Response(p.b, { headers: { ...cors, ...SEC, 'content-type': p.mime, 'cache-control': 'public, max-age=31536000, immutable' } }) : new Response('', { status: 404, headers: cors });
}

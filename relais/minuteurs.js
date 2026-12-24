import { WorkflowEntrypoint } from 'cloudflare:workers';
import { Refus, appel, deBase64 } from './commun.js';

// ---------- Minuteurs : vraie notification même app fermée (Web Push, clés VAPID créées et gardées dans KV) ----------
// Les notifications ne partent que vers les services d'Apple, Google, Mozilla et Microsoft
const POUSSEURS = /(^|\.)(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const pousseur = e => { try { const u = new URL(e); return u.protocol === 'https:' && !u.port && POUSSEURS.test(u.hostname); } catch (x) { return false; } };
const b64u = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => deBase64(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const te = new TextEncoder();
export async function vapid(env) {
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
async function sendPush(env, sub, data, site) {
  const k = await vapid(env), ep = new URL(sub.endpoint);
  const priv = await crypto.subtle.importKey('jwk', k.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const h = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))), pl = b64u(te.encode(JSON.stringify({ aud: ep.origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: site })));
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
  const r = await appel(sub.endpoint, { method: 'POST', headers: { Authorization: `vapid t=${h}.${pl}.${sig}, k=${k.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '900', Urgency: 'high' }, body: cat(head, asPub, ct) });
  return r.status;
}
export async function startTimer(env, { sub, at, title = 'Minuteur terminé', body = '', tag = 'minuteur' }, site) {
  if (!env.TIMER) throw new Refus(501, "Le relais n'a pas encore les minuteurs.", 'absent');
  if (!sub?.keys?.p256dh || !sub?.keys?.auth || !pousseur(sub.endpoint)) throw new Refus(400, 'Abonnement aux notifications invalide.', 'format');
  const ms = Number(at) - Date.now(); if (!(ms > 0 && ms < 864e5)) throw new Refus(400, 'Heure du minuteur invalide.', 'format');
  const id = 'tim-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  await env.TIMER.create({ id, params: { sub, at: Number(at), site, data: { title: String(title).slice(0, 80), body: String(body).slice(0, 160), tag: String(tag).slice(0, 40) } } });
  return { id };
}
export async function cancelTimer(env, { id = '' }) {
  if (!/^tim-[a-z0-9]+$/.test(id) || !env.TIMER) return { ok: false };
  try { await (await env.TIMER.get(id)).terminate(); } catch (e) {}
  return { ok: true };
}
export class TimerFlow extends WorkflowEntrypoint {
  async run(event, step) {
    const p = event.payload;
    await step.sleepUntil('attente', new Date(p.at));
    return await step.do('notification', { retries: { limit: 2, delay: '5 seconds' } }, async () => {
      const st = await sendPush(this.env, p.sub, p.data, p.site || 'https://derck75.github.io/ce-soir/');
      if (st >= 500) throw new Error('push ' + st);
      return st;
    });
  }
}

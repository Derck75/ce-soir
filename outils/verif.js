#!/usr/bin/env node
/* verif.js — le « score » de TOUS les écrans d'une app.
   Usage : node outils/verif.js <fichier.html|url> [dossier-captures] [ecrans.json]
   Écrans visités tout seuls : l'accueil, chaque onglet de la navigation, chaque feuille du socle (.layer).
   Autres écrans (fiche, réglages, état d'erreur…) : à déclarer dans ecrans.json, cherché à côté de la page puis dans outils/ :
     [{ "nom": "Fiche", "actions": ["#onglet-liste", ".row", "#recherche := riz"] }]   (toucher, ou « sélecteur := texte » pour saisir)
   Tailles : 375, 440 (iPhone 17 Pro Max), 900 et 1440 px, en clair et en sombre.
   Mesure : débordement, zones de toucher réelles < 44 px, champs < 16 px, textes < 11 px ou coupés, contrastes, défilement,
   éléments cachés qui captent les clics, erreurs JavaScript, bouton qui se déplace quand on le touche.
   Code de sortie 1 s'il reste un défaut bloquant ou un écran déclaré introuvable. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const target = process.argv[2], out = process.argv[3] || 'captures';
if (!target) { console.error('Usage : node outils/verif.js <fichier.html|url> [dossier] [ecrans.json]'); process.exit(2); }
const web = /^https?:/.test(target), url = web ? target : 'file://' + path.resolve(target);
const liste = [process.argv[4], !web && path.join(path.dirname(path.resolve(target)), 'ecrans.json'), path.join(__dirname, 'ecrans.json')].find(f => f && fs.existsSync(f));
const declares = liste ? JSON.parse(fs.readFileSync(liste, 'utf8')) : [];
const sizes = [[375, 812, 2, 'iphone-se'], [440, 956, 3, 'iphone-17-pro-max'], [900, 700, 2, 'mac-fenetre'], [1440, 900, 2, 'mac']];
const NAV = '[role=tablist] [role=tab], .tabbar .tab, nav button, nav [role=button], nav a[href^="#"]';
const slug = s => s.normalize('NFD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 24) || 'ecran';

/* ---------- Dans la page : mesures d'un écran ---------- */
const audit = async () => {
  const out = [], add = (g, m) => out.push([g, m]);
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const name = e => (e.getAttribute('aria-label') || e.textContent || e.placeholder || e.id || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
  const hors = '[aria-hidden=true], .layer:not(.open), [inert]';
  if (document.documentElement.scrollWidth > innerWidth + 1) add('bloquant', `Débordement horizontal : ${document.documentElement.scrollWidth}px pour ${innerWidth}px`);

  /* Zone de toucher réelle : on teste le point, donc les zones élargies comptent et les zones rognées non */
  for (const e of document.querySelectorAll('button, a[href], [role=button], [role=tab], input, select, textarea, summary')) {
    if (!vis(e) || e.disabled || e.closest(hors)) continue;
    const champ = e.matches('input, select, textarea');
    if (champ && !/^(checkbox|radio|range|file|color)$/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16) add('bloquant', `Champ < 16 px (zoom Safari) : « ${name(e)} »`);
    let r = e.getBoundingClientRect(); if (Math.min(r.width, r.height) >= 43.5) continue;
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); r = e.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, zone = champ ? e.closest('label, .field') || e : e;
    const ok = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && zone.contains(h); };
    if (!ok(cx, cy)) continue; /* recouvert : jugé sur l'écran où il est visible */
    const haut = r.height >= 43.5 || (ok(cx, cy - 21) && ok(cx, cy + 21)), large = r.width >= 43.5 || (ok(cx - 21, cy) && ok(cx + 21, cy));
    if (!haut || !large) add('visible', `Zone de toucher ${Math.round(r.width)}×${Math.round(r.height)} : « ${name(e)} »`);
  }

  /* Contraste : fonds transparents superposés pris en compte, textes sur photo ou dégradé ignorés */
  const rgba = c => { const m = c.match(/[\d.]+(?:e-?\d+)?/g); if (!m) return null; const k = /^color\(srgb/.test(c) ? 255 : 1; if (!/^(rgba?\(|color\(srgb)/.test(c)) return null; const a = m[3] === undefined ? 1 : +m[3]; return [m[0] * k, m[1] * k, m[2] * k, a]; };
  const sur = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = c => { const [r, g, b] = c.slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const medias = [...document.querySelectorAll('img, video, canvas, picture, body *')].filter(e => e.matches('img, video, canvas') || /url\(/.test(getComputedStyle(e).backgroundImage)).filter(vis);
  const fond = (e, x, y) => { const couches = [];
    for (let n = e; n; n = n.parentElement) {
      if (medias.some(m => m !== e && n.contains(m) && (r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)(m.getBoundingClientRect()))) return null;
      const cs = getComputedStyle(n); if (cs.backgroundImage !== 'none') return null;
      const c = rgba(cs.backgroundColor); if (!c) return null;
      if (c[3] > 0) couches.push(c); if (c[3] >= .99) break;
    }
    return couches.reduceRight((b, c) => sur(c, b), matchMedia('(prefers-color-scheme: dark)').matches && getComputedStyle(document.documentElement).colorScheme.includes('dark') ? [18, 18, 18, 1] : [255, 255, 255, 1]); };
  const seen = new Set(), walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = walker.nextNode()) && seen.size < 1500;) {
    const e = t.parentElement; if (!t.textContent.trim() || !e || seen.has(e) || e.closest('script, style, template, noscript, svg, :disabled, .toast:not(.show), ' + hors) || !vis(e)) continue; seen.add(e);
    const s = getComputedStyle(e), fs = parseFloat(s.fontSize), r = e.getBoundingClientRect();
    if (fs < 11) add('visible', `Texte ${fs}px < 11 : « ${name(e)} »`);
    if (e.scrollWidth > e.clientWidth + 1 && s.overflowX === 'hidden' && s.textOverflow !== 'ellipsis' && !/\d/.test(s.webkitLineClamp || '')) add('visible', `Texte coupé sans ellipse : « ${name(e)} »`);
    if (!/\p{L}|\p{N}/u.test(t.textContent)) continue; /* emoji seul */
    const c = rgba(s.color), b = c && c[3] > .1 && fond(e, r.left + r.width / 2, r.top + r.height / 2); if (!b) continue;
    const L = [lum(sur(c, b)), lum(b)].sort((x, y) => y - x), ratio = (L[0] + .05) / (L[1] + .05);
    if (ratio < (fs >= 24 || (fs >= 18.6 && +s.fontWeight >= 700) ? 3 : 4.5)) add('visible', `Contraste ${ratio.toFixed(1)}:1 : « ${name(e)} »`);
  }

  /* Défilement : chaque grande zone de contenu doit pouvoir atteindre son bas */
  const zones = [document.scrollingElement, ...document.querySelectorAll('.app-main, main, [role=main]')];
  for (const m of new Set(zones)) { if (m !== document.scrollingElement && !vis(m)) continue;
    const max = m.scrollHeight - m.clientHeight, avant = m.scrollTop; if (max < 3) continue;
    const o = getComputedStyle(m).overflowY; if (m !== document.scrollingElement && o === 'visible') continue;
    m.scrollTo({ top: 1e6, behavior: 'instant' }); await new Promise(r => setTimeout(r, 80));
    if (o === 'hidden' || m.scrollTop < max - 2 && m.scrollHeight - m.clientHeight - m.scrollTop > 2) add('bloquant', 'Le contenu ne défile pas jusqu’en bas'); m.scrollTo({ top: avant, behavior: 'instant' }); }
  for (const y of [.3, .5, .7]) { const e = document.elementFromPoint(innerWidth / 2, innerHeight * y), h = e?.closest('.layer:not(.open)');
    if (h) add('bloquant', `Un élément caché capte les clics (${h.id || h.className})`); }
  for (const m of new Set(zones)) m.scrollTo({ top: 0, behavior: 'instant' });
  return out;
};

/* ---------- Dans la page : le bouton touché, et ce qui est au-dessus, ne doivent pas bouger ---------- */
const toucher = async NAV => {
  const res = [], cle = e => e.id || e.getAttribute('aria-label') || e.textContent.trim().replace(/\s+/g, ' ').slice(0, 60);
  const visible = e => { const r = e.getBoundingClientRect(); return r.width && r.height && r.top >= 0 && r.bottom <= innerHeight && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const touche = e => { const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && e.contains(h); };
  const reperes = () => { const m = new Map(), vus = new Set(); for (const e of document.querySelectorAll('body *')) { if (e.closest('script, style, svg, .toast, [role=status]') || !visible(e) || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      const k = e.tagName + '|' + e.textContent.trim(); if (vus.has(k)) { m.delete(k); continue; } vus.add(k); m.set(k, e.getBoundingClientRect().top); } return m; };
  const interdits = /supprimer|retirer|effacer|vider|envoyer|payer|publier|partager|exporter|importer|r[ée]initialiser|d[ée]connecter/i;
  const els = [...document.querySelectorAll('button, [role=button], [role=checkbox], [role=switch], input[type=checkbox]')].filter(e => visible(e) && !e.disabled && !e.matches(NAV) && !e.hasAttribute('aria-expanded') && !e.closest('.layer:not(.open)') && !interdits.test(cle(e))).slice(0, 14);
  const depart = reperes().size;
  for (const b of els) {
    if (!b.isConnected || !visible(b) || !touche(b)) continue; /* l'écran a changé : ce bouton n'est plus jugeable */
    const k = cle(b), y = b.getBoundingClientRect().top, avant = reperes();
    b.click(); await new Promise(r => setTimeout(r, 420));
    const apres = reperes(), communs = [...avant].filter(([c]) => apres.has(c));
    if (communs.length < avant.size * .5 || apres.size < depart * .4) break; /* navigation vers un autre écran */
    const b2 = b.isConnected ? b : [...document.querySelectorAll(b.tagName)].find(x => cle(x) === k);
    const dy = b2 && visible(b2) ? Math.round(b2.getBoundingClientRect().top - y) : 0;
    const dessus = communs.filter(([c, t]) => t < y - 4 && Math.abs(apres.get(c) - t) > 2).length;
    if (Math.abs(dy) > 2 || dessus) res.push(`Décalage au toucher de « ${k.slice(0, 30)} » : ${Math.abs(dy) > 2 ? `le bouton bouge de ${dy}px` : `${dessus} élément(s) au-dessus bougent`}`);
  }
  return res;
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(), defauts = new Map(), vus = new Set();
  const noter = (g, m, ou) => { const k = g + '|' + m; if (!defauts.has(k)) defauts.set(k, { g, m, ou: new Set() }); defauts.get(k).ou.add(ou); };

  async function passe([w, h, dpr, label], scheme) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 900, hasTouch: w < 900, colorScheme: scheme });
    const taille = `${w}px ${scheme === 'light' ? 'clair' : 'sombre'}`; let nom = 'Accueil', n = 0;
    const p = await ctx.newPage(); p.setDefaultTimeout(4000); p.on('dialog', d => d.dismiss().catch(() => {}));
    p.on('pageerror', e => noter('bloquant', 'Erreur JavaScript : ' + e.message.slice(0, 160), `${nom} (${taille})`));
    const ouvrir = async () => { await p.goto(url, { waitUntil: 'load', timeout: 20000 }); await p.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(300); };
    const controler = async (titre, revenir) => {
      nom = titre; vus.add(titre); const ou = `${titre} (${taille})`;
      await p.screenshot({ path: path.join(out, `${label}-${scheme}-${n++}-${slug(titre)}.png`) }); /* avant tout essai */
      for (const [g, m] of await p.evaluate(audit)) noter(g, m, ou);
      if (scheme === 'light' && (w === 440 || w === 1440)) { /* la mise en page ne dépend pas du thème */
        const d = await p.evaluate(toucher, NAV).catch(() => []); d.forEach(m => noter('visible', m, ou)); await revenir(); }
    };
    const onglets = () => p.evaluate(NAV => [...new Set([...document.querySelectorAll(NAV)].filter(e => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width).map(e => (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ')))].filter(Boolean).slice(0, 12), NAV);
    const aller = async t => { await p.evaluate(([NAV, t]) => [...document.querySelectorAll(NAV)].find(e => (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ') === t)?.click(), [NAV, t]); await p.waitForTimeout(550); };
    try {
      await ouvrir(); const noms = await onglets();
      const actif = await p.evaluate(NAV => { const e = document.querySelector(NAV.split(', ').map(s => ['[aria-selected=true]', '[aria-current]:not([aria-current=false])', '.on', '.active'].map(x => s + x).join(', ')).join(', ')); return e ? (e.getAttribute('aria-label') || e.textContent).trim().replace(/\s+/g, ' ') : null; }, NAV);
      await controler(actif || 'Accueil', ouvrir);
      for (const t of noms) { if (t === actif) continue; await aller(t); await controler(t, ouvrir); }
      await ouvrir();
      for (const id of await p.evaluate(() => window.Socle ? [...document.querySelectorAll('.layer[id]')].map(e => e.id) : [])) {
        await p.evaluate(id => Socle.sheet(id), id); await p.waitForTimeout(450); await controler('Feuille ' + id, ouvrir); await p.evaluate(id => Socle.sheet(id, false), id); await p.waitForTimeout(400); }
    } catch (e) { noter('bloquant', 'Contrôle interrompu : ' + e.message.split('\n')[0], `${nom} (${taille})`); }
    for (const { nom: titre, actions = [] } of declares) {
      const jouer = async () => { await ouvrir(); for (const a of actions) { const [s, v] = a.split(' := '); const l = p.locator(s).filter({ visible: true }).first(); if (v === undefined) await l.click(); else await l.fill(v); await p.waitForTimeout(500); } };
      try { nom = titre; await jouer(); await controler(titre, async () => {}); }
      catch (e) { noter('bloquant', `Écran déclaré introuvable : « ${titre} » (${e.message.split('\n')[0].slice(0, 90)})`, `${titre} (${taille})`); }
    }
    await ctx.close();
  }

  const file = ['light', 'dark'].flatMap(s => sizes.map(z => [z, s]));
  await Promise.all([0, 1, 2].map(async () => { for (let t; (t = file.shift());) await passe(...t); }));
  await browser.close();

  const tous = [...defauts.values()].sort((a, b) => (a.g > b.g) - (a.g < b.g) || b.ou.size - a.ou.size), blocking = tous.filter(d => d.g === 'bloquant').length;
  tous.forEach(({ g, m, ou }) => { const l = [...ou]; console.log(`- [${g}] ${m} — ${l.slice(0, 2).join(', ')}${l.length > 2 ? ` et ${l.length - 2} autre(s)` : ''}`); });
  console.log(`\nÉcrans contrôlés (${vus.size}) : ${[...vus].join(', ')}. Captures : ${out}`);
  console.log('Compare avec la liste des écrans de DESIGN.md : ceux qui manquent se déclarent dans ecrans.json.');
  console.log(`${blocking} défaut(s) bloquant(s), ${tous.length - blocking} visible(s).${blocking ? '' : ' Regarde maintenant les captures toi-même.'}`);
  /* Repère lu par controle.sh : les écrans actuels sont contrôlés */
  if (!blocking && fs.existsSync('.git/verif-ok')) fs.utimesSync('.git/verif-ok', new Date(), new Date());
  process.exit(blocking ? 1 : 0);
})();

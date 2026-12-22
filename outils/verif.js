#!/usr/bin/env node
/* verif.js — le « score » d'un écran. Usage : node verif.js <fichier.html|url> [dossier-captures]
   Mesure à 375, 440 (iPhone 17 Pro Max, échelle 3), 900 et 1440 px, en clair et en sombre :
   débordement horizontal, cibles tactiles < 44 px, champs < 16 px, textes < 11 px, textes coupés sans ellipse,
   contraste texte/fond < 4,5:1 (3:1 si ≥ 24 px ou ≥ 19 px gras), décalage de mise en page au toucher.
   Sortie : liste des défauts + captures. Code de sortie 1 s'il reste des défauts bloquants. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const target = process.argv[2], out = process.argv[3] || 'captures';
if (!target) { console.error('Usage : node verif.js <fichier.html|url> [dossier]'); process.exit(2); }
const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
const sizes = [[375, 812, 2, 'iphone-se'], [440, 956, 3, 'iphone-17-pro-max'], [900, 700, 2, 'mac-fenetre'], [1440, 900, 2, 'mac']];

const audit = () => {
  const out = [], vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0' && r.bottom > 0 && r.top < innerHeight * 3; };
  const name = e => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push(['bloquant', `Débordement horizontal : ${document.documentElement.scrollWidth}px pour ${innerWidth}px`]);
  for (const e of document.querySelectorAll('button, a[href], [role=button], [role=tab], input, select, textarea, summary')) {
    if (!vis(e) || e.closest('[aria-hidden=true], .layer:not(.open)')) continue;
    const r = e.getBoundingClientRect();
    if (Math.min(r.width, r.height) < 44 && !e.closest('.seg, .chips, .toast')) out.push(['visible', `Cible tactile ${Math.round(r.width)}×${Math.round(r.height)} : « ${name(e)} »`]);
    if (e.matches('input, select, textarea') && parseFloat(getComputedStyle(e).fontSize) < 16) out.push(['bloquant', `Champ < 16 px (zoom Safari) : « ${name(e)} »`]);
  }
  const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const k = /^color\(srgb/.test(c) ? 1 : 255; if (k === 1) m.splice(0, 0); const a4 = c.match(/\/\s*([\d.]+)/);
    if (a4) m[3] = a4[1]; const [r, g, b] = m.slice(0, 3).map(v => { v /= k; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return { L: .2126 * r + .7152 * g + .0722 * b, a: m[3] === undefined ? 1 : +m[3] }; };
  const bgOf = e => { for (let n = e; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.backgroundImage !== 'none' && !/gradient\(/.test(cs.backgroundImage) || n.querySelector(':scope > img, :scope > picture, :scope > video')) return null; const l = lum(cs.backgroundColor); if (l && l.a > .5) return l.L; } return lum(getComputedStyle(document.body).backgroundColor)?.L ?? 1; };
  const seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = walker.nextNode());) {
    const e = t.parentElement; if (!t.textContent.trim() || !e || e.closest('script, style, template, noscript, svg') || seen.has(e) || !vis(e) || e.closest('.layer:not(.open), .toast:not(.show), [aria-hidden=true]')) continue; seen.add(e);
    const s = getComputedStyle(e), fs = parseFloat(s.fontSize);
    if (fs < 11) out.push(['visible', `Texte ${fs}px < 11 : « ${name(e)} »`]);
    if (e.scrollWidth > e.clientWidth + 1 && s.overflow !== 'visible' && s.textOverflow !== 'ellipsis' && !s.webkitLineClamp?.match(/\d/)) out.push(['visible', `Texte coupé sans ellipse : « ${name(e)} »`]);
    const c = lum(s.color); if (!c) continue; const b = bgOf(e); if (b === null) continue; const L1 = Math.max(c.L, b), L2 = Math.min(c.L, b), ratio = (L1 + .05) / (L2 + .05);
    const big = fs >= 24 || (fs >= 19 && +s.fontWeight >= 600);
    if (ratio < (big ? 3 : 4.5) && c.a > .5) out.push(['visible', `Contraste ${ratio.toFixed(1)}:1 : « ${name(e)} »`]);
  }
  return out;
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(); let blocking = 0;
  for (const scheme of ['light', 'dark']) for (const [w, h, dpr, label] of sizes) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: w < 900, hasTouch: w < 900, colorScheme: scheme });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(url, { waitUntil: 'networkidle' }).catch(e => errs.push(e.message)); await p.waitForTimeout(400);
    /* Capture avant les essais de clic, pour montrer l'écran tel qu'il s'ouvre */
    const file = path.join(out, `${label}-${scheme}.png`); await p.screenshot({ path: file, fullPage: false });
    const found = await p.evaluate(audit);
    /* Décalage au toucher : chaque bouton visible est pressé, rien d'autre ne doit bouger */
    const shift = await p.evaluate(async () => {
      const res = [], els = [...document.querySelectorAll('button, [role=button], [role=tab]')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top >= 0 && r.bottom <= innerHeight && !e.closest('.layer') && !/ouvrir|open|supprimer|retirer/i.test(e.textContent); }).slice(0, 25);
      const snap = () => [...document.querySelectorAll('.app-main *')].slice(0, 400).map(e => { const r = e.getBoundingClientRect(); return r.top + ',' + r.left + ',' + r.height; });
      for (const b of els) { const before = snap(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.click(); await new Promise(r => setTimeout(r, 450));
        const after = snap(); const moved = before.filter((v, i) => v !== after[i]).length; if (moved > 3) res.push(`« ${(b.textContent || '').trim().slice(0, 30)} » déplace ${moved} éléments`); }
      return res;
    });
    shift.forEach(s => found.push(['visible', 'Décalage au toucher : ' + s]));
    /* Défilement : la zone de contenu atteint-elle le bas ? Un calque caché capte-t-il les clics ? */
    const struct = await p.evaluate(async () => {
      const res = [], m = document.querySelector('.app-main') || document.scrollingElement;
      const max = m.scrollHeight - m.clientHeight; m.scrollTop = 1e6; await new Promise(r => setTimeout(r, 200));
      if (m.scrollHeight > innerHeight * 1.05 && m.scrollTop < max - 2) res.push(['bloquant', 'Le contenu ne défile pas jusqu’en bas']);
      if (m === document.scrollingElement && document.querySelector('.app-main') === null) {} else if (m.scrollHeight > m.clientHeight + 2 && max <= 0) res.push(['bloquant', 'Zone de contenu sans défilement']);
      m.scrollTop = 0;
      for (const [x, y] of [[.5, .5], [.5, .3], [.5, .7]]) { const e = document.elementFromPoint(innerWidth * x, innerHeight * y); const h = e?.closest('[hidden], .layer:not(.open)');
        if (h && getComputedStyle(e).visibility !== 'hidden') res.push(['bloquant', `Un élément caché capte les clics (${h.className || h.tagName})`]); }
      return res;
    });
    struct.forEach(s => found.push(s));
    errs.forEach(e => found.push(['bloquant', 'Erreur JavaScript : ' + e]));
    const uniq = [...new Map(found.map(f => [f.join('|'), f])).values()];
    blocking += uniq.filter(f => f[0] === 'bloquant').length;
    console.log(`\n## ${label} ${w}px ${scheme === 'light' ? 'clair' : 'sombre'} — ${uniq.length ? uniq.length + ' défaut(s)' : 'rien à signaler'} — ${file}`);
    uniq.forEach(([g, m]) => console.log(`- [${g}] ${m}`));
    await ctx.close();
  }
  await browser.close();
  console.log(blocking ? `\n${blocking} défaut(s) bloquant(s).` : '\nAucun défaut bloquant. Regarde maintenant les captures toi-même.');
  process.exit(blocking ? 1 : 0);
})();

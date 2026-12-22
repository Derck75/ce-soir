#!/usr/bin/env python3
"""Assemble sources/ en index.html. Usage : python3 outils/construire.py
On modifie sources/, jamais index.html directement."""
import re, sys
from pathlib import Path
D = Path(__file__).resolve().parents[1]; S = D / 'sources'
lire = lambda *n: ''.join((S / x).read_text(encoding='utf-8') for x in n)
PIECES = {'RECETTES': ['recettes.js'], 'PHOTOS': ['photos.json'], 'DESSINS': ['dessins.js'], 'EXTRAS': ['extras.js'],
          'META': ['meta.json'], 'PERSO': ['perso.js'], 'SYNC': ['synchro.js'], 'EMO': ['emojis.js', 'icones.js'],
          'UX': ['photos-ia.js', 'ecrans.js']}
page = lire('page.html')
for nom, fichiers in PIECES.items():
    marque = f'/*{nom}*/'
    if page.count(marque) != 1: sys.exit(f'Repère {marque} absent ou en double dans page.html')
    page = page.replace(marque, lire(*fichiers))
# Dépôt public : ni clé, ni prénom. Les prénoms à refuser sont dans un fichier hors du dépôt (un par ligne).
public = page + ''.join(f.read_text(encoding='utf-8') for d in ('docs', 'tests', 'relais') for f in (D / d).rglob('*') if f.suffix in ('.md', '.js', '.sh'))
if re.search(r'AIza[\w-]{30}|\bgsk_\w{20}|\bnvapi-[\w-]{20}|\bsk-[\w-]{20}|\bAQ\.[\w-]{30}', public): sys.exit('Une clé secrète est présente : construction refusée')
liste = Path('/mnt/project-files/app-recettes/prenoms-interdits.txt')
for nom in liste.read_text(encoding='utf-8').split() if liste.exists() else []:
    if re.search(rf'\b{re.escape(nom)}\b', public, re.I): sys.exit('Un prénom est présent dans les fichiers publics : construction refusée')
(D / 'index.html').write_text(page, encoding='utf-8')
print('index.html :', len(page), 'caractères')

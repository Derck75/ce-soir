#!/usr/bin/env python3
"""Assemble sources/ en index.html. Usage : python3 outils/construire.py
On modifie sources/, jamais index.html directement. L'ordre des fichiers est celui des repères /*@ … */ de sources/page.html."""
import re, sys
from pathlib import Path
D = Path(__file__).resolve().parents[1]; S = D / 'sources'
REPERE = re.compile(r'/\*@ ([\w./-]+) \*/')
page = (S / 'page.html').read_text(encoding='utf-8')
cites = REPERE.findall(page)
fichiers = {str(f.relative_to(S)) for f in S.rglob('*') if f.is_file()} - {'page.html'}
if len(cites) != len(set(cites)): sys.exit('Un fichier est cité deux fois dans page.html')
if fichiers != set(cites): sys.exit(f'page.html et sources/ ne correspondent pas : {sorted(fichiers ^ set(cites))}')
page = REPERE.sub(lambda m: (S / m[1]).read_text(encoding='utf-8').removesuffix('\n'), page)
# Dépôt public : ni clé, ni prénom. Les prénoms à refuser sont dans un fichier hors du dépôt (un par ligne).
public = page + ''.join(f.read_text(encoding='utf-8') for d in ('docs', 'tests', 'relais') for f in (D / d).rglob('*') if f.suffix in ('.md', '.js', '.sh'))
if re.search(r'AIza[\w-]{30}|\bgsk_\w{20}|\bnvapi-[\w-]{20}|\bsk-[\w-]{20}|\bAQ\.[\w-]{30}', public): sys.exit('Une clé secrète est présente : construction refusée')
liste = Path('/mnt/project-files/app-recettes/prenoms-interdits.txt')
for nom in liste.read_text(encoding='utf-8').split() if liste.exists() else []:
    if re.search(rf'\b{re.escape(nom)}\b', public, re.I): sys.exit('Un prénom est présent dans les fichiers publics : construction refusée')
(D / 'index.html').write_text(page, encoding='utf-8')
print('index.html :', len(page), 'caractères,', len(cites), 'fichiers')

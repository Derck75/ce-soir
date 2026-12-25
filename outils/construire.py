#!/usr/bin/env python3
"""Assemble sources/ en index.html. Usage : python3 outils/construire.py [--apercu sortie.html]
On modifie sources/, jamais index.html directement. L'ordre des fichiers est celui des repères /*@ … */ de sources/page.html.
--apercu écrit en plus la version pour l'aperçu Claude : sans manifeste ni règle de sécurité (CSP), que l'aperçu fournit lui-même."""
import base64, hashlib, json, re, shutil, subprocess, sys
from pathlib import Path
sys.dont_write_bytecode = True
import photos
D = Path(__file__).resolve().parents[1]; S = D / 'sources'
REPERE = re.compile(r'/\*@ ([\w./-]+) \*/')
page = (S / 'page.html').read_text(encoding='utf-8')
cites = REPERE.findall(page)
fichiers = {str(f.relative_to(S)) for f in S.rglob('*') if f.is_file()} - {'page.html'}
if len(cites) != len(set(cites)): sys.exit('Un fichier est cité deux fois dans page.html')
if fichiers != set(cites): sys.exit(f'page.html et sources/ ne correspondent pas : {sorted(fichiers ^ set(cites))}')
page = REPERE.sub(lambda m: (S / m[1]).read_text(encoding='utf-8').removesuffix('\n'), page)
# Valeurs calculées : numéro de version (celui de sw.js) et table des photos de img/ avec leur empreinte
version = re.search(r"const V = '(ce-soir-v\d+)'", (D / 'sw.js').read_text(encoding='utf-8'))[1]
for repere, valeur in (('<!--VERSION-->', f'<meta name="version" content="{version}">'), ('/*= photos */', json.dumps(photos.table(), separators=(',', ':')))):
    if page.count(repere) != 1: sys.exit(f'Repère {repere} absent de page.html')
    page = page.replace(repere, valeur)
# Règle de sécurité : seuls les scripts d'origine s'exécutent (leur empreinte est calculée ici), même si un texte piégé arrivait dans la page
APERCU, CSP = re.compile(r'<link rel="manifest".*?\n'), '<!--CSP-->\n'
apercu = APERCU.sub('', page, count=1).replace(CSP, '')
empreintes = ' '.join("'sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() + "'" for s in re.findall(r'<script>(.*?)</script>', page, re.S))
regle = f"default-src 'none'; script-src {empreintes}; style-src 'unsafe-inline'; img-src 'self' https: data: blob:; media-src blob:; font-src data:; connect-src 'self' https: data: blob:; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'"
if page.count(CSP) != 1 or len(APERCU.findall(page)) != 1: sys.exit('Repère de sécurité ou manifeste absent de page.html')
page = page.replace(CSP, f'<meta http-equiv="Content-Security-Policy" content="{regle}">\n')
# Dépôt public : ni clé, ni prénom. Les prénoms à refuser sont dans un fichier hors du dépôt (un par ligne).
public = page + ''.join(f.read_text(encoding='utf-8') for d in ('docs', 'tests', 'relais') for f in (D / d).rglob('*') if f.suffix in ('.md', '.js', '.sh'))
if re.search(r'AIza[\w-]{30}|\bgsk_\w{20}|\bnvapi-[\w-]{20}|\bsk-[\w-]{20}|\bAQ\.[\w-]{30}', public): sys.exit('Une clé secrète est présente : construction refusée')
liste = Path('/mnt/project-files/app-recettes/prenoms-interdits.txt')
if not liste.exists(): print('Prénoms non vérifiés : liste absente de cette machine')
for nom in liste.read_text(encoding='utf-8').split() if liste.exists() else []:
    if re.search(rf'\b{re.escape(nom)}\b', public, re.I): sys.exit('Un prénom est présent dans les fichiers publics : construction refusée')
# Une faute de syntaxe se voit ici, pas sur un écran blanc (deux fichiers qui prennent le même nom, une accolade oubliée…)
if shutil.which('node'):
    for s in re.findall(r'<script>(.*?)</script>', page, re.S):
        r = subprocess.run(['node', '--check', '-'], input=s, capture_output=True, text=True, encoding='utf-8')
        if r.returncode: sys.exit('Le code assemblé a une faute :\n' + '\n'.join(l[:200] for l in r.stderr.splitlines()[:5]))
(D / 'index.html').write_text(page, encoding='utf-8')
if '--apercu' in sys.argv: Path(sys.argv[sys.argv.index('--apercu') + 1]).write_text(apercu, encoding='utf-8')
print('index.html :', version, '·', len(page), 'caractères ·', len(cites), 'fichiers')

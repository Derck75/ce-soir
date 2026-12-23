@AGENTS.md
@DESIGN.md

## Spécifique Claude Code — Ce soir
- Ce dépôt contient l'app construite (index.html), le relais Cloudflare (relais/worker.js) et les photos (img/). Il est public : aucun prénom, clé ou info perso.
- On modifie `sources/`, jamais `index.html` : `python3 outils/construire.py` l'assemble et refuse une clé ou un prénom.
- Tests : `tests/lancer.sh` (assemble puis lance tout, 3 à la fois) ou `tests/lancer.sh t15 t50`. Aucun service réel appelé.
- Mise en ligne : fusionner sur main (page GitHub Pages et relais). Augmenter `ce-soir-vN` dans `sw.js` à chaque version.
- Vérifier un écran : `node outils/verif.js index.html /tmp/verif` (Playwright préinstallé ; sinon NODE_PATH=$(npm root -g)).
- Compact instructions : garde les fichiers modifiés, les sorties de tests et les décisions prises.

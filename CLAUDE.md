@AGENTS.md
@DESIGN.md

## Spécifique Claude Code — Ce soir
- Ce dépôt contient l'app construite (index.html), le relais Cloudflare (relais/worker.js) et les photos (img/). Il est public : aucun prénom, clé ou info perso.
- Les sources de build vivent dans le dossier du projet Claude « Ce soir » (app-recettes/src : shell.html, ux.js, build.py, check.sh, deploy.py, tests t*.js). Copie-les dans /tmp/t pour construire.
- Tests : `check.sh` (build + tests). Déploiement : `deploy.py` (commit + push ; le relais se redéploie seul au push).
- Vérifier un écran : `node outils/verif.js index.html /tmp/verif` (Playwright préinstallé ; sinon NODE_PATH=$(npm root -g)).
- Compact instructions : garde les fichiers modifiés, les sorties de tests et les décisions prises.

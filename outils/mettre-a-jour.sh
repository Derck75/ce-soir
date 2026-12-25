#!/bin/sh
# Pour une copie installée chez soi (INSTALLER.md) : prend la dernière version de Ce soir, garde le nom et le stockage de ton relais.
# Tes recettes, tes listes et tes clés n'y sont pas touchées : elles sont dans Cloudflare, pas dans ces fichiers.
# Usage : sh outils/mettre-a-jour.sh [adresse du dépôt d'origine]
set -eu
cd "$(dirname "$0")/.."
if [ -n "$(git status --porcelain)" ]; then echo "Des fichiers ont été modifiés ici : enregistre-les ou annule-les d'abord. Rien n'a changé."; exit 1; fi
git fetch -q "${1:-https://github.com/Derck75/ce-soir}" main
ligne() { sed -n "s/^ *$1 *= *//p" wrangler.toml | head -n 1; }
nom=$(ligne name); id=$(ligne id)
if [ -z "$nom" ]; then echo "wrangler.toml n'a pas de nom de relais : rien n'a changé."; exit 1; fi
# Tous les fichiers prennent leur version d'origine, puis le nom et le stockage d'ici reviennent
git read-tree -u --reset FETCH_HEAD
awk -v nom="$nom" -v id="$id" '
  !n && /^ *name *=/ { print "name = " nom; n = 1; next }
  !i && /^ *id *=/ { if (id != "") print "id = " id; i = 1; next }
  { print }' wrangler.toml > wrangler.toml.neuf && mv wrangler.toml.neuf wrangler.toml
git add -A
if git diff --cached --quiet; then echo "Tu as déjà la dernière version."; exit 0; fi
git commit -q -m "Ce soir : dernière version"
git push -q
echo "C'est fait. Cloudflare met la nouvelle version en ligne dans une minute ou deux."

#!/usr/bin/env bash
# ia.sh — confie une tâche de TEXTE simple aux IA gratuites (Groq, Gemini, Mistral…) via ton relais Cloudflare.
# Usage : ./ia.sh "consigne"        ou   cat long.txt | ./ia.sh "Résume en 5 points"
# Réglages (variables d'environnement de l'environnement cloud, jamais dans le dépôt) :
#   IA_RELAIS = adresse du relais (ex. https://ce-soir-ia.<compte>.workers.dev)
#   IA_CODE   = code du relais (APP_TOKEN)
# Bon pour : résumer un long texte ou un log, proposer des formulations, traduire, générer des données d'exemple.
# Pas pour : écrire ou modifier du code, décider. Claude relit toujours le résultat.
set -euo pipefail
: "${IA_RELAIS:?IA_RELAIS manquant (réglages de l environnement cloud)}" "${IA_CODE:?IA_CODE manquant}"
consigne="${1:?Donne une consigne}"
entree=""; [ -t 0 ] || entree="$(head -c 60000)"
corps=$(python3 -c 'import json,sys; t=sys.argv[1]+("\n\n"+sys.argv[2] if sys.argv[2] else ""); print(json.dumps({"parts":[{"text":t}],"json":False}))' "$consigne" "$entree")
rep=$(curl -sS --max-time 90 -H "content-type: application/json" -H "x-app-token: $IA_CODE" -d "$corps" "$IA_RELAIS/ai")
python3 -c 'import json,sys; d=json.loads(sys.argv[1]); print(d["text"]) if "text" in d else sys.exit("Échec : "+str(d.get("error",d))[:300]); print("\n[par "+d.get("provider","?")+"/"+d.get("model","?")+"]", file=sys.stderr)' "$rep"

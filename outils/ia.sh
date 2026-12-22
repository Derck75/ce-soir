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
corps() { # le texte passe par l'entrée standard : pas de limite de longueur de commande
  { [ -t 0 ] || head -c 60000; } | python3 -c 'import json,sys; e=sys.stdin.buffer.read().decode("utf-8","ignore"); print(json.dumps({"parts":[{"text":sys.argv[1]+("\n\n"+e if e.strip() else "")}],"json":False}))' "$consigne"
}
rep=$(corps | curl -sS --max-time 90 -H "content-type: application/json" -H "x-app-token: $IA_CODE" --data-binary @- "$IA_RELAIS/ai")
python3 -c 'import json,sys; d=json.loads(sys.argv[1]); print(d["text"]) if "text" in d else sys.exit("Échec : "+str(d.get("error",d))[:300]); print("\n[par "+d.get("provider","?")+"/"+d.get("model","?")+"]", file=sys.stderr)' "$rep"

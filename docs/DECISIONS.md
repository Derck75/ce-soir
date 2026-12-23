# Décisions

- 2026-12-19 : mémoire du projet en Markdown dans le dépôt (AGENTS.md, DESIGN.md, docs/). Pas de Flow ni Graphiti (Mac éteint, tout tourne dans le cloud).
- 2026-12-22 : kit v2 (méthode premier jet, verif.js, ia.sh pour Groq/Gemini). Ce soir n'est pas migré vers le socle : seulement les règles et les outils.
- 2026-12-22 : relais, 20 codes faux par minute bloquent l'adresse 10 minutes (compteur Cloudflare + KV) ; si l'un des deux est en panne, le relais continue de répondre.
- 2026-12-22 : les sources et les tests vivent dans ce dépôt (`sources/`, `tests/`), index.html est assemblé. Remplace : sources dans le dossier du projet Claude.
- 2026-12-22 : à l'import d'une sauvegarde, la version du téléphone gagne sur celle du fichier ; un produit ajouté au stock ne vaut que pour son nom entier.
- 2026-12-23 : accent un peu plus foncé (#c2410c) pour rester lisible ; « Tout dans le panier » devient « Un seul bac » ; barre latérale sur Mac ; le compteur de Courses compte les articles, pas les plats.
- 2026-12-23 : sur la page principale, toucher la carte ouvre toujours la recette (plus de bords qui font défiler) ; on change en glissant, avec « Autre idée » ou les flèches du clavier.
- 2026-12-23 : fiche sur iPhone : le haut de la photo se fond dans la barre du système ; tirer vers le bas agrandit la photo. Écarté : photo sous la barre du système, car iOS y force un texte blanc, illisible sur les pages claires.
- 2026-12-23 : fiche : « Courses » devient un vrai bouton à côté de « Cuisiner », « Partager » passe en haut près du cœur. Retrait dans Courses : plus de phrase, seulement « Annuler » (un glissement peut partir par erreur).
- 2026-12-23 : gris bleutés remplacés par des neutres chauds, moins de blocs pleins (demande : « trop gris partout »).
- 2026-12-23 : étirement de la photo piloté par le doigt (`sheet` sans rebond du système), car le rebond d'iOS arrivait une image avant la photo et la faisait trembler. Exception à la charte (« jamais imité en JavaScript »).
- 2026-12-23 : pas de barre de navigation dans la fiche sur iPhone : elle prendrait 10 % de l'écran et couvrirait la recette ; le retour se fait en un geste. Sur Mac elle reste visible.

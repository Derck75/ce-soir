# Installer Ce soir chez toi

Gratuit, sans rien programmer. Ta copie est à toi : tes recettes, tes listes et tes clés restent sur ton compte Cloudflare.

1. Crée un compte [GitHub](https://github.com/signup) et un compte [Cloudflare](https://dash.cloudflare.com/sign-up).
2. Touche ce bouton et laisse les noms proposés. Dans `APP_TOKEN`, mets un code au hasard de 16 caractères ou plus : c'est lui qui ouvre l'app. Puis lance l'installation.

   [![Installer sur Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Derck75/ce-soir)
3. Cloudflare donne l'adresse de ton app (`https://ce-soir-ia.….workers.dev`). Sur l'iPhone, ouvre-la dans Safari, touche Partager puis « Sur l'écran d'accueil ». Ouvre l'app depuis l'écran d'accueil et tape ton code.
4. Fais pareil sur l'autre téléphone : même adresse, même code. Courses, semaine et recettes sont partagées.

Un compte Cloudflare = une installation. Une deuxième copie sur le même compte prendrait les imports et les minuteurs de la première.

## Si le bouton refuse

Duplique ce dépôt (Fork), ouvre `wrangler.toml` dans ta copie et enlève la ligne qui commence par `id =`. Dans Cloudflare, Workers & Pages > Create > Import a repository, choisis ta copie. Une fois en ligne, ajoute `APP_TOKEN` dans Settings > Variables and Secrets, en type Secret.

## Choisir les IA (facultatif)

Sans rien faire, l'app utilise l'IA de Cloudflare, gratuite et limitée chaque jour. Pour aller plus loin, ajoute une ou plusieurs clés au même endroit que `APP_TOKEN`, en type Secret : `GROQ_KEY`, `GEMINI_KEY`, `MISTRAL_KEY`, `OPENROUTER_KEY`, `NVIDIA_KEY` ; pour les photos, `PIXABAY_KEY` et `PEXELS_KEY`.

Ce qui part vers une IA : tes demandes, tes goûts, tes allergies et tes photos de courses, jamais tes prénoms. Cloudflare et Groq ne s'en servent pas pour entraîner leurs modèles ; les offres gratuites de Gemini, Mistral et OpenRouter le peuvent.

## Mettre à jour

Dans ta copie sur GitHub : Code > Codespaces > Create codespace, puis tape `sh outils/mettre-a-jour.sh`. Si tu es passé par un Fork, le bouton « Sync fork » suffit. Cloudflare remet l'app en ligne tout seul et tes données ne bougent pas.

## Garder la main

- **Code perdu ou vu par quelqu'un** : change `APP_TOKEN` dans Cloudflare, puis tape le nouveau sur chaque téléphone (Réglages > Activation).
- **Sauvegarde** : Réglages > Sauvegarde > Exporter. Le fichier se réimporte sur n'importe quel téléphone.
- **Tout effacer** : Réglages > Partage > Tout effacer du relais, puis supprime le Worker et le stockage KV dans Cloudflare.

# DESIGN.md — identité de Ce soir

> Finition : skill `charte-app-premium`. Ici, seulement ce qui rend Ce soir unique.

**Pour qui, pour quoi** : un couple qui décide vite quoi manger le soir, surtout en mode flemme, sur iPhone (app sur l'écran d'accueil).
**Personnalité** : chaleureuse, rapide, gourmande.  **Référence** : WeChef, en plus lisible.
**Données** : personnelles (goûts, listes, recettes importées). Les allergies sont à traiter comme des données de santé : elles restent sur les téléphones et le relais du foyer ; l'IA reçoit les aliments à éviter, jamais un prénom.

## Concepts et couleurs de sens
| Concept | Variable | Clair | Sombre | Icône / forme | Où il apparaît |
|---|---|---|---|---|---|
| À acheter | `--acc` (voir exception) | #c2410c | #ff8a4c | pastille orange | Courses, fiche, stock |
| À la maison, dans le panier | `--home` | #08756f | #35c2bb | coche ✓ | Courses, stock, fiche |
| Gamelle | `--grn` | #177245 | #3fb27f | badge « Gamelle » | Recettes, fiche, semaine |
| Un seul bac (air fryer) | neutre | — | — | pastille grise ou blanche | Recettes, fiche |
| Ne convient pas (allergie, régime) | `--acc`, toujours en mots | — | — | « Contient … » | Courses, semaine, fiche, idées |
| Profils (2) | violet / rose | — | — | pastille par personne | Recettes, imports |

## Identité
- Neutres chauds (sable en clair, brun très foncé en sombre), jamais de gris bleuté. L'aplat est réservé aux actions et aux choix ; réglages et boutons secondaires sont dessinés d'un trait (`--line`).
- Accent terracotta `--acc`, fond `--bg`, cartes `--card` (clair/sombre via light-dark).
- Police système partout ; serif (`--serif`, Instrument Serif) uniquement pour les grands titres de page.
- Gouttière `--g` (20 px min + zone de sécurité). Courbes `--in` `--io` `--spring`, durées `--t1` à `--t4`. Zones de l'iPhone : `--sat` (haut) et `--sab` (bas), jamais `env()` directement.
- Une couleur ne porte jamais seule un sens : une coche, une icône ou un mot l'accompagne.
- Vignettes d'ingrédients : photo ou dessin, toujours sur fond blanc, en clair comme en sombre.
- Quantités : « 250 g », « 2 c.s. », et « × 12 » quand il n'y a pas d'unité. Personnes : « 4 pers. ».

## Écrans
| Écran | Action principale |
|---|---|
| Ce soir | Choisir un plat (toucher la carte = ouvrir ; glisser gauche = suivante, droite = précédente ; « Cuisiner ça »). La carte prend la place qui reste : les boutons sont toujours entiers au-dessus de la barre |
| Recettes | Chercher et ouvrir une recette |
| Assistant | Demander une idée, importer une recette |
| Semaine | Placer les repas |
| Courses | Cocher (toucher = dans le panier, glisser = à la maison ou retirer). Une coche retient la quantité prise |
Fiche recette : s'ouvre depuis la droite, retour en glissant vers la droite. Réglages en sous-pages.

Retirer, vider, mettre en attente : aucune phrase, seulement « Annuler », qui ne défait que ce geste.

Mac (≥ 900 px) : barre latérale (`--side`), listes limitées à 800 px, fiche en deux colonnes. Clavier : 1 à 4 = onglets, N = ajouter, / = chercher, ← → = étapes, Échap = fermer.

## Interdits
- Aucun crédit photo affiché, aucune phrase de remplissage, pas de rangées de filtres multiples.
- Photos : vraies photos de plats ou IA naturelle façon photo d'iPhone, jamais de collage ni de texte incrusté.

## Exceptions et écarts connus
- L'accent sert aussi au sens « à acheter » (contraire à la charte, gardé pour l'instant).
- Trop de valeurs différentes dans les styles (tailles, rayons, durées). Cible, à appliquer écran par écran : textes 12 13 15 17 22 26 34 44, graisses 400 600 700, espaces 4 6 8 10 12 14 16 20 24 32, rayons 12 16 20 26 et rond.
- Texte sur une couleur pleine : `--onacc` (blanc en clair, foncé en sombre), jamais `#fff`.

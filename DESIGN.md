# DESIGN.md — identité de Ce soir

> Finition : skill `charte-app-premium`. Ici, seulement ce qui rend Ce soir unique.

**Pour qui, pour quoi** : un couple qui décide vite quoi manger le soir, surtout en mode flemme, sur iPhone (app sur l'écran d'accueil).
**Personnalité** : chaleureuse, rapide, gourmande.  **Référence** : WeChef, en plus lisible.
**Données** : personnelles (goûts, listes, recettes importées). Rien de sensible.

## Concepts et couleurs de sens
| Concept | Variable | Clair | Sombre | Icône / forme | Où il apparaît |
|---|---|---|---|---|---|
| À acheter | `--acc` (voir exception) | #c2410c | #ff8a4c | pastille orange | Courses, fiche, stock |
| À la maison | `--home` | #08756f | #35c2bb | coche ✓ | Courses, stock, fiche |
| Gamelle | `--grn` | #177245 | #3fb27f | badge « Gamelle » | Recettes, fiche, semaine |
| Un seul bac (air fryer) | neutre | — | — | pastille grise ou blanche | Recettes, fiche |
| Profils (2) | violet / rose | — | — | pastille par personne | Recettes, imports |

## Identité
- Neutres chauds (sable en clair, brun très foncé en sombre), jamais de gris bleuté. L'aplat est réservé aux actions et aux choix ; réglages et boutons secondaires sont dessinés d'un trait (`--line`).
- Accent terracotta `--acc`, fond `--bg`, cartes `--card` (clair/sombre via light-dark).
- Police système partout ; serif (`--serif`, Instrument Serif) uniquement pour les grands titres de page.
- Gouttière `--g` (20 px min + zone de sécurité). Courbes `--in` `--io` `--out` `--spring`, durées `--t1` à `--t4`.

## Écrans
| Écran | Action principale |
|---|---|
| Ce soir | Choisir un plat (toucher la carte = ouvrir ; glisser gauche = suivante, droite = précédente ; « Cuisiner ça ») |
| Recettes | Chercher et ouvrir une recette |
| Assistant | Demander une idée, importer une recette |
| Semaine | Placer les repas |
| Courses | Cocher (toucher = dans le panier, glisser = à la maison ou retirer) |
Fiche recette : s'ouvre depuis la droite, retour en glissant vers la droite. Réglages en sous-pages.

Mac (≥ 900 px) : barre latérale (`--side`), listes limitées à 800 px, fiche en deux colonnes.

## Interdits
- Aucun crédit photo affiché, aucune phrase de remplissage, pas de rangées de filtres multiples.
- Photos : vraies photos de plats ou IA naturelle façon photo d'iPhone, jamais de collage ni de texte incrusté.

## Exceptions et écarts connus (audit automatique du 22/12)
- L'accent sert aussi au sens « à acheter » (contraire à la charte, gardé pour l'instant).
- Texte sur une couleur pleine : `--onacc` (blanc en clair, foncé en sombre), jamais `#fff`.

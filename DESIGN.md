# DESIGN.md — identité de Ce soir

> Finition : skill `charte-app-premium`. Ici, seulement ce qui rend Ce soir unique.

**Pour qui, pour quoi** : un couple qui décide vite quoi manger le soir, surtout en mode flemme, sur iPhone (app sur l'écran d'accueil).
**Personnalité** : chaleureuse, rapide, gourmande.  **Référence** : WeChef, en plus lisible.
**Données** : personnelles (goûts, listes, recettes importées). Rien de sensible.

## Concepts et couleurs de sens
| Concept | Variable | Clair | Sombre | Icône / forme | Où il apparaît |
|---|---|---|---|---|---|
| À acheter | `--acc` (voir exception) | #d9480f | #ff8a4c | pastille orange | Courses, fiche, stock |
| À la maison | `--home` | #0b8a86 | #35c2bb | coche ✓ | Courses, stock, fiche |
| Gamelle | `--grn` | #1f8a57 | #3fb27f | badge « Gamelle » | Recettes, fiche, semaine |
| Panier | bleu | — | — | case cochée | Courses |
| Profils (2) | violet / rose | — | — | pastille par personne | Recettes, imports |

## Identité
- Accent terracotta `--acc`, fond `--bg`, cartes `--card` (clair/sombre via light-dark).
- Police système partout ; serif (`--serif`, Instrument Serif) uniquement pour les grands titres de page.
- Gouttière `--g` (20 px min + zone de sécurité). Courbes `--in` `--io` `--out` `--spring`, durées `--t1` à `--t4`.

## Écrans
| Écran | Action principale |
|---|---|
| Ce soir | Choisir un plat (pile : glisser gauche = suivante, droite = précédente ; « Cuisiner ça ») |
| Recettes | Chercher et ouvrir une recette |
| Assistant | Demander une idée, importer une recette |
| Semaine | Placer les repas |
| Courses | Cocher (toucher = dans le panier, glisser = à la maison ou retirer) |
Fiche recette : s'ouvre depuis la droite, retour en glissant vers la droite. Réglages en sous-pages.

## Interdits
- Aucun crédit photo affiché, aucune phrase de remplissage, pas de rangées de filtres multiples.
- Photos : vraies photos de plats ou IA naturelle façon photo d'iPhone, jamais de collage ni de texte incrusté.

## Exceptions et écarts connus (audit automatique du 22/12)
- L'accent sert aussi au sens « à acheter » (contraire à la charte, gardé pour l'instant).
- Contrastes trop faibles : onglets inactifs (3,0:1), bouton « Cuisiner ça » (4,3:1), pastille « À la maison » en sombre (2,2:1). À corriger au prochain lot.

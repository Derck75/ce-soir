# DESIGN.md — identité de Ce soir

> La finition vient de la charte premium (skill `charte-app-premium`). Ici, seulement ce qui rend Ce soir unique.

- **Pour qui, pour quoi** : un couple qui décide vite quoi manger le soir, surtout en mode flemme, sur iPhone (app sur l'écran d'accueil).
- **Personnalité** : chaleureuse, rapide, gourmande. Modèle de finition : WeChef, en plus lisible.
- **Couleurs** (variables CSS, clair/sombre via light-dark) : fond `--bg`, cartes `--card`, accent terracotta `--acc`. Sens fixes : orange = à acheter, teal `--home` = à la maison, vert `--grn` = Gamelle, bleu = Panier, violet et rose = les deux profils.
- **Typo** : police système partout. Serif (`--serif`, Instrument Serif) uniquement pour les grands titres de page.
- **Marges** : gouttière latérale `--g` (20 px min + zone de sécurité).
- **Mouvement** : courbes `--in`, `--io`, `--out`, `--spring` ; durées `--t1` à `--t4`. Pas de nouvelle courbe.
- **Navigation** : onglets Ce soir / Recettes / Assistant / Semaine / Courses, Réglages en sous-pages. Fiche recette qui s'ouvre depuis la droite, retour en glissant vers la droite.
- **Gestes propres** : pile de propositions (glisser gauche = suivante, droite = précédente) ; Courses : toucher = dans le panier, glisser = à la maison ou retirer.
- **Interdits** : aucun crédit photo affiché, aucune phrase de remplissage, pas de rangées de filtres multiples.
- **Photos** : vraies photos de plats ou IA naturelle façon photo d'iPhone, jamais de collage.

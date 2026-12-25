# État

Le détail vit dans la mémoire du projet Claude « Ce soir ». Ici, l'essentiel pour un agent qui arrive.

- Version `ce-soir-v31` : app sur GitHub Pages, ou servie par le relais Cloudflare lui-même (installation chez quelqu'un d'autre : INSTALLER.md, essayée en local, pas encore sur un vrai compte).
- Partage entre téléphones : un foyer par relais (`relais/foyer.js`, `sources/app/partage*.js`). Seuls les changements voyagent. L'ancien partage Firebase est lu une seule fois, au premier contact.
- Audit complet du 24/12 : [docs/audits/2026-12-24.md](audits/2026-12-24.md).

## Prochaine version
- Quand les deux téléphones sont passés à la v31 : retirer `sources/app/ancien-partage.js`, l'adresse `/sync/cfg` du relais et `tests/t58.js`, puis supprimer le projet Firebase et changer le code du relais.
- Styles : ramener tailles, graisses, rayons et durées à la grille de DESIGN.md, écran par écran.

## Idées retenues, pas commencées
- « À deux » : chacun glisse ses choix sur son téléphone, l'app annonce le plat qui plaît aux deux.
- « Tout prêt en même temps » : le mode cuisine cale les étapes sur une même heure de service.
- « À finir » : le stock connaît l'âge des produits frais et les propose en premier.
- Version au four des recettes air fryer, pour les maisons qui n'en ont pas.

## Pas encore vérifié sur un vrai iPhone
Zoom photo, photo qui s'agrandit en tirant, bas de l'écran « Ce soir » (mesuré en simulant l'encoche et la barre du bas).

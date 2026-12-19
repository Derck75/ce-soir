# AGENTS.md — règles de travail (tous les agents IA)

> Fichier universel : identique dans toutes mes apps. Ce qui est propre à l'app va dans DESIGN.md et docs/.

## Langue et ton
- Réponds en français, simplement, phrases complètes. Pas de jargon inutile.
- Challenge mes idées : garde les bonnes, écarte ou adapte les faibles, dis pourquoi en une phrase.

## Avant de coder
1. Lis DESIGN.md (identité de l'app) et docs/ETAT.md (où on en est).
2. Pour toute interface : applique la charte premium (skill `charte-app-premium`).
3. Tâche non triviale : propose un plan court d'abord, code ensuite.
4. Réutilise les composants et variables CSS existants avant d'en créer.

## Déléguer pour économiser
- Recherche dans le code, listes, renommages, résumés de logs, mise à jour de docs : sous-agent `petites-mains` (Haiku).
- Vérification visuelle après une modif d'interface : sous-agent `verif-ecran` (Sonnet).
- Audit de logique après une grosse modif : sous-agent `auditeur` (Sonnet).
- Le modèle principal garde la conception, les choix et le code difficile.
- Demandes précises, fichiers précis : ne relis pas tout le projet si un fichier suffit.

## Avant de dire « fini »
- Le code qui compile ne suffit pas : lance l'app, regarde le rendu réel, teste les gestes.
- Lance les tests existants. Ne désactive jamais un test pour passer.
- Bugs de logique évidents (doublons, totaux faux, états incohérents) : c'est à toi de les trouver, pas à moi.
- Dis clairement ce qui n'a pas été vérifié.

## Mémoire du projet (pas d'outil externe)
- docs/ETAT.md : état actuel et reste à faire. Mets-le à jour en fin de tâche (court).
- docs/DECISIONS.md : une ligne datée par décision. Si une décision en remplace une autre, écris « remplace : … ».
- Jamais de clé API, mot de passe ou info personnelle dans le dépôt.

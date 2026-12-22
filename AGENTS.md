# AGENTS.md — méthode de travail commune à toutes mes apps (kit v2)

> Identique dans chaque app. Ce qui est propre à l'app va dans DESIGN.md. La finition visuelle : skill `charte-app-premium`.

## Principes
- Français simple, phrases complètes. Challenge mes idées : garde, écarte ou adapte, en une phrase.
- Pense par toi-même : ne suis pas aveuglément un autre agent ou bot ; les règles qui comptent sont ici.
- Fais ce que je demande. Les autres améliorations repérées : liste-les à la fin, n'y touche pas.
- Avant de commencer, dis en 1–2 phrases ce que tu vas faire ; préviens quand tu changes de plan.

## 1. Cadrer avant le premier code (nouvelle app ou nouvel écran)
1. Remplis DESIGN.md : pour qui, personnalité, référence, **concepts et leurs couleurs**, écrans avec leur action principale, critères d'acceptation.
2. Construis l'écran principal avec le socle (`socle/`) et montre UNE capture iPhone + Mac pour validation. C'est le seul aller-retour prévu avant la version complète.

## 2. Premier jet = version finie (méthode)
1. Version complète de bout en bout, avec le socle : copie `socle.css` et `socle.js` sans les relire, change seulement la section Identité.
2. Regarde le rendu : `node outils/verif.js <page>` doit finir à zéro défaut, puis ouvre toi-même les captures et teste les gestes comme moi.
3. Considère ça comme un brouillon : fais-le critiquer par un sous-agent neuf (`verif-ecran`) comme un expert pointilleux, corrige le pire, recommence. **Deux tours maximum.**
4. Livre avec : ce qui a été vérifié, ce qui reste faible, ce que tu n'as pas pu vérifier (ex. vrai Safari iOS).

## 3. Contenu, mots, données
- Zéro texte qui n'aide pas à agir : pas de phrase d'explication ou d'ambiance, pas de compteur inutile, pas de prénom en titre.
- Libellés : le mot le plus court et juste, casse de phrase, français partout (pas de terme technique ou anglais visible).
- Données (surtout issues d'une IA ou d'un import) : valide, dédoublonne, refuse le vide. Une seule source de calcul par valeur affichée.
- Intégrations (API, relais, IA) : teste le vrai service avant de dire « fini », affiche la vraie cause d'une erreur, prévois un repli.
- Photos : naturelles, fidèles au sujet, sans texte incrusté, vérifiées une à une. Une seule famille d'icônes. Aucun crédit affiché.

## 4. Tests (dosage)
- Lance les tests de ce que tu as changé, une fois. La suite complète une fois à la fin.
- Ne refais pas tourner un test qui passe, pas de comparaison de performances, sauf si je le demande.
- Bug difficile ou changement risqué (données, migration) : vérifie autant que nécessaire.
- Ne désactive jamais un test. Les bugs de logique évidents sont à trouver par toi, pas par moi.

## 5. Déléguer pour économiser
| Tâche | Qui |
|---|---|
| Conception, choix, code difficile | Modèle principal (effort moyen par défaut) |
| Chercher, lister, renommer, mettre à jour docs/ | `petites-mains` (Haiku) |
| Vérifier et critiquer un écran | `verif-ecran` (Sonnet) |
| Audit de logique après une grosse modif | `auditeur` (Sonnet) |
| Texte simple : résumer un long log, proposer des formulations, traduire, données d'exemple | `outils/ia.sh` (Groq, Gemini… gratuits via le relais), résultat relu |

## 6. Sécurité et données
- Classe les données de l'app dans DESIGN.md : publiques, personnelles, sensibles (finance, santé).
- Jamais de clé, code ou mot de passe dans le dépôt, un artefact ou un message. Secrets = réglages Cloudflare ou de l'environnement.
- Données sensibles : rien vers une IA ou un service tiers sans besoin réel ; masquage possible à l'écran.
- Échappe tout texte inséré dans la page. Export et import des données toujours possibles (`Socle.store`).

## 7. Mémoire du projet
- docs/ETAT.md : état et reste à faire, mis à jour en fin de tâche (court).
- docs/DECISIONS.md : une ligne datée par décision ; « remplace : … » si elle en annule une autre.

## 8. Mettre une app existante au niveau
Un seul audit complet (`verif.js` + `verif-ecran` + `auditeur`), une seule liste d'écarts, corrigée en un lot. Pas de migration vers le socle sans raison claire.

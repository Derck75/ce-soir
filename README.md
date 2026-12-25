# Ce soir

Quoi manger ce soir, selon le temps, l'envie et ce qu'il y a à la maison. App web pour iPhone et Mac, partagée entre les téléphones d'un foyer.

- **L'installer chez soi, avec ses propres comptes** : [INSTALLER.md](INSTALLER.md)
- **La modifier** : [AGENTS.md](AGENTS.md) (méthode), [DESIGN.md](DESIGN.md) (identité), [docs/ETAT.md](docs/ETAT.md) (où en est l'app)

| Dossier | Rôle |
|---|---|
| `sources/` | L'app : `styles/`, `donnees/` (recettes, icônes) et `app/`, un fichier par écran ou par sujet |
| `index.html` | L'app assemblée par `python3 outils/construire.py`, jamais modifiée à la main |
| `relais/` | Le relais Cloudflare : partage entre téléphones, IA, imports, minuteurs |
| `tests/` | `tests/lancer.sh` lance tout, `tests/lancer.sh t15 t50` seulement ceux-là |

Photos : [CREDITS.md](CREDITS.md).

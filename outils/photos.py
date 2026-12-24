"""Photos du dépôt : empreinte de chaque photo de img/ et miniatures des grilles dans img/p/ (WebP 520 × 480, trois fois plus légères).
Appelé par construire.py. Remplacer une photo = remplacer img/<recette>.jpg : l'empreinte change, donc les téléphones reprennent la nouvelle."""
import hashlib, json
from pathlib import Path
IMG = Path(__file__).resolve().parents[1] / 'img'; MINI = IMG / 'p'; SUIVI = MINI / 'empreintes.json'
TAILLE, QUALITE = (520, 480), 68

def table():
    photos = {f.stem: hashlib.sha256(f.read_bytes()).hexdigest()[:8] for f in sorted(IMG.glob('*.jpg'))}
    faites = json.loads(SUIVI.read_text()) if SUIVI.exists() else {}
    a_faire = [i for i, h in photos.items() if faites.get(i) != h or not (MINI / f'{i}.webp').exists()]
    for f in MINI.glob('*.webp') if MINI.exists() else []:
        if f.stem not in photos: f.unlink()
    if a_faire:
        try: from PIL import Image, ImageOps
        except ImportError:
            print(len(a_faire), 'miniature(s) à refaire : installe Pillow (pip install pillow) puis relance. En attendant, la grande photo sert de repli.')
            for i in a_faire: (MINI / f'{i}.webp').unlink(missing_ok=True)
            return photos
        MINI.mkdir(exist_ok=True)
        for i in a_faire:
            im = ImageOps.exif_transpose(Image.open(IMG / f'{i}.jpg')).convert('RGB')
            ImageOps.fit(im, TAILLE, Image.LANCZOS).save(MINI / f'{i}.webp', 'WEBP', quality=QUALITE, method=6)
        print(len(a_faire), 'miniature(s) refaite(s)')
    if faites != photos: SUIVI.write_text(json.dumps(photos, indent=0, sort_keys=True) + '\n')
    return photos

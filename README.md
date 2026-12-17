# Atelier Nacre — maquette de site vitrine (Vitrine & Co)

Institut de beauté **fictif** à Castres. Maquette de démonstration pour portfolio et prospection.
HTML + CSS + JS vanilla, sans build. Animations : GSAP + ScrollTrigger + Lenis (CDN).

```
index.html        accueil : hero, manifeste, aperçu des soins, avis, bon cadeau
soins.html        carte complète des soins + filtres
institut.html     le rituel en 4 temps, le lieu, la praticienne
rendez-vous.html  formulaire, horaires, plan, FAQ
css/style.css   tout le style (variables en tête de fichier)
js/main.js      interactions et animations
images/         og-image.jpg (+ vos photos)
favicon.svg
```

## Lancer en local

Le site fonctionne en double-cliquant sur `index.html`, mais Formspree et certains navigateurs
préfèrent un petit serveur :

```bash
cd atelier-nacre
python -m http.server 8000
# puis ouvrir http://localhost:8000
```

Sur téléphone (même Wi-Fi) : `http://IP-DU-PC:8000`.

## Déployer

**Netlify** : glisser-déposer le dossier `atelier-nacre` sur https://app.netlify.com/drop. C'est tout.

**GitHub Pages** : créer un dépôt, pousser le contenu du dossier à la racine, puis
Settings → Pages → Branch `main` / `root`. Le site est en ligne en 1 à 2 minutes.

Pensez ensuite à remplacer `https://atelier-nacre.example/` (balises `canonical`, Open Graph, JSON-LD)
par la vraie adresse.

## Configurer Formspree

1. Créer un formulaire sur https://formspree.io et copier son identifiant (ex. `xyzabcd`).
2. Dans `rendez-vous.html`, chercher `https://formspree.io/f/VOTRE_ID` et remplacer `VOTRE_ID`.
3. Tant que `VOTRE_ID` est présent, le formulaire affiche un message « maquette » au lieu d'envoyer.

Anti-spam : champ caché `_gotcha` déjà en place. Les erreurs sont affichées sous chaque champ.

## Adapter à un vrai client (≈ 15 min)

| Quoi | Où |
|---|---|
| Couleurs | `css/style.css` → bloc `:root` (5 couleurs : prune #4A2D50, mauve #A9708B, ivoire, sable, encre + 2 nuances AA) |
| Polices | `:root` (`--font-titre`, `--font-accent`, `--font-texte`) **et** le lien Google Fonts dans le `<head>` des 4 pages |
| Nom, adresse, téléphone | rechercher/remplacer `Atelier Nacre`, `12 rue Fictive`, `05 63 00 00 00`, `+33563000000` dans les 4 pages |
| Horaires | `rendez-vous.html` + bloc JSON-LD (`openingHoursSpecification`) dans index, institut et rendez-vous |
| Lien de réservation en ligne | bouton « Réserver en ligne sur Planity » dans `rendez-vous.html` (`href="#"`) |
| Carte | `rendez-vous.html`, `src` de l'iframe OpenStreetMap : changer `bbox` et `marker` (lat, lon) |
| Tarifs | `soins.html` (une ligne `.carte__row` par soin) + aperçu dans `index.html` section 02 |
| Mentions légales | modale `#mentions` en bas des 4 pages (SIRET, hébergeur) |
| Avis | accueil, section 03 : retirer la mention « Avis d'exemple — maquette » une fois les vrais avis en place |

⚠️ Les numéros de téléphone ont des espaces insécables (pour ne pas se couper en fin de ligne) :
si un rechercher/remplacer ne trouve rien, cherchez `05` seul.

## Photos

Photos de démonstration Unsplash (licence libre), déjà recadrées et compressées en WebP dans `images/`.
Pour un vrai client, remplacer simplement les fichiers en gardant les mêmes noms (ou les mêmes proportions).
Les placeholders CSS (`.ph`) restent disponibles en secours.

Pour remettre une photo à la place d'un placeholder, remplacer le `<div>` placeholder par une image, en gardant la classe
`media__inner` (et `data-parallax` s'il y était) :

```html
<!-- avant -->
<div class="media__inner ph ph--1" data-parallax role="img" aria-label="Cabine de soin…"></div>
<!-- après -->
<img class="media__inner" data-parallax src="images/cabine-1.webp" alt="Cabine de soin…" loading="lazy" width="1200" height="1600">
```

Pour l'image qui suit le curseur dans la liste des soins : ajouter `data-img="images/soin-visage.webp"`
sur le `<li class="soin">` correspondant.

Compression : WebP, 1600 px de large maximum (`cwebp -q 78 -resize 1600 0 photo.jpg -o photo.webp`
ou https://squoosh.app).

### Photos à trouver (Unsplash / Pexels, tons chauds, lumière naturelle, pas de visages retouchés)

| Fichier conseillé | Emplacement | Sujet |
|---|---|---|
| `cabine-1.webp` (portrait) | Accueil, hero | cabine, table de soin, linge en lin, lumière du matin |
| `huile.webp` (carré) | Accueil, petite image | flacon d'huile ambrée sur une pierre |
| `accueil.webp` (portrait) | institut.html | banquette, luminaire en papier, tons olive |
| `cabine-2.webp` (portrait) | institut.html | table de soin sous fenêtre voilée |
| `produits.webp` (carré) | institut.html | pots, pinceaux, plateau céramique |
| `ongles.webp` (paysage) | institut.html | poste manucure bois clair, mains |
| `praticienne.webp` (portrait) | institut.html | mains posées sur un linge (ou vrai portrait du client) |
| `soin-visage.webp` … `soin-corps.webp` (3:4) | Accueil, image au curseur | une texture/geste par famille |
| `og-image.jpg` (1200×630) | partage réseaux | remplacer par une vraie photo + nom |

## Animations & accessibilité

- Apparition « filet puis fondu » : un trait fin se dessine de gauche à droite au-dessus de chaque titre,
  puis les lignes apparaissent en fondu ; les filets de section se tracent, les images apparaissent en fondu
  (aucun flou, aucun mouvement vertical), image qui suit le curseur sur la liste des soins (souris, ≥ 1024 px),
  bandeau défilant lent, préchargeur < 1,5 s (une fois par session), scroll fluide Lenis.
- Site en 4 pages courtes. Rituel et galerie : rangées qu'on fait glisser au doigt sur mobile, grilles sur desktop.
- `prefers-reduced-motion` : aucun mouvement, aucun préchargeur, défilements manuels.
- Si les CDN ne chargent pas, tout le contenu reste visible (garde-fou de 3 s).
- Menus et accordéons avec `aria-expanded`, piège à focus dans le menu mobile, `Échap` pour fermer.

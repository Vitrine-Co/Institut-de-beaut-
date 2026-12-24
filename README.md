# Atelier Nacre

Site de démonstration de Vitrine & Co pour un institut de beauté fictif à Castres. HTML, CSS et JavaScript simples, sans étape de construction : ouvrir `index.html` ou publier le dossier sur GitHub Pages.

- `index.html` : tout le site. Les soins portent leur durée dans `data-t` (20, 30, 45, 60, 75).
- `css/style.css` : les six teintes sont en haut du fichier (`[data-teinte=…]`).
- `js/main.js` : nuancier, choix du soin, horaires, formulaire.
- `images/ongles.webp` (forme des ongles) et `images/reflets.webp` (lumière) : posés sur `main.webp` pour colorer le vernis.
- `soins.html`, `institut.html`, `rendez-vous.html` : renvoient les anciennes adresses vers l'accueil.

Pour un vrai client : remplacer le téléphone, l'adresse, les tarifs, les photos et les mentions légales, retirer le bandeau de démonstration, relier le formulaire à Formspree avec un champ `_gotcha`.

# Ébrielle, boutique de perruques (marque fictive)

Projet personnel de Yves Désiré Goabi. Site statique : du HTML, du CSS et du JavaScript, sans outil à installer.

## Mettre le site en ligne (dépôt séparé du portfolio)

1. **Décompresse le ZIP** (clic droit, « Extraire tout »). Tous les fichiers sont au même endroit, sans dossier.
2. Sur ton dépôt `ebrielle`, clique sur « Add file », puis « Upload files ».
3. Sélectionne **tout** (Ctrl + A), glisse l'ensemble dans la page, attends la fin, puis clique sur « Commit changes ».
4. Vercel met le site à jour tout seul. Pour une première fois : https://vercel.com/new, importe le dépôt, « Other », « Deploy ».

## Les fichiers

- `contenu.js` : noms, textes, options, prix et calculs de prix. C'est ici qu'on change un mot ou un prix.
- `index.html` et `style.css` : la structure, puis l'apparence (ordinateur, téléphone, version calme).
- `page.js` : le chef d'orchestre. Il retient la perruque choisie et prévient la scène et les textes.
- `gestes.js` : la navigation de la vitrine au pavé tactile, au doigt et à la souris.
- `scene.js` : la scène dessinée par la carte graphique avec Three.js (velours, eau, perruques, rideau).
- `fiche.js` : la fiche produit et le tour complet. `collection.js` : la grille et ses filtres.
- `pack.js` : le composeur de tissages. `panier.js` : le panier. `commande.js` : la commande de démonstration.
- `outils.js` : les petites fonctions partagées.
- `afro.webp`, `lisse.webp`, etc. (téléphone), et les mêmes avec `g-` devant (ordinateur) : la vue de face, puis deux planches, `-face` (11 angles) et `-dos` (19 angles).

## Pour l'expliquer en entretien

1. **Pourquoi des images plutôt qu'un modèle 3D ?** Chaque perruque a des dizaines de milliers de cheveux, trop lourds pour
   un téléphone. Elles sont donc calculées dans Blender sous 30 angles, et la page passe d'un angle à l'autre.
2. **Pourquoi la rotation reste-t-elle fluide ?** Entre deux angles, un petit programme (un « shader ») fait glisser les deux
   images comme la surface d'un cylindre, puis les fond l'une dans l'autre.
3. **Pourquoi le site reste-t-il léger ?** Seules les vues de face se chargent au début. Les vues du dos arrivent quand on ouvre
   une fiche. Si l'appareil peine, la scène baisse d'elle-même sa finesse.
4. **Comment les directions restent-elles séparées ?** Chaque geste reçoit une seule direction dès son début. Gauche et droite
   changent de perruque ; haut et bas font défiler la page. Au pavé tactile, un geste compte pour une seule perruque,
   même avec l'inertie.
5. **Le panier garde les choix, jamais les prix.** Le prix est toujours recalculé, donc personne ne peut le modifier dans
   le navigateur. Dans une vraie boutique, le serveur referait ce calcul.
6. **Accessibilité** : tout marche au clavier, les erreurs du formulaire sont expliquées, les animations se coupent si l'appareil
   le demande, et la boutique reste utilisable sans la scène 3D.

## Sources

Perruques, bustes, rideau, tissages et écrin : créations originales pour ce projet, réalisées avec l'aide de Claude.
Lettres : Bodoni Moda et Instrument Sans (licence OFL). Three.js : licence MIT.

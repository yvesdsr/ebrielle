# Ébrielle, boutique de perruques (marque fictive)

Projet personnel de Yves Désiré Goabi. Site statique : du HTML, du CSS et du JavaScript, sans outil à installer.

## Mettre le site en ligne (dépôt séparé du portfolio)

1. **Décompresse le ZIP** (clic droit, « Extraire tout »). Ouvre le dossier obtenu : tu dois voir `index.html`,
   les autres fichiers, et les trois dossiers `img`, `police` et `vendor`.
2. Sur https://github.com/new, connecté à **yvesdsr**, crée un dépôt nommé `ebrielle`. Laisse-le vide.
3. Clique sur « uploading an existing file ».
4. Dans ton explorateur de fichiers, sélectionne **tout** (Ctrl + A), puis glisse l'ensemble dans la page GitHub.
   Glisse les **dossiers eux-mêmes**, sans les ouvrir. N'utilise pas le bouton « choose your files » : il ne garde pas les dossiers.
5. Vérifie la liste avant d'enregistrer : des noms doivent commencer par `img/`, `police/` et `vendor/`.
   Si tu vois `ecrin.webp` au lieu de `img/ecrin.webp`, recharge la page et recommence.
6. Clique sur « Commit changes ».
7. Sur https://vercel.com/new, importe le dépôt `ebrielle`, choisis « Other », puis « Deploy ».

## Les fichiers

- `contenu.js` : noms, textes, options, prix et calculs de prix. C'est ici qu'on change un mot ou un prix.
- `index.html` et `style.css` : la structure, puis l'apparence (ordinateur, téléphone, version calme).
- `page.js` : le chef d'orchestre. Il lit le défilement et prévient la scène et les textes.
- `scene.js` : la scène dessinée par la carte graphique avec Three.js (velours, eau, perruques, rideau).
- `fiche.js` : la fiche produit et le tour complet. `collection.js` : la grille et ses filtres.
- `pack.js` : le composeur de tissages. `panier.js` : le panier. `commande.js` : la commande de démonstration.
- `outils.js` : les petites fonctions partagées.
- `img/muses/g` (ordinateur) et `img/muses/p` (téléphone) : la vue de face, puis deux planches, `-face` (11 angles) et `-dos` (19 angles).

## Pour l'expliquer en entretien

1. **Pourquoi des images plutôt qu'un modèle 3D ?** Chaque perruque a des dizaines de milliers de cheveux, trop lourds pour
   un téléphone. Elles sont donc calculées dans Blender sous 30 angles, et la page passe d'un angle à l'autre.
2. **Pourquoi la rotation reste-t-elle fluide ?** Entre deux angles, un petit programme (un « shader ») fait glisser les deux
   images comme la surface d'un cylindre, puis les fond l'une dans l'autre.
3. **Pourquoi le site reste-t-il léger ?** Seules les vues de face se chargent au début. Les vues du dos arrivent quand on ouvre
   une fiche. Si l'appareil peine, la scène baisse d'elle-même sa finesse.
4. **Le défilement donne un seul nombre**, et tout en dépend : position, taille, lumière, angle, textes.
5. **Le panier garde les choix, jamais les prix.** Le prix est toujours recalculé, donc personne ne peut le modifier dans
   le navigateur. Dans une vraie boutique, le serveur referait ce calcul.
6. **Accessibilité** : tout marche au clavier, les erreurs du formulaire sont expliquées, les animations se coupent si l'appareil
   le demande, et la boutique reste utilisable sans la scène 3D.

## Sources

Perruques, bustes, rideau, tissages et écrin : créations originales pour ce projet, réalisées avec l'aide de Claude.
Lettres : Bodoni Moda et Instrument Sans (licence OFL). Three.js : licence MIT.

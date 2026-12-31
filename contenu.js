// Toutes les donnees du site : noms, textes, options et prix. Pour changer un mot ou un prix, c'est ici.
// La marque est fictive : les prix, en francs CFA, sont des exemples.
export const MARQUE = 'Ébrielle';

// "image" = nom des fichiers dans img/muses/   "famille" = filtre de la collection
// "longueurs" en cm, avec le supplement de prix. "photo" = la longueur montree par l'image.
export const MUSES = [
  { image: 'lisse',   nom: 'Nuit d’Ébrié',    famille: 'lisse',   type: 'Lisse, raie au milieu', photo: 60, base: 135000, longueurs: { 45: 0, 60: 25000, 70: 45000 },
    texte: 'Un noir profond qui tombe droit, comme la lagune sans vent.' },
  { image: 'cuivre',  nom: 'Latérite',        famille: 'boucle',  type: 'Bouclée, cuivre',       photo: 35, base: 125000, longueurs: { 30: 0, 35: 10000, 45: 30000 },
    texte: 'La couleur de la terre rouge juste après la pluie.' },
  { image: 'carre',   nom: 'Carré Plateau',   famille: 'lisse',   type: 'Carré net, espresso',   photo: 25, base: 95000,  longueurs: { 25: 0, 30: 10000, 35: 20000 },
    texte: 'Une ligne franche, coupée au ras de la mâchoire.' },
  { image: 'afro',    nom: 'Plein soleil',    famille: 'boucle',  type: 'Afro, brun naturel',    photo: 20, base: 90000,  longueurs: { 15: 0, 20: 8000, 25: 18000 },
    texte: 'Du volume, de la lumière, et rien à cacher.' },
  { image: 'vague',   nom: 'Marée de Bassam', famille: 'ondule',  type: 'Ondulée, reflets miel', photo: 55, base: 150000, longueurs: { 45: 0, 55: 20000, 65: 42000 },
    texte: 'De grandes vagues souples qui s’éclaircissent vers les pointes.' },
  { image: 'tresses', nom: 'Tresses Cocody',  famille: 'tresse',  type: 'Tresses longues, brun', photo: 65, base: 120000, longueurs: { 50: 0, 65: 20000, 75: 35000 },
    texte: 'Des heures de tressage, posées en un seul geste.' },
  { image: 'boucles', nom: 'Pluie de juin',   famille: 'boucle',  type: 'Boucles serrées, noir', photo: 50, base: 145000, longueurs: { 40: 0, 50: 20000, 60: 40000 },
    texte: 'Dense et vivante, comme la saison des pluies.' },
];
export const FAMILLES = { tout: 'Toutes', lisse: 'Lisses', ondule: 'Ondulées', boucle: 'Bouclées et afro', tresse: 'Tresses' };

// Options communes a toutes les perruques : [cle, texte affiche, supplement]
export const DENSITES = [['legere', 'Légère', 0], ['naturelle', 'Naturelle', 10000], ['pleine', 'Pleine', 25000]];
export const BONNETS  = [['s', 'Petit', 0], ['m', 'Moyen', 0], ['l', 'Grand', 0]];
export const DENTELLES = [['avant', 'À l’avant', 0], ['entiere', 'Tout le tour', 30000]];

// Pack de tissages
export const TEXTURES = [['lisse', 'Lisse', 0], ['ondule', 'Ondulée', 1500], ['boucle', 'Bouclée', 3000]];
export const TEINTES  = [['noir', 'Noir'], ['espresso', 'Espresso'], ['miel', 'Miel']];
export const PACK = { min: 35, max: 75, pas: 5, base: 21000, parPas: 2500, fermeture: 28000 };

export const LIVRAISONS = [['abidjan', 'Livraison à Abidjan', 2000], ['atelier', 'Retrait à l’atelier', 0]];
export const COMMUNES = ['Abobo', 'Adjamé', 'Attécoubé', 'Bingerville', 'Cocody', 'Koumassi', 'Marcory', 'Plateau', 'Port-Bouët', 'Treichville', 'Yopougon'];

// --- Calculs de prix : une seule source, utilisee par la fiche, le pack et le panier ---
const supplement = (liste, cle) => liste.find(o => o[0] === cle)?.[2] ?? 0;
export const libelle = (liste, cle) => liste.find(o => o[0] === cle)?.[1] ?? '';
export const muse = image => MUSES.find(m => m.image === image);
export const prixPerruque = o => { const m = muse(o.id); return m.base + (m.longueurs[o.longueur] ?? 0) + supplement(DENSITES, o.densite) + supplement(DENTELLES, o.dentelle); };
export const prixPack = o => o.longueurs.reduce((s, cm) => s + PACK.base + (cm - PACK.min) / PACK.pas * PACK.parPas + supplement(TEXTURES, o.texture), 0) + (o.fermeture ? PACK.fermeture : 0);
export const francs = n => new Intl.NumberFormat('fr-FR').format(n) + ' F CFA';

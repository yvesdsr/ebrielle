// Le panier. Il ne garde que les choix (jamais les prix) : le prix est toujours recalcule par contenu.js.
import { $, $$, cree, annonce } from './outils.js';
import { MUSES, DENSITES, BONNETS, DENTELLES, TEXTURES, TEINTES, PACK, muse, libelle, prixPerruque, prixPack, francs } from './contenu.js';
import { ouvreCommande } from './commande.js';

const CLE = 'ebrielle-panier', fenetre = $('.panier');
export let lignes = lis();

// Ce qui sort de la memoire du navigateur a pu etre abime : on ne garde que les lignes valables
function lis() {
  try {
    return JSON.parse(localStorage.getItem(CLE) || '[]').filter(l => l && l.options && Number.isInteger(l.qte) && l.qte > 0 && l.qte < 10 && (l.sorte === 'pack'
      ? TEXTURES.some(t => t[0] === l.options.texture) && TEINTES.some(t => t[0] === l.options.teinte) && Array.isArray(l.options.longueurs) && l.options.longueurs.length === 3 && l.options.longueurs.every(c => c >= PACK.min && c <= PACK.max)
      : MUSES.some(m => m.image === l.options.id && l.options.longueur in m.longueurs)));
  } catch { return []; }
}
function garde() { try { localStorage.setItem(CLE, JSON.stringify(lignes)); } catch { /* navigation privee : le panier vit le temps de la visite */ } }

export const prix = l => (l.sorte === 'pack' ? prixPack : prixPerruque)(l.options) * l.qte;
export const sousTotal = () => lignes.reduce((s, l) => s + prix(l), 0);
export function decrit(l) {
  const o = l.options;
  return l.sorte === 'pack'
    ? { nom: 'Pack de trois tissages', image: `img/tissages/${o.texture}-${o.teinte}.webp`, detail: `${libelle(TEXTURES, o.texture)}, ${libelle(TEINTES, o.teinte).toLowerCase()}, ${o.longueurs.join(' / ')} cm${o.fermeture ? ', avec fermeture' : ''}` }
    : { nom: muse(o.id).nom, image: `img/muses/p/${o.id}.webp`, detail: `${o.longueur} cm, densité ${libelle(DENSITES, o.densite).toLowerCase()}, bonnet ${libelle(BONNETS, o.bonnet).toLowerCase()}, dentelle ${libelle(DENTELLES, o.dentelle).toLowerCase()}` };
}

export function ajoute(sorte, options) {
  const meme = lignes.find(l => l.sorte === sorte && JSON.stringify(l.options) === JSON.stringify(options));
  if (meme) { if (meme.qte >= 9) return annonce('Neuf au maximum par article'); meme.qte++; } else lignes.push({ sorte, options, qte: 1 });
  dessine(); $$('.compte').forEach(c => { c.classList.remove('saute'); void c.offsetWidth; c.classList.add('saute'); });
  annonce(`${decrit({ sorte, options }).nom} : ajouté au panier`);
}
export function vide() { lignes = []; dessine(); }

function change(i, delta) {
  const l = lignes[i]; l.qte = Math.min(9, l.qte + delta); if (l.qte < 1) lignes.splice(i, 1);
  dessine(); ($$('.quantite', fenetre)[Math.min(i, lignes.length - 1)]?.querySelector('button') || $('.fermer', fenetre)).focus();
}

export function dessine() {
  garde();
  const n = lignes.reduce((s, l) => s + l.qte, 0); $$('.compte').forEach(c => { c.textContent = n; });
  $('.lignes', fenetre).replaceChildren(...lignes.map((l, i) => {
    const d = decrit(l);
    return cree('li', { className: 'ligne' }, cree('img', { src: d.image, alt: '' }), cree('div', {},
      cree('h3', { textContent: d.nom }), cree('p', { textContent: d.detail }),
      cree('div', { className: 'quantite' },
        cree('button', { type: 'button', textContent: '−', ariaLabel: l.qte > 1 ? `Un ${d.nom} de moins` : `Retirer ${d.nom}`, onclick: () => change(i, -1) }), cree('span', { textContent: l.qte }),
        cree('button', { type: 'button', textContent: '+', ariaLabel: `Un ${d.nom} de plus`, onclick: () => change(i, 1) }), cree('b', { textContent: francs(prix(l)) }))));
  }));
  $('.lignes', fenetre).hidden = $('.panier-bas').hidden = !n; $('.panier-vide').hidden = !!n;
  $('.total output', fenetre).textContent = francs(sousTotal());
}

export function installe() {
  $$('.bouton-panier').forEach(b => { b.onclick = () => fenetre.showModal(); });
  $('.fermer', fenetre).onclick = () => fenetre.close();
  fenetre.addEventListener('click', e => { if (e.target === fenetre && e.clientX < fenetre.getBoundingClientRect().left) fenetre.close(); });   // clic a cote
  $('.commander').onclick = () => { fenetre.close(); ouvreCommande(); };
  dessine();
}

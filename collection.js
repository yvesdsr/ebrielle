// La grille des sept perruques : filtres, et rotation au survol de la souris
import { $, $$, cree, puces, calme } from './outils.js';
import { MUSES, FAMILLES, prixPerruque, francs } from './contenu.js';

const carte = m => {
  const img = cree('img', { src: `img/muses/p/${m.image}.webp`, width: 400, height: 640, loading: 'lazy', alt: m.type });
  const a = cree('a', { className: 'carte', href: `#perruque-${m.image}` }, img, cree('div', {}, cree('h3', { textContent: m.nom }), cree('span', { textContent: m.type }),
    cree('span', { textContent: 'dès ' + francs(prixPerruque({ id: m.image, longueur: Object.keys(m.longueurs)[0], densite: 'legere', dentelle: 'avant' })) })));
  if (!calme && matchMedia('(hover:hover)').matches) {
    // au premier passage de la souris, on charge les 11 vues ; ensuite la perruque suit la souris
    const toile = cree('canvas', { width: 400, height: 640 }), planche = cree('img'), trait = toile.getContext('2d'); let vue = -1;
    a.onpointerenter = () => { planche.src ||= `img/muses/p/${m.image}-face.webp`; };
    a.onpointermove = e => {
      const r = a.getBoundingClientRect(), k = Math.min(10, Math.max(0, Math.floor((e.clientX - r.left) / r.width * 11)));
      if (k === vue || !planche.complete || !planche.naturalWidth) return;
      vue = k; trait.clearRect(0, 0, 400, 640); trait.drawImage(planche, k * 400, 0, 400, 640, 0, 0, 400, 640); if (img.isConnected) img.replaceWith(toile);
    };
    a.onpointerleave = () => { vue = -1; if (toile.isConnected) toile.replaceWith(img); };
  }
  const li = cree('li', {}, a); li.dataset.famille = m.famille; return li;
};

export function installe() {
  const grille = $('.grille'), filtres = $('.filtres'); grille.append(...MUSES.map(carte));
  filtres.append(...puces('famille', '', Object.entries(FAMILLES), 'tout').querySelectorAll('.puces'));
  filtres.onchange = e => {
    const f = e.target.value, applique = () => {
      $$('li', grille).forEach(li => { li.hidden = f !== 'tout' && li.dataset.famille !== f; }); grille.classList.toggle('filtree', f !== 'tout');
      const n = $$('li:not([hidden])', grille).length; $('.resultat').textContent = `${n} perruque${n > 1 ? 's' : ''}`;
    };
    document.startViewTransition && !calme ? document.startViewTransition(applique) : applique();
  };
}

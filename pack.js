// Le composeur de pack : trois tissages suspendus dont la longueur suit les curseurs
import { $, $$, cree, puces, vole } from './outils.js';
import { TEXTURES, TEINTES, PACK, prixPack, francs } from './contenu.js';
import { ajoute } from './panier.js';

export function installe() {
  const form = $('.pack-form'), tringle = $('.pack-tringle'), longueurs = [45, 50, 55];
  $('.pack-choix').append(puces('texture', 'Texture', TEXTURES, 'ondule'), puces('teinte', 'Teinte', TEINTES, 'espresso'));
  $('.prix-fermeture').textContent = '+ ' + francs(PACK.fermeture);
  const curseurs = longueurs.map((cm, i) => {
    const sortie = cree('output', { htmlFor: `t${i}` }), c = cree('input', { type: 'range', id: `t${i}`, min: PACK.min, max: PACK.max, step: PACK.pas, value: cm });
    $('.pack-longueurs').append(cree('div', { className: 'reglage' }, cree('label', { htmlFor: `t${i}`, textContent: ['Premier', 'Deuxième', 'Troisième'][i] + ' tissage' }), sortie, c)); c.sortie = sortie; return c;
  });
  const pieces = longueurs.map(() => { const t = cree('div', { className: 'tissage' }, cree('div', {}, cree('img', { alt: '', loading: 'lazy', width: 320, height: 800 })), cree('b')); tringle.append(t); return t; });

  const options = () => { const d = new FormData(form); return { texture: d.get('texture'), teinte: d.get('teinte'), longueurs: curseurs.map(c => +c.value), fermeture: d.has('fermeture') }; };
  function dessine() {
    const o = options();
    pieces.forEach((p, i) => {
      const cm = o.longueurs[i], src = `img/tissages/${o.texture}-${o.teinte}.webp`, img = $('img', p);
      if (p.dataset.cm !== String(cm) || img.getAttribute('src') !== src) { p.classList.remove('balance'); void p.offsetWidth; p.classList.add('balance'); }   // il se balance un peu
      p.dataset.cm = cm; p.style.setProperty('--cm', cm); if (img.getAttribute('src') !== src) img.src = src;
      $('b', p).textContent = curseurs[i].sortie.textContent = `${cm} cm`;
    });
    $('.pack-prix').textContent = francs(prixPack(o));
  }
  form.addEventListener('input', dessine);
  $('.degrade').onclick = () => { const plus = Math.min(+curseurs[0].value, PACK.max - 2 * PACK.pas); curseurs.forEach((c, i) => { c.value = plus + i * PACK.pas; }); dessine(); };
  form.addEventListener('submit', e => { e.preventDefault(); const o = options(); vole(`img/tissages/${o.texture}-${o.teinte}.webp`, pieces[1].getBoundingClientRect(), $('.entete .bouton-panier')); ajoute('pack', o); });
  dessine();
}

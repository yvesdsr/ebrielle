// Petites fonctions partagees par tous les fichiers
export const $ = (s, ou = document) => ou.querySelector(s);
export const $$ = (s, ou = document) => [...ou.querySelectorAll(s)];
export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const borne = v => Math.min(1, Math.max(0, v));
export const doux = t => t * t * (3 - 2 * t);

/** Fabrique un element. Le texte passe par textContent : ce que tape une personne n'est jamais lu comme du HTML. */
export function cree(nom, props = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(props)) k in e ? (e[k] = v) : e.setAttribute(k, v);
  e.append(...enfants); return e;
}

/** Un groupe de choix en pastilles. options : [[valeur, texte], ...] */
export function puces(nom, titre, options, choisi) {
  return cree('fieldset', {}, cree('legend', { textContent: titre }), cree('div', { className: 'puces' }, ...options.map(([v, t]) =>
    cree('label', { className: 'puce' }, cree('input', { type: 'radio', name: nom, value: v, defaultChecked: String(v) === String(choisi) }), cree('span', { textContent: t })))));
}

let minuterie;
export function annonce(texte) {
  const a = $('.annonce'); ($$('dialog[open]').pop() || document.body).append(a);
  a.textContent = texte; a.classList.add('la'); clearTimeout(minuterie); minuterie = setTimeout(() => a.classList.remove('la'), 2600);
}

/** Fait voler une image jusqu'au bouton du panier */
export function vole(src, depart, bouton) {
  if (calme || !depart || !bouton) return;
  const a = bouton.getBoundingClientRect(), h = Math.min(260, depart.height), l = h * .5;
  const x = depart.left + depart.width / 2 - l / 2, y = depart.top + depart.height / 2 - h / 2;
  const i = cree('img', { src, alt: '' });
  i.style.cssText = `position:fixed;z-index:30;left:${x}px;top:${y}px;height:${h}px;width:${l}px;object-fit:contain;pointer-events:none`;
  (bouton.closest('dialog') || document.body).append(i);
  const dx = a.left + a.width / 2 - x - l / 2, dy = a.top + a.height / 2 - y - h / 2;
  i.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .45}px,${dy * .2 - 60}px) scale(.8)`, opacity: 1, offset: .4 }, { transform: `translate(${dx}px,${dy}px) scale(.08)`, opacity: .3 }],
    { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.finally(() => i.remove());
}

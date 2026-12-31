// La fiche produit. Elle emprunte la scene 3D de la vitrine : c'est la meme perruque qui avance et qu'on fait tourner.
// Chaque fiche a son adresse (#perruque-lisse), donc le bouton retour du telephone la ferme.
import { $, cree, puces, calme, vole } from './outils.js';
import { MUSES, DENSITES, BONNETS, DENTELLES, prixPerruque, francs } from './contenu.js';
import { ajoute } from './panier.js';

const fenetre = $('.fiche'), form = $('.fiche-panneau'), curseur = $('.tourner input'), PREFIXE = '#perruque-';
export const etat = { ouverte: false, cible: 0, avance: 0, index: 0, centre: 0 };   // lu a chaque image par page.js

let scene = null, toile, chezElle, reveille, venueDuSite = false;
let angle = 0, elan = 0, demo = null, tire = false, x0 = 0, a0 = 0;

const options = () => { const d = new FormData(form), o = { id: MUSES[etat.index].image }; for (const k of ['longueur', 'densite', 'bonnet', 'dentelle']) o[k] = d.get(k); o.longueur = +o.longueur; return o; };

// Petit dessin de dos : montre jusqu'ou tombe la longueur choisie
function silhouette(cm) {
  const bas = 10 + cm * 1.45, l = 17 + cm * .05;                  // hauteur et demi-largeur des pointes
  return `<svg viewBox="0 0 100 128" role="img" aria-label="${cm} cm : ${cm < 28 ? 'au-dessus des épaules' : cm < 42 ? 'aux épaules' : cm < 62 ? 'au milieu du dos' : 'vers la taille'}">
    <path d="M43 30h14v12c2 7 27 5 31 17 4 14 5 40 6 69H81l-4-42c0 14-2 28-2 42H25c0-14-2-28-2-42l-4 42H6c1-29 2-55 6-69 4-12 29-10 31-17Z" fill="#9c4c2b"/>
    <ellipse cx="50" cy="22" rx="13" ry="17" fill="#9c4c2b"/>
    <path d="M50 3c11 0 17 8 17 20L${50 + l} ${bas}Q50 ${bas + 5} ${50 - l} ${bas}L33 23C33 11 39 3 50 3Z" fill="#f0cb8b"/></svg>`;
}

function remplit(i) {
  const m = MUSES[i], avant = MUSES[(i + 6) % 7], apres = MUSES[(i + 1) % 7];
  $('#fiche-nom').textContent = m.nom; $('.fiche-texte', fenetre).textContent = m.texte;
  const dessin = cree('div');
  $('.fiche-choix').replaceChildren(
    cree('div', { className: 'taille-choix' }, puces('longueur', 'Longueur', Object.keys(m.longueurs).map(l => [l, `${l} cm`]), m.photo), dessin),
    puces('densite', 'Densité', DENSITES, 'naturelle'), puces('bonnet', 'Tour de tête', BONNETS, 'm'), puces('dentelle', 'Dentelle', DENTELLES, 'avant'));
  form.oninput = () => { const o = options(); $('.fiche-prix').textContent = francs(prixPerruque(o)); dessin.innerHTML = silhouette(o.longueur); };
  form.oninput(); form.scrollTo(0, 0);
  const p = $('.precedente'), s = $('.suivante');
  p.textContent = `← ${avant.nom}`; p.href = PREFIXE + avant.image; s.textContent = `${apres.nom} →`; s.href = PREFIXE + apres.image;
}

function ouvre(i) {
  const change = etat.ouverte; etat.index = i; remplit(i); fenetre.classList.remove('fermeture');
  angle = change ? angle : 0; elan = 0; demo = null; curseur.value = 0;
  if (!change) {
    etat.ouverte = true; etat.cible = 1; etat.centre = i;
    if (scene) {
      // Si la perruque est deja en scene, elle avance. Sinon la fiche arrive en fondu, deja en place.
      const r = chezElle.getBoundingClientRect(), enScene = Math.abs(r.top) < 5 && scene.presente === i;
      etat.avance = enScene && !calme ? 0 : 1; fenetre.classList.toggle('fondu', !enScene);
      $('.fiche-scene').append(toile);
    }
    fenetre.showModal(); scene?.taille(); reveille();
  }
  if (!scene) return $('.fiche-scene').replaceChildren(cree('img', { src: `img/muses/g/${MUSES[i].image}.webp`, alt: MUSES[i].type }));
  const bulle = $('.tourner span'); bulle.textContent = 'La perruque arrive…';
  scene.chargerTour(i).then(ok => {
    if (!etat.ouverte || etat.index !== i) return;
    if (!ok) curseur.value = 0;
    bulle.textContent = ok ? 'Glisse pour tourner' : 'Le tour complet n’a pas pu se charger. Vérifie ta connexion.';
    if (ok && !calme && !tire) demo = { t: 0, de: angle };        // un tour de presentation, que le moindre geste arrete
  });
}

function ferme() {
  if (!etat.ouverte) return;
  etat.ouverte = false; etat.cible = 0; fenetre.classList.add('fermeture');
  const r = chezElle.getBoundingClientRect(), visible = r.top < innerHeight && r.bottom > 0;
  if (!scene || calme || !visible) return rend();
  setTimeout(() => { if (!etat.ouverte) rend(); }, 650);
}
function rend() {                                                 // la toile retourne dans la vitrine
  etat.avance = 0; if (scene) { chezElle.prepend(toile); scene.taille(); } fenetre.classList.remove('fermeture'); fenetre.close(); reveille();
}

const quitte = () => { if (venueDuSite) history.back(); else { location.hash = 'collection'; } };

// Les angles calcules : tous les 8 degres devant (-40 a 40), tous les 14 degres pour le reste du tour
function vueProche(x) {
  const tours = Math.round(x / 360) * 360, r = x - tours;         // r entre -180 et 180
  if (Math.abs(r) <= 40) return tours + Math.round(r / 8) * 8;
  return tours + (r > 0 ? 40 + Math.round((r - 40) / 14) * 14 : -40 - Math.round((-r - 40) / 14) * 14);
}

/** appele a chaque image par page.js */
export function avance(dt) {
  if (!scene) return;
  etat.avance = Math.min(1, Math.max(0, etat.avance + Math.sign(etat.cible - etat.avance) * dt / .75));
  if (Math.abs(etat.cible - etat.avance) < .01) etat.avance = etat.cible;
  let ecart = etat.index - etat.centre; if (ecart > 3.5) ecart -= 7; if (ecart < -3.5) ecart += 7;
  etat.centre = calme || Math.abs(ecart) < .002 ? etat.index : etat.centre + ecart * (1 - Math.exp(-dt * 5));
  if (Math.abs(etat.index - etat.centre) > 3.5) etat.centre += etat.centre < 3 ? 7 : -7;
  if (demo) { demo.t += dt / 6; const t = Math.min(1, demo.t); angle = demo.de + 360 * (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2); if (t === 1) demo = null; }
  else if (!tire) {
    angle += elan * dt; elan *= Math.exp(-dt * 2.6);
    if (Math.abs(elan) < 25) angle += (vueProche(angle) - angle) * (1 - Math.exp(-dt * 6));   // au repos, elle se pose sur une vraie vue : l'image est parfaitement nette
  }
  if (!etat.ouverte) { const a = ((angle + 180) % 360 + 360) % 360 - 180; angle = a * Math.exp(-dt * 7); }
  scene.angleFiche = angle;
  if (document.activeElement !== curseur || demo) curseur.value = ((angle + 180) % 360 + 360) % 360 - 180;
}

export function installe(s, t, r) {
  scene = s; toile = t; chezElle = $('.ecran'); reveille = r;
  const lis = () => {
    const i = MUSES.findIndex(m => PREFIXE + m.image === location.hash);
    if (i >= 0) ouvre(i); else ferme();
  };
  addEventListener('hashchange', () => { if (location.hash.startsWith(PREFIXE) && !etat.ouverte) venueDuSite = true; lis(); });
  // passer d'une perruque a l'autre remplace l'adresse : "Retour" ferme la fiche d'un coup
  for (const a of [$('.precedente'), $('.suivante')]) a.onclick = e => { e.preventDefault(); location.replace(a.getAttribute('href')); };
  $('.fiche-retour').onclick = quitte;
  fenetre.addEventListener('cancel', e => { e.preventDefault(); quitte(); });          // touche Echap

  curseur.oninput = () => { demo = null; elan = 0; angle = +curseur.value; };
  const zone = $('.fiche-scene');
  zone.addEventListener('pointerdown', e => { tire = true; demo = null; elan = 0; x0 = e.clientX; a0 = angle; zone.setPointerCapture(e.pointerId); });
  let xp = 0, tp = 0;
  zone.addEventListener('pointermove', e => { if (!tire) return; const n = performance.now(); angle = a0 + (e.clientX - x0) * .55; if (n > tp) elan = (e.clientX - xp) * .55 / Math.max(.008, (n - tp) / 1000); xp = e.clientX; tp = n; });
  for (const f of ['pointerup', 'pointercancel']) zone.addEventListener(f, () => { tire = false; if (performance.now() - tp > 80 || calme) elan = 0; elan = Math.max(-500, Math.min(500, elan)); });

  form.addEventListener('submit', e => {
    e.preventDefault(); const o = options(), z = zone.getBoundingClientRect(), large = innerWidth > 700;
    vole(`img/muses/p/${o.id}.webp`, { left: z.left, top: z.top, width: z.width * (large ? .54 : 1), height: z.height * (large ? 1 : .47) }, $('.fiche-panier')); ajoute('perruque', o);
  });
  lis();
}

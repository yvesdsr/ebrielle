// Le chef d'orchestre : il ecoute les gestes, retient quelle perruque est choisie, et previent la scene et les textes.
// Regle de la vitrine : gauche et droite changent de perruque, haut et bas font defiler la page. Jamais les deux.
import { MARQUE, MUSES } from './contenu.js';
import { Scene } from './scene.js';
import { $, $$, calme, borne, doux } from './outils.js';
import * as collection from './collection.js';
import * as pack from './pack.js';
import * as panier from './panier.js';
import * as fiche from './fiche.js';
import { ecouteGestes } from './gestes.js';

const corps = document.body, vitrine = $('.vitrine'), ecran = $('.ecran'), titre = $('.titre'), legende = $('.legende'), reperes = $('.reperes'), toile = $('.toile'), commandes = $('.commandes');
const pause = ms => new Promise(r => setTimeout(r, ms));

collection.installe(); pack.installe(); panier.installe();

// La perruque choisie : -1 = vue large sur les sept, sinon de 0 a 6. Tout le reste en decoule.
const DERNIERE = MUSES.length - 1, MILIEU = 3;
let rang = -1;

// Le nom, decoupe en lettres pour les animer une par une
$('.logo').innerHTML = [...MARQUE].map((l, i) => `<span aria-hidden="true" style="--i:${i}">${l}</span>`).join('');

// Les sept reperes cliquables du bas
MUSES.forEach((m, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', m.nom); b.innerHTML = '<i></i>';
  b.onclick = () => va(i); reperes.append(b);
});

const fleches = { '-1': $('.fleche-avant'), 1: $('.fleche-apres') };
function va(i) {
  rang = Math.min(DERNIERE, Math.max(-1, i));
  fleches[-1].disabled = rang === 0; fleches[1].disabled = rang === DERNIERE;
}
// sens : -1 = vers la gauche, 1 = vers la droite. Depuis la vue large, on s'approche d'abord de celle du milieu.
const passe = sens => va(rang < 0 ? MILIEU : Math.min(DERNIERE, Math.max(0, rang + sens)));
for (const sens of [-1, 1]) fleches[sens].onclick = () => passe(sens);

let affichee = -1;
function montreLegende(i) {
  if (i === affichee) return; affichee = i;
  const m = MUSES[i];
  $('.legende-nom').textContent = m.nom; $('.legende-texte').textContent = m.texte; $('.legende-type').textContent = m.type;
  $('.legende-lien').href = `#perruque-${m.image}`;
  legende.classList.remove('change'); void legende.offsetWidth; legende.classList.add('change');   // relance l'animation
}
let repere = -1;
function montreRepere(i) {
  if (i === repere) return; repere = i;
  [...reperes.children].forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}

// Menu du telephone
const menu = $('.menu');
$('.bouton-menu').onclick = () => menu.showModal();
$('.fermer', menu).onclick = () => menu.close();
// Tout lien interne ferme les fenetres ouvertes avant d'aller a sa section
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.closest('.fiche')) return;
  if (menu.open) menu.close(); if ($('.panier').open) $('.panier').close();
});

// Les blocs apparaissent quand ils entrent dans l'ecran ; l'en-tete se pose sur un fond apres la vitrine
if (!calme) {
  document.documentElement.classList.add('anime');
  const guette = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('la'); guette.unobserve(e.target); } }), { rootMargin: '0px 0px -10%' });
  $$('[data-apparait]').forEach(e => guette.observe(e));
}

// Sans WebGL (vieux telephone, reglage bloque) : la collection, le pack et le panier marchent quand meme
function secours() { corps.className = 'sans-gl'; fiche.installe(null, toile, () => {}); }

async function demarre() {
  let scene;
  try { scene = new Scene(toile, MUSES, calme); await scene.charger(); }
  catch (e) { console.error(e); return secours(); }

  let ouverture = 0, debut = null, approche = 0, centre = MILIEU, avant = performance.now(), visible = true, tourne = false;
  const reveille = () => { if (!tourne) { tourne = true; avant = performance.now(); requestAnimationFrame(image); } };

  function image(maintenant) {
    if (visible || fiche.etat.ouverte || fiche.etat.avance) requestAnimationFrame(image); else { tourne = false; return; }
    const dt = Math.min(.05, (maintenant - avant) / 1000); avant = maintenant;

    // 1. Ouverture du rideau : 3 secondes, avec un depart et une arrivee en douceur
    if (debut !== null && ouverture < 1) {
      const t = calme ? 1 : borne((maintenant - debut) / 3000);
      ouverture = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    // 2. De la vue large vers la perruque choisie : la camera s'approche en une seconde environ
    approche = calme ? +(rang >= 0) : borne(approche + (rang >= 0 ? 1 : -1) * dt / 1.1);
    const pres = doux(approche);

    // 3. D'une perruque a l'autre : on suit le doigt pendant le geste, puis on se pose sur celle qui est choisie
    const cible = Math.min(DERNIERE + .25, Math.max(-.25, (rang < 0 ? MILIEU : rang) + tirage));
    if (approche === 0) centre = cible; else centre += (cible - centre) * (calme ? 1 : 1 - Math.exp(-dt * (tirage ? 16 : 5.5)));
    const entree = MILIEU * (1 - pres) + centre * pres;           // la camera part toujours du milieu
    const proche = Math.min(DERNIERE, Math.max(0, Math.round(centre)));

    // 4. Les tetes suivent un peu la souris, puis reviennent doucement
    main *= Math.exp(-dt * 2.2);
    scene.angleMain += (main - scene.angleMain) * (1 - Math.exp(-dt * 12));

    // 5. La fiche produit prend la main sur la scene quand elle est ouverte
    fiche.avance(dt); const f = fiche.etat.avance;
    scene.presente = pres > .9 ? proche : -1;
    scene.dessine({ centre: entree + (fiche.etat.centre - entree) * f, pres: pres + (1 - pres) * f, ouverture: Math.max(ouverture, f), fiche: f, dt });

    // 6. Textes
    const fini = borne((ouverture - .8) / .2);
    titre.style.setProperty('--vue', fini * borne(1 - approche / .35));
    const net = calme ? 1 : borne(1 - Math.abs(centre - proche) * 3);
    legende.style.setProperty('--vue', borne((pres - .8) / .2) * net * (1 - f));
    legende.inert = pres < .8;
    commandes.style.setProperty('--vue', fini); commandes.inert = fini < .5;
    if (pres > .3) montreLegende(proche);
    montreRepere(rang);
  }

  // Doigt, souris et pave tactile : voir gestes.js. "tirage" est le deplacement en cours, en nombre de perruques.
  let tirage = 0, main = 0;
  const jouable = () => corps.classList.contains('ouvert') && !fiche.etat.ouverte;
  const gestes = ecouteGestes(ecran, toile, { jouable, passe, tire: part => { tirage = rang < 0 ? 0 : part; } });
  toile.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calme && jouable()) main = (e.clientX / innerWidth - .5) * 20; });

  // Un simple clic : sur la perruque du centre, ouvre sa fiche ; sur une autre, la fait venir au centre
  toile.addEventListener('click', e => {
    if (gestes.vientDeGlisser() || !jouable()) return;
    const cote = (e.clientX / innerWidth - .5) * 2 * scene.aspect.value, haut = scene.aspect.value < .8;
    if (rang < 0) return va(Math.min(DERNIERE, Math.max(0, MILIEU + Math.round(cote / Math.min(scene.aspect.value * 2 / (haut ? 6.1 : 7.4), .56)))));
    const pas = Math.round(cote / (haut ? .6 : .7));
    if (pas) va(Math.min(DERNIERE, Math.max(0, rang + pas))); else if (scene.presente === rang) location.hash = `perruque-${MUSES[rang].image}`;
  });

  // Fleches gauche et droite du clavier. Haut, bas et Espace gardent leur role normal : descendre dans la page.
  addEventListener('keydown', e => {
    const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!s || $('dialog[open]') || e.target.matches('input') || !jouable() || scrollY > ecran.clientHeight * .6) return;
    e.preventDefault(); passe(s);
  });
  $('.entete-nom').addEventListener('click', () => va(-1));       // le nom ramene en haut, sur la vue large

  new ResizeObserver(() => scene.taille()).observe(ecran);
  // On arrete de dessiner quand la vitrine n'est plus a l'ecran
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; $('.entete').classList.toggle('pose', !visible || e.boundingClientRect.bottom < innerHeight * .5); if (visible) reveille(); }, { threshold: [0, .25, .5, .75] }).observe(vitrine);
  reveille(); fiche.installe(scene, toile, reveille);

  // "Revoir le lever de rideau", en bas de page
  $('.rejouer').onclick = e => {
    e.preventDefault(); history.replaceState(null, '', '#haut'); scrollTo({ top: 0, behavior: 'instant' });
    va(-1); approche = 0; ouverture = 0; debut = null; corps.classList.remove('ouvert');
    setTimeout(() => { debut = performance.now(); corps.classList.add('ouvert'); }, calme ? 300 : 1500);
  };

  // La mise en scene du debut
  const ouvre = () => { if (debut !== null) return; debut = performance.now(); corps.classList.add('ouvert'); setTimeout(() => corps.classList.remove('attente'), calme ? 0 : 700); };
  await Promise.race([document.fonts.ready, pause(1500)]);
  corps.classList.add('pret');
  if (scrollY > 50 || location.hash.length > 1) { debut = performance.now() - 3000; corps.classList.add('ouvert'); corps.classList.remove('attente'); return; }   // page rechargee plus bas ou lien direct : pas d'attente
  for (const geste of ['pointerdown', 'wheel', 'keydown', 'touchmove']) addEventListener(geste, ouvre, { once: true, passive: true });
  await pause(calme ? 900 : 2300); ouvre();
}
demarre();

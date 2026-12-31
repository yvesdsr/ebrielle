// La commande de demonstration : trois etapes et une confirmation.
// Rien ne part sur Internet, et les reponses sont effacees quand on ferme la fenetre.
import { $, $$, cree } from './outils.js';
import { COMMUNES, LIVRAISONS, libelle, francs } from './contenu.js';
import * as panier from './panier.js';

const fenetre = $('.commande'), form = $('.etapes'), zone = $('.etape');
let etape = 0, reponses = {};

const champ = (nom, titre, controle) => {
  controle.name = controle.id = nom; controle.value = reponses[nom] || ''; controle.setAttribute('aria-describedby', nom + '-erreur');
  return cree('div', { className: 'champ' }, cree('label', { htmlFor: nom, textContent: titre }), controle, cree('p', { className: 'erreur', id: nom + '-erreur' }));
};
const choix = (nom, titre, options) => cree('fieldset', {}, cree('legend', { textContent: titre }), ...options.map(([v, t, p]) =>
  cree('label', { className: 'choix-ligne' }, cree('input', { type: 'radio', name: nom, value: v, checked: reponses[nom] === v }), cree('span', { textContent: t }), cree('b', { textContent: p == null ? '' : p ? francs(p) : 'Gratuit' }))));

const TITRES = ['Où te joindre ?', 'Comment la recevoir ?', 'Tout est bon ?', 'C’est fait !'];
const PAGES = [
  () => [champ('nom', 'Prénom et nom', cree('input', { autocomplete: 'name' })), champ('telephone', 'Téléphone, 10 chiffres', cree('input', { type: 'tel', inputMode: 'tel', autocomplete: 'tel', placeholder: '07 00 00 00 00' }))],
  () => {
    const adresse = cree('div', { className: 'etape' },
      champ('commune', 'Commune', cree('select', {}, cree('option', { value: '', textContent: 'Choisir' }), ...COMMUNES.map(c => cree('option', { value: c, textContent: c })))),
      champ('repere', 'Un repère pour le livreur', cree('textarea', { rows: 2, placeholder: 'Exemple : portail bleu, face à la pharmacie' })));
    adresse.hidden = reponses.livraison === 'atelier';
    const l = choix('livraison', 'Livraison', LIVRAISONS);
    l.onchange = e => { reponses.livraison = e.target.value; adresse.hidden = e.target.value === 'atelier'; recap(); };
    return [l, adresse, choix('paiement', 'Paiement (simulé)', [['reception', 'À la réception'], ['mobile', 'Mobile money']])];
  },
  () => [cree('dl', {}, ...[['Nom', reponses.nom], ['Téléphone', reponses.telephone], ['Réception', libelle(LIVRAISONS, reponses.livraison)],
    ...(reponses.livraison === 'abidjan' ? [['Adresse', `${reponses.commune}, ${reponses.repere}`]] : []), ['Paiement', reponses.paiement === 'mobile' ? 'Mobile money (simulé)' : 'À la réception (simulé)']]
    .flatMap(([t, d]) => [cree('dt', { textContent: t }), cree('dd', { textContent: d })]))],
  () => [cree('img', { src: 'img/ecrin.webp', width: 1200, height: 890, alt: 'Coffret Ébrielle' }), cree('p', { textContent: `Merci ${reponses.nom.split(' ')[0]}. Dans une vraie boutique, ta commande partirait maintenant. Ici, rien n’a été envoyé ni payé.` })],
];

// Ce qui est obligatoire a chaque etape, et le message si ca manque
function erreurs() {
  if (etape === 0) return {
    nom: reponses.nom?.trim().length > 1 ? '' : 'Écris ton prénom et ton nom.',
    telephone: /^(\+?225)?\d{10}$/.test((reponses.telephone || '').replace(/[\s.-]/g, '')) ? '' : 'Il faut 10 chiffres, par exemple 07 00 00 00 00.' };
  if (etape === 1 && reponses.livraison === 'abidjan') return {
    commune: reponses.commune ? '' : 'Choisis ta commune.', repere: reponses.repere?.trim() ? '' : 'Donne un repère, même simple.' };
  return {};
}

const frais = () => LIVRAISONS.find(l => l[0] === reponses.livraison)?.[2] ?? 0;
function recap() {
  const ligne = (a, b) => cree('li', {}, cree('span', { textContent: a }), cree('span', { textContent: b }));
  $('.recap ul').replaceChildren(...panier.lignes.map(l => ligne(`${l.qte} × ${panier.decrit(l).nom}`, francs(panier.prix(l)))), ligne(libelle(LIVRAISONS, reponses.livraison), frais() ? francs(frais()) : 'Gratuit'));
  $('.recap output').textContent = francs(panier.sousTotal() + frais());
}

function montre(n) {
  etape = n; zone.replaceChildren(...PAGES[n]());
  $('#commande-titre').textContent = TITRES[n]; fenetre.classList.toggle('finie', n === 3);
  $$('.fil li').forEach((li, i) => { li.className = i === n ? 'ici' : ''; i === n ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); });
  $('.etape-retour').textContent = n ? 'Revenir' : 'Quitter';
  $('[type=submit]', form).textContent = ['Continuer', 'Continuer', 'Terminer la démonstration', 'Revenir à la boutique'][n];
  recap(); fenetre.scrollTo(0, 0); $('#commande-titre').focus({ preventScroll: true });
}

export function ouvreCommande() { reponses = { livraison: 'abidjan', paiement: 'reception' }; montre(0); fenetre.showModal(); $('#commande-titre').focus(); }

form.addEventListener('submit', e => {
  e.preventDefault();
  if (etape === 3) { fenetre.close(); location.hash = 'collection'; return; }
  for (const [k, v] of new FormData(form)) reponses[k] = v;
  const e2 = erreurs(); let premier = null;
  for (const [k, message] of Object.entries(e2)) {
    const c = form.elements[k]; $(`#${k}-erreur`).textContent = message; c.setAttribute('aria-invalid', !!message); if (message) premier ||= c;
  }
  if (premier) return premier.focus();
  if (etape === 2) { montre(3); panier.vide(); } else montre(etape + 1);
});
$('.etape-retour').onclick = () => etape ? montre(etape - 1) : fenetre.close();
$('.fermer', fenetre).onclick = () => fenetre.close();
fenetre.addEventListener('close', () => { reponses = {}; zone.replaceChildren(); });

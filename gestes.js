// Les gestes de la vitrine. Une seule regle : chaque geste a UNE direction, choisie des son debut.
//   gauche / droite : changer de perruque       haut / bas : le navigateur fait defiler la page, on n'y touche pas

/** ecran : la zone ecoutee ; toile : la scene ; passe(1 ou -1) : perruque suivante ou precedente ;
 *  tire(part) : deplacement pendant le geste, en nombre de perruques ; jouable() : faux si une fiche est ouverte */
export function ecouteGestes(ecran, toile, { jouable, passe, tire }) {

  // --- 1. Pave tactile a deux doigts (et molette avec Maj) ---
  // Le navigateur envoie une suite de petits deplacements, qui continue apres le geste : c'est l'inertie.
  let axe = null, x = 0, y = 0, parcouru = 0, dernier = 0, passage = 0, creux = Infinity;
  ecran.addEventListener('wheel', e => {
    if (e.ctrlKey || !jouable()) return;                          // Ctrl + molette, ou pincer : c'est un zoom
    const unite = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1, dx = e.deltaX * unite, dy = e.deltaY * unite, t = e.timeStamp;
    if (t - dernier > 160) { axe = null; x = y = parcouru = passage = 0; creux = Infinity; }   // un silence : nouveau geste
    dernier = t;

    // La direction vient des derniers deplacements. Pour en changer en route, il faut un geste franc (2,5 fois plus fort) :
    // un geste un peu de travers garde donc sa direction.
    x = x * .8 + Math.abs(dx); y = y * .8 + Math.abs(dy);
    if (!axe) axe = x > y ? 'x' : 'y';
    else if (axe === 'x' && y > x * 2.5 && y > 12) axe = 'y';
    else if (axe === 'y' && x > y * 2.5 && x > 12) { axe = 'x'; parcouru = 0; }
    if (axe === 'y') return;                                      // vertical : la page descend normalement

    if (e.cancelable) e.preventDefault();                         // horizontal : ni defilement, ni retour a la page precedente
    // Un geste = une perruque. L'inertie faiblit toujours ; si la force remonte nettement, c'est un nouveau geste.
    const force = Math.abs(dx);
    if (t - passage < 380) { creux = Math.min(creux, force); parcouru = 0; return; }
    if (passage && creux < Infinity) {
      creux = Math.min(creux, force);
      if (force < creux * 1.6 + 6) return;
      creux = Infinity; parcouru = 0;
    }
    parcouru += dx;
    if (Math.abs(parcouru) > 24) { passe(Math.sign(parcouru)); parcouru = 0; passage = t; creux = force; }
  }, { passive: false });

  // --- 2. Doigt ou souris : on attrape la rangee et on la fait glisser ---
  // "touch-action: pan-y" (style.css) laisse le vertical au navigateur : il nous envoie alors "pointercancel".
  let doigt = null, x0 = 0, t0 = 0, ecart = 0, glisse = false;
  toile.addEventListener('pointerdown', e => {
    if (!jouable() || !e.isPrimary || e.button) return;
    doigt = e.pointerId; x0 = e.clientX; t0 = e.timeStamp; ecart = 0; glisse = false; toile.setPointerCapture(doigt);
  });
  toile.addEventListener('pointermove', e => {
    if (e.pointerId !== doigt) return;
    ecart = e.clientX - x0;
    if (Math.abs(ecart) > 6) glisse = true;
    if (glisse) tire(Math.max(-.6, Math.min(.6, -ecart / Math.min(innerWidth * .6, 520))));
  });
  toile.addEventListener('pointerup', e => {
    if (e.pointerId !== doigt) return;
    doigt = null; tire(0);
    const vite = Math.abs(ecart) / Math.max(1, e.timeStamp - t0) > .4;               // un petit geste rapide suffit
    if (Math.abs(ecart) > (vite ? 18 : 60)) passe(ecart < 0 ? 1 : -1);
  });
  toile.addEventListener('pointercancel', e => { if (e.pointerId === doigt) { doigt = null; tire(0); } });

  return { vientDeGlisser: () => glisse };  // pour ne pas prendre la fin d'un glissement pour un clic
}

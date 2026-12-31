// La scene : un fond (velours + eau), sept perruques avec leur reflet, et le rideau de devant.
// Chaque perruque est calculee en 3D sous 30 angles : 11 vues de face, tous les 8 degres (de -40 a +40),
// puis 19 vues du reste du tour, tous les 14 degres, chargees seulement quand on ouvre la fiche.
// Pour la faire tourner, on passe d'un angle a l'autre avec un fondu.
import * as THREE from 'three';

const NB_FACE = 11, NB_ANGLES = 30, PAS = 8, PAS_DOS = 14, ANGLE_MAX = 40;
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const doux = t => t * t * (3 - 2 * t);
const melange = (a, b, t) => a + (b - a) * t;

// Un meme petit programme de carte graphique pour poser un rectangle a l'ecran
const SOMMETS = `varying vec2 vUv; varying vec2 vPos;
void main(){ vUv = uv; vec4 p = modelMatrix * vec4(position, 1.); vPos = p.xy; gl_Position = projectionMatrix * viewMatrix * p; }`;

// Le velours est une image en noir et blanc : on la colore du bordeaux sombre au cuivre
const VELOURS = `uniform sampler2D velours;
vec3 teinte(float g){
  g = pow(clamp(g * 1.55, 0., 1.), 1.25);
  return mix(mix(vec3(.055,.008,.018), vec3(.36,.055,.07), smoothstep(0.,.55,g)), vec3(.80,.36,.20), smoothstep(.5,1.,g));
}`;

const FOND = `${VELOURS}
varying vec2 vPos; uniform float eau, aspect, temps, lumiere, halo, cx;
void main(){
  vec2 p = vPos; float prof = max(0., eau - p.y);            // profondeur sous la ligne d'eau
  bool dessous = p.y < eau;
  if (dessous) {                                              // dans l'eau : on lit le velours a l'envers, trouble
    p.y = 2. * eau - p.y;
    float vague = sin(prof * 46. - temps * 1.4 + sin(p.x * 3. + temps * .4) * .9);
    p.x += vague * (.006 + prof * .05); p.y += vague * .012;
  }
  vec3 c = teinte(texture2D(velours, vec2(p.x / 3.6 + .5, p.y * .42 + .5)).r);
  float spot = exp(-pow((p.x - cx) / halo, 2.) * 1.5) * smoothstep(-1.3, .9, p.y);
  c *= .13 + lumiere * spot * 1.05;
  if (dessous) {
    c *= .62 * exp(-prof * 1.1);
    float eclat = pow(max(0., sin(prof * 80. / (1. + prof * 2.) - temps * 1.3 + sin(p.x * 4. + temps * .5) * 1.1)), 22.) * (.5 + .5 * sin(p.x * 13. + prof * 40. + temps * .6));
    c += vec3(.95,.55,.28) * eclat * .13 * lumiere * exp(-pow((p.x - cx) / halo, 2.) * 1.2);
  }
  c += vec3(.55,.24,.13) * lumiere * .22 * exp(-abs(vPos.y - eau) * 42.) * exp(-pow((p.x - cx) / halo, 2.));
  gl_FragColor = vec4(c, 1.);
}`;

const MUSE = `varying vec2 vUv; varying vec2 vPos;
uniform sampler2D a, b; uniform float t, clarte, reflet, temps, pied, pas, vis;
void main(){
  vec2 uv = vUv; float force = 1.;
  if (reflet > .5) {                                          // le reflet ondule et s'efface en profondeur
    float prof = pied - vPos.y; if (prof < 0.) discard;
    float vague = sin(prof * 46. - temps * 1.4 + sin(vPos.x * 3. + temps * .4) * .9);
    uv.x += vague * (.006 + prof * .045); uv.y += vague * .006;
    force = .62 * exp(-prof * 2.4);
  }
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) discard;
  // Entre deux angles, on fait glisser chaque image comme la surface d'un cylindre qui tourne :
  // les deux se superposent, et le fondu reste net.
  float rayon = .19, ecart = uv.x - .5;
  float glisse = sqrt(max(0., rayon * rayon - ecart * ecart)) * pas * smoothstep(.385, .42, uv.y);
  vec4 c = mix(texture2D(a, uv - vec2(glisse * t, 0.)), texture2D(b, uv + vec2(glisse * (1. - t), 0.)), t);
  vec3 ombre = c.rgb * mix(vec3(.55,.30,.34), vec3(1.), clarte);   // dans l'ombre, tout vire au bordeaux
  gl_FragColor = vec4(ombre * clarte, c.a) * force * vis;
}`;

const RIDEAU = `${VELOURS}
varying vec2 vPos; uniform float aspect, ouverture, temps;
void main(){
  float haut = vPos.y * .5 + .5, x = abs(vPos.x), cote = sign(vPos.x);
  float retard = sin(ouverture * 3.1416) * .30 * pow(1. - haut, 1.6);      // le bas du tissu traine derriere le haut
  float bord = max(0., (ouverture * (1. + .0) - retard)) * aspect * .955;
  bord += sin(haut * 7. + temps * 1.2) * .018 * ouverture;
  float d = x - bord;
  if (d < 0.) { gl_FragColor = vec4(0., 0., 0., .55 * exp(d * 14.) * step(.002, ouverture)); return; }   // ombre portee
  float u = d / max(.001, aspect * 1.02 - bord);                            // le tissu se tasse sur les cotes
  u += sin(haut * 4. + temps * 1.5 + u * 9.) * .012 * sin(ouverture * 3.1416);
  float g = texture2D(velours, vec2(.5 + cote * u * min(.5, aspect * .30), haut * .9 + .05)).r;
  vec3 c = teinte(g) * mix(.95, .5, ouverture) * (.45 + .75 * haut) * (1. - .35 * u);
  c *= mix(1., smoothstep(0., .05, d), .55 * step(.002, ouverture) + .45);
  gl_FragColor = vec4(c, 1.);
}`;

export class Scene {
  constructor(toile, muses, calme) {
    this.calme = calme;
    this.rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: false, powerPreference: 'high-performance' });
    this.rendu.outputColorSpace = THREE.LinearSRGBColorSpace;   // les images sont deja pretes a afficher
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
    this.monde = new THREE.Scene();
    this.plan = new THREE.PlaneGeometry(1, 1);
    this.temps = { value: 0 }; this.aspect = { value: 1 };
    this.muses = muses.map((m, i) => this.creerMuse(m, i));
    this.angleMain = 0;                                         // rotation du defile, donnee au doigt ou a la souris
    this.angleFiche = 0;                                        // rotation de la fiche, sur tout le tour
    this.finesse = Math.min(devicePixelRatio, 2); this.lent = 0; this.vues = 0;
  }

  matiere(fragment, uniforms, options = {}) {
    return new THREE.ShaderMaterial({ vertexShader: SOMMETS, fragmentShader: fragment, uniforms, depthTest: false, depthWrite: false, transparent: true, ...options });
  }
  ajoute(matiere, ordre) {
    const o = new THREE.Mesh(this.plan, matiere); o.renderOrder = ordre; o.frustumCulled = false; this.monde.add(o); return o;
  }

  creerMuse(m, i) {
    // blending "premultiplie" : garde des bords propres sur les cheveux fins
    const melangeImage = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
    const commun = { a: { value: null }, b: { value: null }, t: { value: 0 }, clarte: { value: 0 }, vis: { value: 1 }, pas: { value: .14 }, temps: this.temps, pied: { value: 0 } };
    return {
      ...m, i, angles: [], u: commun,
      corps: this.ajoute(this.matiere(MUSE, { ...commun, reflet: { value: 0 } }, melangeImage), 0),
      reflet: this.ajoute(this.matiere(MUSE, { ...commun, reflet: { value: 1 } }, melangeImage), 0),
    };
  }

  async bitmap(url) { const r = await fetch(url); if (!r.ok) throw new Error(url); return createImageBitmap(await r.blob()); }

  /** decoupe un morceau d'image et le prepare pour la carte graphique */
  async texture(source, x = 0, y = 0, l = source.width, h = source.height) {
    const t = new THREE.Texture(await createImageBitmap(source, x, y, l, h, { imageOrientation: 'flipY', premultiplyAlpha: 'premultiply' }));
    t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t;
  }

  /** charge une planche (une grande image qui contient plusieurs angles) et range chaque angle a sa place */
  async planche(m, sorte, colonnes, premier, nombre, voulu = () => true) {
    const p = await this.bitmap(`${this.dossier}/${m.image}-${sorte}.webp`), l = p.width / colonnes, h = l * 1.6;
    for (let i = 0; i < nombre && voulu(); i++) m.angles[premier + i] ||= await this.texture(p, i % colonnes * l, Math.floor(i / colonnes) * h, l, h);
    p.close();
  }

  async charger() {
    this.dossier = `img/muses/${Math.min(innerWidth, innerHeight) < 700 ? 'p' : 'g'}`;     // images plus legeres sur telephone
    const velours = await this.texture(await this.bitmap('img/rideau.jpg')); velours.wrapS = velours.wrapT = THREE.MirroredRepeatWrapping;
    this.fond = this.ajoute(this.matiere(FOND, { velours: { value: velours }, eau: { value: 0 }, aspect: this.aspect, temps: this.temps, lumiere: { value: 0 }, halo: { value: 1 }, cx: { value: 0 } }), -100);
    this.rideau = this.ajoute(this.matiere(RIDEAU, { velours: { value: velours }, aspect: this.aspect, ouverture: { value: 0 }, temps: this.temps }), 100);
    // d'abord toutes les vues de face : la scene peut s'ouvrir
    await Promise.all(this.muses.map(async m => { m.angles[5] = await this.texture(await this.bitmap(`${this.dossier}/${m.image}.webp`)); }));
    this.taille();
    // puis les autres angles, une perruque apres l'autre, sans bloquer l'ouverture
    (async () => { for (const m of this.muses) await this.planche(m, 'face', NB_FACE, 0, NB_FACE).catch(() => {}); })();
  }

  /** charge les 19 vues du dos d'une perruque, et libere celles des autres */
  async chargerTour(i) {
    this.tour = i;
    const libere = m => { for (let k = NB_FACE; k < NB_ANGLES; k++) { m.angles[k]?.dispose(); m.angles[k] = undefined; } };
    this.muses.forEach(m => { if (m.i !== i) libere(m); });
    try { await this.planche(this.muses[i], 'dos', 5, NB_FACE, NB_ANGLES - NB_FACE, () => this.tour === i); } catch { return false; }
    if (this.tour !== i) libere(this.muses[i]);
    return this.tour === i;
  }

  // Si l'appareil peine, on dessine un peu moins fin : mieux vaut fluide que net
  surveille(dt) {
    if (dt > .028) this.lent++; if (++this.vues < 45) return;
    if (this.lent > 22 && this.finesse > 1) { this.finesse = Math.max(1, this.finesse - .5); this.taille(); }
    this.vues = this.lent = 0;
  }

  taille() {
    const e = this.rendu.domElement.parentElement, l = e.clientWidth, h = e.clientHeight;
    this.rendu.setPixelRatio(this.finesse); this.rendu.setSize(l, h, false);
    const A = this.aspect.value = l / h;
    this.camera.left = -A; this.camera.right = A; this.camera.updateProjectionMatrix();
    for (const p of [this.fond, this.rideau]) p?.scale.set(2 * A, 2, 1);
  }

  /** centre : perruque au milieu (0 a 6) ; pres : 0 = vue large, 1 = defile ; ouverture : 0 a 1 ;
   *  fiche : 0 = defile, 1 = fiche produit ; dt en secondes */
  dessine({ centre, pres, ouverture, fiche = 0, dt }) {
    if (!this.calme) this.temps.value += dt;
    this.surveille(dt); fiche = doux(fiche);
    const A = this.aspect.value, haut = A < .8;                 // "haut" = ecran de telephone
    const eau = melange(melange(haut ? -.30 : -.38, haut ? -.40 : -.56, pres), haut ? .20 : -.62, fiche);
    const decale = haut ? 0 : -A * .44 * fiche;                 // sur ordinateur, la fiche pousse la perruque a gauche
    const lumiere = borne((ouverture - .15) / .6, 0, 1);

    this.fond.material.uniforms.eau.value = eau + .09;
    this.fond.material.uniforms.lumiere.value = lumiere;
    this.fond.material.uniforms.halo.value = melange(A * 1.15, haut ? .55 : .75, pres);
    this.fond.material.uniforms.cx.value = decale;
    this.rideau.material.uniforms.ouverture.value = ouverture;
    this.rideau.visible = ouverture < 1 || !haut;

    // hauteur des perruques, calculee pour que les sept tiennent dans la vue large
    const hLarge = Math.min(1.12, A * (haut ? 1.5 : .78)), hPres = melange(haut ? Math.min(1.26, A * 2.6) : 1.52, haut ? .74 : Math.min(1.62, A * 1.15), fiche);
    const ecartLarge = Math.min(A * 2 / (haut ? 6.1 : 7.4), .56), ecartPres = haut ? .66 * Math.min(1, A * 1.7) : .70;

    for (const m of this.muses) {
      const o = m.i - centre, loin = Math.abs(o), oL = m.i - 3;
      const x = melange(oL * ecartLarge, o * ecartPres * (1 + fiche), pres) + decale;
      const h = melange(hLarge * (1 - .055 * Math.abs(oL)), hPres * Math.max(.5, 1 - .15 * loin), pres);
      const pied = eau + melange(.018 * Math.abs(oL), .035 * Math.min(loin, 3), pres);
      const l = h * .625;
      m.u.pied.value = pied;
      m.corps.position.set(x, pied + h / 2 - h * .022, 0); m.corps.scale.set(l, h, 1);
      // reflet ecrase a 55 % : on voit la chevelure dans l'eau, pas seulement le pied
      m.reflet.position.set(x, pied - h * .275 + h * .012, 0); m.reflet.scale.set(l, -h * .55, 1);
      m.corps.material.side = m.reflet.material.side = THREE.DoubleSide;
      // les plus eloignees passent derriere
      const ordre = 50 - Math.round(melange(Math.abs(oL), loin, pres) * 10);
      m.corps.renderOrder = ordre; m.reflet.renderOrder = ordre - 1;
      m.corps.visible = m.reflet.visible = Math.abs(x) < A + l;
      // les projecteurs s'allument l'un apres l'autre a l'ouverture, puis suivent la perruque du centre
      const allume = borne(lumiere * 2.2 - Math.abs(oL) * .3, 0, 1);
      m.u.clarte.value = melange(.95 * allume, melange(.33, 1.1, Math.exp(-o * o * 2.2)), pres);
      // chaque visage se tourne vers le centre ; le doigt fait tourner celle du milieu
      m.u.vis.value = 1 - fiche * borne(loin * 1.5, 0, 1);
      const angle = melange(-oL * 8, -o * 24, pres) + this.angleMain * melange(.35, Math.exp(-o * o * 3), pres);
      this.poseAngle(m, borne(angle, -ANGLE_MAX, ANGLE_MAX) * (1 - fiche) + this.angleFiche * fiche);
    }
    this.rendu.render(this.monde, this.camera);
  }

  poseAngle(m, angle) {
    angle = ((angle + 180) % 360 + 360) % 360 - 180;             // ramene entre -180 et 180
    let k, suivant, reste, pas;
    if (Math.abs(angle) <= ANGLE_MAX) {                          // vues de face, tous les 8 degres
      const f = (angle + ANGLE_MAX) / PAS; k = Math.min(NB_FACE - 2, Math.floor(f)); suivant = k + 1; reste = f - k; pas = PAS;
    } else {                                                     // le reste du tour, tous les 14 degres
      const f = ((angle - ANGLE_MAX + 360) % 360) / PAS_DOS; k = NB_FACE - 1 + Math.min(19, Math.floor(f)); suivant = (k + 1) % NB_ANGLES; reste = f - (k - NB_FACE + 1); pas = PAS_DOS;
    }
    // si une image n'est pas encore arrivee, on prend la plus proche deja chargee
    const proche = k => { for (let d = 0; d < NB_ANGLES; d++) { const r = m.angles[(k + d) % NB_ANGLES] || m.angles[(k - d + NB_ANGLES) % NB_ANGLES]; if (r) return r; } };
    const complet = m.angles[k] && m.angles[suivant];
    m.u.a.value = proche(k); m.u.b.value = proche(suivant); m.u.t.value = reste; m.u.pas.value = complet ? pas * Math.PI / 180 : 0;
  }
}

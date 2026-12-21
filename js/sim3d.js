// Simulador 3D EP Stone: ambientes montados com primitivas do three.js e a pedra aplicada como textura PBR.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/three/addons/OrbitControls.js';
import { RoomEnvironment } from '../vendor/three/addons/RoomEnvironment.js';

const palco = document.getElementById('palco');
const canvas = document.getElementById('cena');
const carregando = document.getElementById('carregando');
const barra = document.getElementById('barra');
const sim = window.EPsim;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
} catch (e) {
  document.getElementById('carregando-txt').textContent = 'Seu navegador não suporta 3D. Veja as pedras no catálogo abaixo.';
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#d9d3c9');
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.9;

const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 60);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.53;
controls.minDistance = 0.8;
controls.maxDistance = 8;

// Luz: sol entrando pela janela + preenchimento suave
const sol = new THREE.DirectionalLight('#fff4e6', 2.4);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.02;
Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 });
scene.add(sol, sol.target);
scene.add(new THREE.HemisphereLight('#fffaf2', '#8a7f70', 0.35));

// ---------- materiais ----------
const loader = new THREE.TextureLoader();
const aniso = renderer.capabilities.getMaxAnisotropy();
const texCache = new Map();
function carregaTex(id) {
  if (!texCache.has(id)) {
    texCache.set(id, new Promise((ok, erro) => loader.load(`img/pedras/${id}.jpg`, t => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
      t.anisotropy = aniso;
      ok(t);
    }, undefined, erro)));
  }
  return texCache.get(id);
}
const metro = s => parseFloat(String(s).split('×')[0].replace(',', '.')) || 3.2;
const ACAB = {
  Polido: { roughness: 0.07, clearcoat: 0.7, bump: 0 },
  Acetinado: { roughness: 0.38, clearcoat: 0, bump: 0 },
  Levigado: { roughness: 0.45, clearcoat: 0, bump: 0 },
  Escovado: { roughness: 0.62, clearcoat: 0, bump: 0.6 },
  Texturizado: { roughness: 0.72, clearcoat: 0, bump: 0.9 },
  Flameado: { roughness: 0.85, clearcoat: 0, bump: 1.4 }
};
const pedraMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.1, clearcoatRoughness: 0.06 });

const cor = (c, r = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = aniso;
  return t;
}
// madeira clara (assoalho / marcenaria) desenhada em canvas
function madeira(base, rep, tabua = true) {
  return canvasTex(1024, 1024, (g, w, h) => {
    const rnd = mulberry(7);
    const n = tabua ? 8 : 1;
    for (let i = 0; i < n; i++) {
      const y0 = i * h / n, l = 0.9 + rnd() * 0.18;
      g.fillStyle = shade(base, l); g.fillRect(0, y0, w, h / n);
      for (let k = 0; k < 70; k++) {
        g.strokeStyle = `rgba(60,40,20,${0.03 + rnd() * 0.05})`; g.lineWidth = 1 + rnd() * 2;
        const yy = y0 + rnd() * h / n; g.beginPath(); g.moveTo(0, yy);
        g.bezierCurveTo(w * .3, yy + (rnd() - .5) * 8, w * .7, yy + (rnd() - .5) * 8, w, yy + (rnd() - .5) * 6); g.stroke();
      }
      if (tabua) { g.fillStyle = 'rgba(40,28,16,.35)'; g.fillRect(0, y0, w, 2); const x = rnd() * w; g.fillRect(x, y0, 2, h / n); }
    }
  }, rep);
}
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shade(hex, f) { const c = new THREE.Color(hex).multiplyScalar(f); return '#' + c.getHexString(); }

const M = {
  parede: cor('#EDE8E0', 0.92),
  paredeEsc: cor('#D9D2C7', 0.92),
  teto: cor('#F6F3EE', 0.95),
  piso: new THREE.MeshStandardMaterial({ map: madeira('#C4AE96', [3, 3]), roughness: 0.6 }),
  porcelanato: cor('#B9B3AA', 0.5),
  marcenaria: new THREE.MeshStandardMaterial({ map: madeira('#8E7864', [1, 1], false), roughness: 0.6 }),
  grafite: cor('#474D52', 0.55),
  greige: cor('#6E675E', 0.7),
  preto: cor('#1b1b1c', 0.35),
  vidroPreto: cor('#0e0e10', 0.08, { metalness: 0.2 }),
  inox: cor('#c9c9c9', 0.25, { metalness: 1 }),
  latao: cor('#C9A469', 0.25, { metalness: 1 }),
  espelho: new THREE.MeshStandardMaterial({ color: '#dfe6e8', roughness: 0.04, metalness: 0.95, emissive: '#cfd3d0', emissiveIntensity: 0.35 }),
  vidro: new THREE.MeshPhysicalMaterial({ color: '#e8f1f0', roughness: 0.05, transparent: true, opacity: 0.18, metalness: 0.1 }),
  tecido: cor('#CFC6B8', 0.95),
  tecidoEsc: cor('#8B8174', 0.95),
  ceramica: cor('#F3F0EA', 0.35),
  verde: cor('#5f7a4e', 0.8),
  luz: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff3dc', emissiveIntensity: 2.2 }),
  janela: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#f4f7ff', emissiveIntensity: 1.6 }),
  // superfícies sem pedra aplicada
  semBancada: cor('#ECEAE5', 0.4),
  semPainel: cor('#E6E0D6', 0.9),
  semPiso: cor('#BDB6AC', 0.5),
  semMesa: new THREE.MeshStandardMaterial({ map: madeira('#6d4f37', [1, 1], false), roughness: 0.5 })
};

// ---------- geometria ----------
// UV em metros, projetada pela normal de cada face: a chapa fica contínua entre peças vizinhas.
function uvMetros(mesh) {
  const g = mesh.geometry, p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  mesh.updateMatrixWorld(true);
  const v = new THREE.Vector3(), nn = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld);
    nn.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
    const ax = Math.abs(nn.x), ay = Math.abs(nn.y), az = Math.abs(nn.z);
    if (ay >= ax && ay >= az) uv.setXY(i, v.x + 10, v.z + 10);
    else if (az >= ax) uv.setXY(i, v.x + 10, v.y + 10);
    else uv.setXY(i, v.z + 10, v.y + 10);
  }
  uv.needsUpdate = true;
}
function caixa(grupo, mat, w, h, d, x, y, z, op = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (op.ry) m.rotation.y = op.ry;
  m.castShadow = op.sombra !== false; m.receiveShadow = true;
  grupo.add(m);
  return m;
}
function cil(grupo, mat, rt, rb, h, x, y, z, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; grupo.add(m); return m;
}
function planta(g, x, y, z, s = 1) {
  cil(g, M.ceramica, 0.09 * s, 0.07 * s, 0.18 * s, x, y + 0.09 * s, z);
  const rnd = mulberry(Math.round(x * 100 + z * 10));
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.07 * s * (0.7 + rnd() * 0.6), 12, 8), M.verde);
    f.position.set(x + (rnd() - .5) * .16 * s, y + (0.24 + rnd() * 0.2) * s, z + (rnd() - .5) * .16 * s);
    f.castShadow = true; g.add(f);
  }
}
function portas(g, x0, x1, y0, h, z, larg = 0.6, mat = M.marcenaria) {
  const n = Math.max(1, Math.round((x1 - x0) / larg)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) caixa(g, mat, w - 0.008, h, 0.02, x0 + w * (i + 0.5), y0 + h / 2, z);
}

// ---------- ambientes ----------
const AMBIENTES = {
  cozinha() {
    const g = new THREE.Group(), s = { bancada: [], ilha: [], painel: [] };
    caixa(g, M.piso, 8, 0.02, 7, 0, -0.01, 0.5, { sombra: false });
    caixa(g, M.parede, 8, 2.8, 0.1, 0, 1.4, -2.55, { sombra: false });
    const esq = caixa(g, M.parede, 0.1, 2.8, 7, -3.25, 1.4, 0.5, { sombra: false });
    caixa(g, M.janela, 0.02, 1.6, 2.2, -3.19, 1.45, 0.3, { sombra: false });
    [-0.8, 0.3, 1.4].forEach(z => caixa(g, M.preto, 0.04, 1.64, 0.04, -3.17, 1.45, z, { sombra: false }));
    [0.65, 2.25].forEach(y => caixa(g, M.preto, 0.04, 0.04, 2.24, -3.17, y, 0.3, { sombra: false }));
    // armários de base
    caixa(g, M.grafite, 4.2, 0.08, 0.55, -0.6, 0.04, -2.22);
    caixa(g, M.greige, 4.2, 0.82, 0.58, -0.6, 0.49, -2.21);
    portas(g, -2.7, 1.5, 0.1, 0.78, -1.91, 0.6, M.greige);
    s.bancada.push(caixa(g, pedraMat, 4.24, 0.04, 0.64, -0.6, 0.92, -2.18));
    s.painel.push(caixa(g, pedraMat, 4.24, 1.86, 0.02, -0.6, 1.87, -2.49));
    // torre quente
    caixa(g, M.marcenaria, 1.1, 2.8, 0.62, 2.1, 1.4, -2.2);
    caixa(g, M.vidroPreto, 0.6, 0.6, 0.01, 2.1, 1.3, -1.885);
    caixa(g, M.vidroPreto, 0.6, 0.4, 0.01, 2.1, 0.85, -1.885);
    caixa(g, M.inox, 0.5, 0.02, 0.02, 2.1, 1.58, -1.87);
    // cooktop, cuba, torneira
    caixa(g, M.vidroPreto, 0.62, 0.006, 0.5, -1.6, 0.943, -2.18);
    caixa(g, M.inox, 0.62, 0.004, 0.42, 0.4, 0.942, -2.18);
    cil(g, M.latao, 0.015, 0.018, 0.34, 0.4, 1.11, -2.42);
    const bico = cil(g, M.latao, 0.012, 0.012, 0.2, 0.4, 1.27, -2.33); bico.rotation.x = Math.PI / 2;
    // prateleira com objetos
    caixa(g, M.marcenaria, 1.3, 0.04, 0.24, -1.6, 1.62, -2.36);
    cil(g, M.ceramica, 0.06, 0.05, 0.22, -2.0, 1.75, -2.36); cil(g, M.grafite, 0.05, 0.05, 0.14, -1.85, 1.71, -2.36);
    planta(g, -1.25, 1.64, -2.36, 0.8);
    // ilha com cascata
    caixa(g, M.marcenaria, 2.4, 0.86, 0.62, 0, 0.47, -0.62);
    s.ilha.push(caixa(g, pedraMat, 2.64, 0.04, 1.02, 0, 0.92, -0.45));
    s.ilha.push(caixa(g, pedraMat, 0.04, 0.9, 1.02, -1.3, 0.45, -0.45));
    s.ilha.push(caixa(g, pedraMat, 0.04, 0.9, 1.02, 1.3, 0.45, -0.45));
    planta(g, 0.75, 0.94, -0.6, 1);
    cil(g, M.ceramica, 0.16, 0.12, 0.06, -0.5, 0.97, -0.55);
    // banquetas
    [-0.75, 0, 0.75].forEach(x => {
      cil(g, M.tecidoEsc, 0.19, 0.19, 0.06, x, 0.66, 0.3);
      cil(g, M.preto, 0.015, 0.015, 0.64, x, 0.32, 0.3, 8);
      cil(g, M.preto, 0.16, 0.16, 0.012, x, 0.006, 0.3);
    });
    // pendentes
    [-0.7, 0, 0.7].forEach(x => {
      cil(g, M.preto, 0.003, 0.003, 1.05, x, 2.27, -0.45, 6);
      cil(g, M.preto, 0.07, 0.13, 0.22, x, 1.64, -0.45);
      const l = cil(g, M.luz, 0.12, 0.12, 0.005, x, 1.528, -0.45); l.castShadow = false;
    });
    const pl = new THREE.PointLight('#ffd9a8', 1.6, 4, 2); pl.position.set(0, 1.4, -0.45); g.add(pl);
    return {
      g, s, sol: [-6, 5.5, 2.5], fundo: '#d9d3c9',
      cams: {
        inicio: [[3.1, 1.85, 3.0], [-0.4, 0.85, -1.1]],
        bancada: [[1.3, 1.6, 0.4], [-0.9, 0.95, -2.2]],
        ilha: [[2.4, 1.5, 1.6], [0, 0.7, -0.45]],
        painel: [[0.9, 1.75, 0.9], [-0.8, 1.45, -2.4]],
        tudo: [[3.1, 1.85, 3.0], [-0.4, 0.85, -1.1]]
      }
    };
  },
  banheiro() {
    const g = new THREE.Group(), s = { bancada: [], painel: [], piso: [] };
    s.piso.push(caixa(g, pedraMat, 3.6, 0.02, 3.6, 0, -0.01, 0.1, { sombra: false }));
    caixa(g, M.parede, 3.6, 2.7, 0.1, 0, 1.35, -1.65, { sombra: false });
    caixa(g, M.parede, 0.1, 2.7, 3.6, -1.85, 1.35, 0.1, { sombra: false });
    caixa(g, M.janela, 0.02, 0.5, 1.2, -1.79, 2.2, -0.2, { sombra: false });
    s.painel.push(caixa(g, pedraMat, 3.6, 2.7, 0.02, 0, 1.35, -1.59));
    // bancada esculpida flutuante
    s.bancada.push(caixa(g, pedraMat, 1.8, 0.16, 0.55, -0.7, 0.86, -1.3));
    caixa(g, M.marcenaria, 1.7, 0.3, 0.48, -0.7, 0.63, -1.33);
    caixa(g, M.preto, 0.5, 0.004, 0.32, -0.7, 0.942, -1.28);
    cil(g, M.latao, 0.012, 0.012, 0.18, -0.7, 1.12, -1.49).rotation.x = Math.PI / 2;
    // espelho com LED
    caixa(g, M.luz, 1.44, 0.94, 0.005, -0.7, 1.62, -1.575, { sombra: false });
    caixa(g, M.espelho, 1.4, 0.9, 0.02, -0.7, 1.62, -1.56);
    planta(g, -1.4, 0.94, -1.3, 0.9);
    cil(g, M.ceramica, 0.035, 0.035, 0.16, -0.2, 1.02, -1.38);
    // box de vidro e ducha
    caixa(g, M.vidro, 0.012, 2.0, 1.4, 0.75, 1.0, -0.9, { sombra: false });
    cil(g, M.latao, 0.11, 0.11, 0.01, 1.25, 2.2, -1.2);
    cil(g, M.latao, 0.01, 0.01, 0.4, 1.25, 2.4, -1.4).rotation.x = Math.PI / 2;
    // vaso
    caixa(g, M.ceramica, 0.38, 0.42, 0.55, 0.25, 0.21, -1.3);
    return {
      g, s, sol: [-5, 5, 1.5], fundo: '#d6d0c6',
      cams: {
        inicio: [[1.5, 1.55, 2.1], [-0.4, 1.0, -1.2]],
        bancada: [[0.4, 1.45, 0.4], [-0.75, 0.9, -1.3]],
        painel: [[0.3, 1.45, 2.3], [-0.1, 1.35, -1.5]],
        piso: [[1.4, 2.0, 1.6], [-0.2, 0.1, -0.6]],
        tudo: [[1.5, 1.55, 2.1], [-0.4, 1.0, -1.2]]
      }
    };
  },
  living() {
    const g = new THREE.Group(), s = { painel: [], mesa: [] };
    caixa(g, M.piso, 8, 0.02, 8, 0, -0.01, 1, { sombra: false });
    caixa(g, M.parede, 8, 2.8, 0.1, 0, 1.4, -2.55, { sombra: false });
    caixa(g, M.parede, 0.1, 2.8, 8, -3.3, 1.4, 1, { sombra: false });
    caixa(g, M.janela, 0.02, 2.2, 2.6, -3.24, 1.3, 0.4, { sombra: false });
    s.painel.push(caixa(g, pedraMat, 3.6, 2.8, 0.03, 0.3, 1.4, -2.485));
    // TV e rack
    caixa(g, M.vidroPreto, 1.6, 0.92, 0.04, 0.3, 1.42, -2.45);
    caixa(g, M.marcenaria, 2.8, 0.34, 0.42, 0.3, 0.42, -2.25);
    planta(g, -0.8, 0.59, -2.25, 1.1);
    cil(g, M.ceramica, 0.08, 0.06, 0.3, 1.4, 0.74, -2.25);
    // sofá
    caixa(g, M.tecido, 2.5, 0.42, 0.95, 0.3, 0.21, 1.25);
    caixa(g, M.tecido, 2.5, 0.48, 0.22, 0.3, 0.6, 1.62);
    caixa(g, M.tecido, 0.22, 0.6, 0.95, -1.06, 0.3, 1.25);
    caixa(g, M.tecido, 0.22, 0.6, 0.95, 1.66, 0.3, 1.25);
    caixa(g, M.tecidoEsc, 0.5, 0.4, 0.14, -0.4, 0.58, 1.45, { ry: 0.15 });
    // tapete e mesa de centro
    caixa(g, cor('#E5DED2', 1), 3.0, 0.01, 2.2, 0.3, 0.005, 0.2, { sombra: false });
    s.mesa.push(caixa(g, pedraMat, 1.3, 0.05, 0.75, 0.3, 0.38, 0.1));
    caixa(g, M.preto, 1.0, 0.33, 0.45, 0.3, 0.18, 0.1);
    cil(g, M.ceramica, 0.12, 0.09, 0.08, 0.5, 0.44, 0.05);
    // luminária de piso
    cil(g, M.preto, 0.012, 0.012, 1.5, -1.6, 0.75, 1.5, 8);
    cil(g, M.tecido, 0.18, 0.22, 0.28, -1.6, 1.58, 1.5);
    return {
      g, s, sol: [-6, 4.5, 3], fundo: '#d9d3c9',
      cams: {
        inicio: [[2.2, 1.7, 3.6], [0.1, 1.0, -1.3]],
        painel: [[0.5, 1.6, 2.6], [0.3, 1.4, -2.4]],
        mesa: [[1.6, 1.4, 1.6], [0.3, 0.35, 0.1]],
        tudo: [[2.2, 1.7, 3.6], [0.1, 1.0, -1.3]]
      }
    };
  }
};

const SEM = { bancada: M.semBancada, ilha: M.semBancada, painel: M.semPainel, piso: M.semPiso, mesa: M.semMesa };
let atual = null, ambId = null;
function montaAmbiente(id) {
  if (atual) { scene.remove(atual.g); atual.g.traverse(o => o.geometry?.dispose()); }
  atual = AMBIENTES[id]();
  ambId = id;
  Object.values(atual.s).flat().forEach(uvMetros);
  scene.add(atual.g);
  scene.background.set(atual.fundo);
  sol.position.set(...atual.sol); sol.target.position.set(0, 0.8, -1);
  renderer.shadowMap.needsUpdate = true;
}
function aplica(st) {
  Object.entries(atual.s).forEach(([sup, meshes]) => {
    const usa = st.sup === 'tudo' || st.sup === sup;
    meshes.forEach(m => { m.material = usa ? pedraMat : SEM[sup]; });
  });
}

// ---------- câmera animada ----------
let voo = null;
function voa(alvo, rapido) {
  const [pos, tgt] = alvo;
  if (rapido || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    camera.position.set(...pos); controls.target.set(...tgt); controls.update(); voo = null; return;
  }
  voo = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pos), t1: new THREE.Vector3(...tgt) };
}
controls.addEventListener('start', () => { voo = null; });

// ---------- estado vindo do painel ----------
let pedraAtual = null, pedido = 0;
async function atualiza(st, p, primeira) {
  const n = ++pedido;
  const trocouAmb = ambId !== st.amb;
  if (trocouAmb) montaAmbiente(st.amb);
  aplica(st);
  if (pedraAtual !== p.id) {
    const t = await carregaTex(p.id);
    if (n !== pedido) return;
    const w = metro(p.medida), img = t.image, h = w * img.height / img.width;
    t.repeat.set(1 / w, 1 / h);
    pedraMat.map = t;
    pedraAtual = p.id;
  }
  const a = ACAB[st.acab] || ACAB.Polido;
  pedraMat.roughness = a.roughness;
  pedraMat.clearcoat = a.clearcoat;
  pedraMat.bumpMap = a.bump ? pedraMat.map : null;
  pedraMat.bumpScale = a.bump;
  pedraMat.needsUpdate = true;
  if (trocouAmb || primeira) voa(atual.cams[st.sup === 'tudo' ? 'inicio' : st.sup] || atual.cams.inicio, primeira);
}
let ultimoSup = sim.st.sup;
addEventListener('ep:sim', e => {
  const st = e.detail;
  const mudouSup = st.sup !== ultimoSup; ultimoSup = st.sup;
  atualiza(st, st.p).then(() => { if (mudouSup && atual) voa(atual.cams[st.sup] || atual.cams.inicio); });
});

document.getElementById('btn-reset').addEventListener('click', () => voa(atual.cams.inicio));
document.getElementById('btn-tela').addEventListener('click', async () => {
  try { document.fullscreenElement ? await document.exitFullscreen() : await palco.requestFullscreen(); } catch (e) { /* tela cheia indisponível */ }
});

// ---------- laço de render (só roda quando o simulador está visível) ----------
function ajusta() {
  const w = palco.clientWidth, h = palco.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 1 ? 55 : 42;
  camera.updateProjectionMatrix();
}
const ro = new ResizeObserver(ajusta); ro.observe(palco);
let visivel = false;
const vis = new IntersectionObserver(es => { visivel = es[0].isIntersecting; if (visivel) renderer.setAnimationLoop(quadro); else renderer.setAnimationLoop(null); });
const relogio = new THREE.Clock();
function quadro() {
  const dt = Math.min(relogio.getDelta(), 0.05);
  if (voo) {
    voo.t = Math.min(1, voo.t + dt / 1.1);
    const k = 1 - Math.pow(1 - voo.t, 3);
    camera.position.lerpVectors(voo.p0, voo.p1, k);
    controls.target.lerpVectors(voo.t0, voo.t1, k);
    if (voo.t >= 1) voo = null;
  }
  controls.update();
  renderer.render(scene, camera);
}

// ---------- início ----------
(async () => {
  const st = sim.st;
  const p = window.EP.pedras.find(x => x.id === st.pedra);
  barra.style.width = '30%';
  ajusta();
  await atualiza(st, p, true);
  barra.style.width = '100%';
  renderer.render(scene, camera);
  carregando.classList.add('ok');
  vis.observe(palco);
  // pré-carrega as outras pedras da mesma linha em segundo plano
  window.EP.pedras.filter(x => x.linha === p.linha).forEach(x => carregaTex(x.id));
})();

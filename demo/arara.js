// Arara 3D: 24 camisas em cabides, desenhadas em canvas e penduradas com three.js.
// Passe o mouse para tirar uma camisa do cabide; clique (ou toque) para deixá-la na frente.
// Bandas e estampas inventadas para esta demonstração.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const POR_FILEIRA = 12;
const CAMISAS = [
  { id: '01', nome: 'Motor Fantasma', cor: '#141414', corNome: 'preta' },
  { id: '02', nome: 'Noite de Ferro', cor: '#141414', corNome: 'preta' },
  { id: '03', nome: 'Sol Partido', cor: '#141414', corNome: 'preta' },
  { id: '04', nome: 'Zero Grau', cor: '#38383a', corNome: 'chumbo' },
  { id: '05', nome: 'Serra Surda', cor: '#ece8de', corNome: 'off-white' },
  { id: '06', nome: 'Rádio Corvo', cor: '#141414', corNome: 'preta' },
  { id: '07', nome: 'Maré Alta', cor: '#141414', corNome: 'preta' },
  { id: '08', nome: 'Estrela Torta', cor: '#141414', corNome: 'preta' },
  { id: '09', nome: 'Curto-Circuito', cor: '#141414', corNome: 'preta' },
  { id: '10', nome: 'Eclipse Local', cor: '#ece8de', corNome: 'off-white' },
  { id: '11', nome: 'Quinta Marcha', cor: '#141414', corNome: 'preta' },
  { id: '12', nome: 'Poeira e Fuzz', cor: '#141414', corNome: 'preta' },
  { id: '13', nome: 'Trem das Onze e Meia', cor: '#38383a', corNome: 'chumbo' },
  { id: '14', nome: 'Garagem 13', cor: '#141414', corNome: 'preta' },
  { id: '15', nome: 'Asfalto Quente', cor: '#141414', corNome: 'preta' },
  { id: '16', nome: 'Banzeiro', cor: '#141414', corNome: 'preta' },
  { id: '17', nome: 'Lado C', cor: '#141414', corNome: 'preta' },
  { id: '18', nome: 'Volume Onze', cor: '#ece8de', corNome: 'off-white' },
  { id: '19', nome: 'Distorção', cor: '#141414', corNome: 'preta' },
  { id: '20', nome: 'Terceiro Sinal', cor: '#141414', corNome: 'preta' },
  { id: '21', nome: 'Fio Solto', cor: '#141414', corNome: 'preta' },
  { id: '22', nome: 'Sem Retorno', cor: '#38383a', corNome: 'chumbo' },
  { id: '23', nome: 'Chuva Elétrica', cor: '#141414', corNome: 'preta' },
  { id: '24', nome: 'Último Bis', cor: '#141414', corNome: 'preta' },
];
const estampa = (c) => 'estampas/' + c.id + '.png';

const canvas = document.getElementById('gl');
const area = document.getElementById('arara');
const previa = document.getElementById('previa');
const fichas = document.getElementById('fichas');
const dica = document.getElementById('dica');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const toque = matchMedia('(hover: none)').matches;
dica.textContent = toque ? 'Toque numa camisa' : 'Passe o mouse nas camisas e clique para escolher';

const suave = (t) => t * t * (3 - 2 * t);
const limita = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- nome da camisa e botões (funcionam por teclado e sem 3D) ----------
let ativa = -1, travada = false;
const botoes = CAMISAS.map((c, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = c.nome; b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => { if (ativa === i && travada) fecha(); else { escolhe(i); travada = true; } });
  fichas.append(b);
  return b;
});
function escolhe(i) {
  if (i === ativa) return;
  ativa = i;
  botoes.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  previa.textContent = i < 0 ? '' : CAMISAS[i].nome + ', camiseta ' + CAMISAS[i].corNome;
}
function fecha() { travada = false; escolhe(-1); }

// ---------- 3D ----------
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  canvas.remove();
  dica.textContent = 'Escolha uma camisa abaixo';
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const cena = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
cena.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

// luzes: chave quente pela frente, recorte vermelho por trás (luz de palco)
cena.add(new THREE.HemisphereLight(0xfff4e6, 0x1a0d0b, 0.6));
const chave = new THREE.DirectionalLight(0xfff0dc, 2.2); chave.position.set(-5, 6, 8); cena.add(chave);
const recorte = new THREE.DirectionalLight(0xff2a1a, 2.6); recorte.position.set(6, 3, -6); cena.add(recorte);
const enche = new THREE.PointLight(0xffd2a8, 8, 14, 2); enche.position.set(-2, 1.5, 4); cena.add(enche);

// ---------- arara (trilho + pés) ----------
// dois andares, como a parede da loja: 12 camisas em cima, 12 embaixo
const RAIL_Y = 1.62, RAIL_BAIXO = -0.86, Z0 = 1.9, PASSO = 0.92, N = POR_FILEIRA;
const CHAO = -3.4;
const fileira = (i) => (i < POR_FILEIRA ? 0 : 1);
const trilhoY = (i) => (fileira(i) ? RAIL_BAIXO : RAIL_Y);
const GIRO = -0.85; // camisas viradas para o lado da câmera, para cada estampa aparecer um pouco
const zFim = Z0 - (N - 1) * PASSO;
const bronze = new THREE.MeshStandardMaterial({ color: 0x5a3322, metalness: 0.85, roughness: 0.32 });
const cromo = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, metalness: 1, roughness: 0.18 });

const arara = new THREE.Group(); cena.add(arara);
const compTrilho = Z0 - zFim + 1.6;
const trilho = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, compTrilho, 20), bronze);
trilho.rotation.x = Math.PI / 2; trilho.position.set(0, RAIL_Y, (Z0 + zFim) / 2); arara.add(trilho);
const trilho2 = trilho.clone(); trilho2.position.y = RAIL_BAIXO; arara.add(trilho2);
// suportes do trilho de baixo, presos nos pés
[Z0 + 0.8, zFim - 0.8].forEach((z) => {
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 12), bronze);
  s.rotation.x = Math.PI / 2; s.position.set(0, RAIL_BAIXO, z + (z > 0 ? -0.4 : 0.4)); arara.add(s);
});
// pés com curva no topo, como na foto da loja
[Z0 + 0.8, zFim - 0.8].forEach((z) => {
  const curva = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, CHAO, z), new THREE.Vector3(0, RAIL_Y - 0.2, z), new THREE.Vector3(0, RAIL_Y + 0.12, z + (z > 0 ? 0.08 : -0.08)),
    new THREE.Vector3(0, RAIL_Y + 0.28, z + (z > 0 ? 0.24 : -0.24)), new THREE.Vector3(0, RAIL_Y + 0.18, z + (z > 0 ? 0.36 : -0.36)),
  ]);
  arara.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 48, 0.035, 12), bronze));
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 12), bronze);
  base.rotation.z = Math.PI / 2; base.position.set(0, CHAO, z); arara.add(base);
});

// ---------- cabide ----------
// Os braços seguem a linha do ombro da camisa, logo abaixo do tecido e um pouco atrás dele,
// então só o gancho e o pescoço aparecem acima da gola, como num cabide de verdade.
const GOLA = -0.17; // altura da gola em relação ao trilho
function cabide() {
  const g = new THREE.Group();
  const gancho = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 8, 28, Math.PI * 1.35), cromo);
  gancho.rotation.y = Math.PI / 2; gancho.rotation.z = -Math.PI * 0.15;
  g.add(gancho);
  const Z = -0.04;
  const ombro = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.075, 0), new THREE.Vector3(0, -0.14, Z), new THREE.Vector3(-0.12, -0.2, Z),
    new THREE.Vector3(-0.44, -0.3, Z), new THREE.Vector3(-0.64, -0.44, Z), new THREE.Vector3(-0.6, -0.47, Z),
    new THREE.Vector3(0, -0.47, Z),
    new THREE.Vector3(0.6, -0.47, Z), new THREE.Vector3(0.64, -0.44, Z), new THREE.Vector3(0.44, -0.3, Z),
    new THREE.Vector3(0.12, -0.2, Z), new THREE.Vector3(0, -0.14, Z),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(ombro, 140, 0.011, 8), cromo));
  return g;
}

// ---------- camisa: silhueta desenhada em canvas + malha com dobras ----------
const TW = 512, TH = 560;
const LARG = 1.86, ALT = LARG * TH / TW;
function silhueta(ctx) {
  ctx.beginPath();
  ctx.moveTo(196, 30);
  ctx.quadraticCurveTo(256, 92, 316, 30);           // gola
  ctx.lineTo(408, 58);                              // ombro dir.
  ctx.quadraticCurveTo(470, 92, 506, 178);          // manga dir.
  ctx.lineTo(446, 222);
  ctx.quadraticCurveTo(412, 196, 394, 182);         // cava dir.
  ctx.quadraticCurveTo(392, 360, 400, 548);         // lateral dir.
  ctx.quadraticCurveTo(256, 556, 112, 548);         // barra
  ctx.quadraticCurveTo(120, 360, 118, 182);         // lateral esq.
  ctx.quadraticCurveTo(100, 196, 66, 222);          // cava esq.
  ctx.lineTo(6, 178);
  ctx.quadraticCurveTo(42, 92, 104, 58);            // manga esq.
  ctx.closePath();
}
const mascara = (() => {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const x = c.getContext('2d'); silhueta(x); x.fillStyle = '#fff'; x.fill();
  return x.getImageData(0, 0, TW, TH).data;
})();
const solido = (u, v) => {
  const px = limita(Math.floor(u * TW), 0, TW - 1), py = limita(Math.floor((1 - v) * TH), 0, TH - 1);
  return mascara[(py * TW + px) * 4 + 3] > 128;
};

function texturaCamisa(cor, estampa) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const x = c.getContext('2d');
  silhueta(x); x.save(); x.clip();
  x.fillStyle = cor; x.fillRect(0, 0, TW, TH);
  // trama do tecido e sombra suave nas laterais
  const claro = new THREE.Color(cor).getHSL({}).l > 0.5;
  for (let i = 0; i < 2600; i++) {
    x.fillStyle = claro ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.025)';
    x.fillRect(Math.random() * TW, Math.random() * TH, 1.4, 1.4);
  }
  const lat = x.createLinearGradient(110, 0, 402, 0);
  lat.addColorStop(0, 'rgba(0,0,0,0.22)'); lat.addColorStop(0.2, 'rgba(0,0,0,0)'); lat.addColorStop(0.8, 'rgba(0,0,0,0)'); lat.addColorStop(1, 'rgba(0,0,0,0.22)');
  x.fillStyle = lat; x.fillRect(0, 0, TW, TH);
  // gola canelada
  x.lineWidth = 12; x.strokeStyle = claro ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.08)';
  x.beginPath(); x.moveTo(196, 30); x.quadraticCurveTo(256, 92, 316, 30); x.stroke();
  // barras das mangas e do corpo
  x.lineWidth = 3; x.strokeStyle = claro ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.06)';
  x.beginPath(); x.moveTo(114, 536); x.quadraticCurveTo(256, 544, 398, 536); x.stroke();
  if (estampa) {
    const maxW = 236, maxH = 210;
    const k = Math.min(maxW / estampa.width, maxH / estampa.height);
    const w = estampa.width * k, h = estampa.height * k;
    x.globalAlpha = 0.96;
    x.drawImage(estampa, 256 - w / 2, 128 + (maxH - h) * 0.25, w, h);
    x.globalAlpha = 1;
  }
  x.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// malha com dobras: peito arredondado, mangas para trás, ondas perto da barra
const geoCamisa = (() => {
  const g = new THREE.PlaneGeometry(LARG, ALT, 40, 44);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const nx = x / (LARG / 2), ny = (y + ALT / 2) / ALT; // ny: 0 barra, 1 gola
    let z = 0.11 * Math.max(0, 1 - (nx / 0.62) ** 2) * (0.55 + 0.45 * ny);
    if (Math.abs(nx) > 0.58) z -= (Math.abs(nx) - 0.58) * 0.32;
    z += 0.03 * Math.sin(nx * 9 + ny * 2.6) * (1 - ny) ** 1.5;
    z += 0.018 * Math.sin(nx * 23 - ny * 4) * (1 - ny) ** 2;
    p.setZ(i, z);
  }
  g.computeVertexNormals();
  return g;
})();

const camisas = [], zonas = [];
const carregador = new THREE.ImageLoader();
const pescoco = ALT / 2 - (30 / TH) * ALT;  // distância do centro da camisa até a gola

CAMISAS.forEach((c, i) => {
  const grupo = new THREE.Group();
  const z = Z0 - (i % POR_FILEIRA) * PASSO;
  const pendura = new THREE.Vector3(0, trilhoY(i) + GOLA, z);
  const cab = cabide(); cab.position.set(0, trilhoY(i), z); cab.rotation.y = GIRO; arara.add(cab);

  const matFrente = new THREE.MeshStandardMaterial({ map: texturaCamisa(c.cor, null), roughness: 0.94, metalness: 0, alphaTest: 0.5, side: THREE.FrontSide });
  const matCostas = new THREE.MeshStandardMaterial({ map: texturaCamisa(c.cor, null), roughness: 0.94, metalness: 0, alphaTest: 0.5, side: THREE.BackSide });
  const frente = new THREE.Mesh(geoCamisa, matFrente);
  const costas = new THREE.Mesh(geoCamisa, matCostas);
  frente.position.y = costas.position.y = -pescoco;
  frente.userData.i = i;
  grupo.add(frente, costas);
  grupo.position.copy(pendura);
  cena.add(grupo);
  const zona = new THREE.Mesh(geoCamisa, matFrente);
  zona.layers.set(1); zona.userData.i = i;
  zona.position.set(pendura.x, pendura.y - pescoco, pendura.z); zona.rotation.y = GIRO;
  cena.add(zona); zonas.push(zona);

  carregador.load(estampa(c), (img) => {
    matFrente.map.dispose(); matFrente.map = texturaCamisa(c.cor, img); matFrente.needsUpdate = true;
  });
  camisas.push({ grupo, frente, base: pendura, p: 0, fase: Math.random() * 6.28, qBase: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), GIRO) });
});

// ---------- enquadramento ----------
const alvo = new THREE.Vector3();
let estreito = false;
function enquadra() {
  const w = area.clientWidth, h = area.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  estreito = w < 1024;
  if (estreito) {
    camera.fov = 38;
    camera.position.set(-7.4, 1.4, 11.4);
    alvo.set(0.5, -0.95, -3.0);
    camera.clearViewOffset();
  } else {
    camera.fov = 31;
    camera.position.set(-9.2, 1.8, 13.4);
    alvo.set(0.2, -0.85, -3.4);
    camera.setViewOffset(w, h, -0.1 * w, 0, w, h); // arara à direita, longe do texto
  }
  camera.lookAt(alvo);
  camera.updateProjectionMatrix();
}
enquadra();
new ResizeObserver(enquadra).observe(area);

// posição "fora do cabide": um ponto de vitrine na frente do meio da arara, virado para a câmera
const fora = new THREE.Vector3(), olhar = new THREE.Object3D(), qFora = new THREE.Quaternion();
const meio = new THREE.Vector3(0, (RAIL_Y + RAIL_BAIXO) / 2 + GOLA + 0.9, (Z0 + zFim) / 2 + 1.2);
function destinoFora() {
  const dir = new THREE.Vector3().subVectors(camera.position, meio).normalize();
  fora.copy(meio).addScaledVector(dir, estreito ? 4.4 : 5.9);
  fora.y = meio.y + 0.1;
  olhar.position.copy(fora); olhar.lookAt(camera.position.x, fora.y, camera.position.z);
  qFora.copy(olhar.quaternion);
}

// ---------- ponteiro ----------
// O mouse é testado contra "zonas" paradas no lugar de cada camisa, e não contra as camisas que se mexem:
// antes, a camisa que saía do cabide descobria a vizinha, que roubava o hover, e as duas ficavam trocando.
// A camisa que já está na frente tem prioridade, e trocar de camisa exige ~110 ms parado sobre a nova.
const ray = new THREE.Raycaster(), ponto = new THREE.Vector2();
let sobre = -1, saidaTimer = 0, trocaTimer = 0, pendente = -1;
function primeira(lista) {
  for (const h of lista) if (h.uv && solido(h.uv.x, h.uv.y)) return h.object.userData.i;
  return -1;
}
function acerta(ev) {
  const r = canvas.getBoundingClientRect();
  ponto.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ponto, camera);
  if (ativa >= 0) {
    ray.layers.set(0);
    const k = primeira(ray.intersectObject(camisas[ativa].frente, false));
    if (k >= 0) return k;
  }
  ray.layers.set(1);
  return primeira(ray.intersectObjects(zonas, false));
}
if (!toque) {
  canvas.addEventListener('pointermove', (ev) => {
    const i = acerta(ev);
    sobre = i;
    canvas.classList.toggle('mao', i >= 0);
    if (travada || i < 0) { clearTimeout(trocaTimer); pendente = -1; return; }
    clearTimeout(saidaTimer);
    if (i === ativa) { clearTimeout(trocaTimer); pendente = -1; return; }
    if (i !== pendente) {
      pendente = i; clearTimeout(trocaTimer);
      trocaTimer = setTimeout(() => { if (!travada && sobre === pendente) escolhe(pendente); pendente = -1; }, ativa < 0 ? 40 : 110);
    }
  });
  canvas.addEventListener('pointerleave', () => {
    canvas.classList.remove('mao');
    sobre = -1;
    clearTimeout(saidaTimer);
    saidaTimer = setTimeout(() => { if (!travada && !previa.matches(':hover')) escolhe(-1); }, 1400);
  });
  previa.addEventListener('pointerleave', () => { saidaTimer = setTimeout(() => { if (!travada) escolhe(-1); }, 1400); });
  previa.addEventListener('pointerenter', () => clearTimeout(saidaTimer));
}
canvas.addEventListener('click', (ev) => {
  const i = acerta(ev);
  if (i >= 0) { escolhe(i); travada = true; }
  else if (travada || toque) fecha();
});

// ---------- laço ----------
let visivel = true;
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }, { threshold: 0 }).observe(area);
const relogio = new THREE.Clock();
const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), eixoZ = new THREE.Vector3(0, 0, 1), eixoX = new THREE.Vector3(1, 0, 0);

function quadro() {
  requestAnimationFrame(quadro);
  if (!visivel) return;
  const dt = Math.min(relogio.getDelta(), 0.05), t = relogio.elapsedTime;
  camisas.forEach((c, i) => {
    const meta = i === ativa ? 1 : 0;
    c.p += (meta - c.p) * Math.min(1, dt * (calmo ? 20 : 4.2));
    const p = c.p;
    // 1º sobe e sai do gancho, depois vem para a frente virando
    const sobe = suave(limita(p / 0.35, 0, 1));
    const vem = suave(limita((p - 0.2) / 0.8, 0, 1));
    destinoFora();
    tmpV.copy(c.base); tmpV.y += 0.36 * sobe * (1 - vem);
    tmpV.lerp(fora, vem);
    c.grupo.position.copy(tmpV);
    // balanço leve no cabide (e um pouco quando o mouse passa por perto)
    const amp = calmo ? 0 : (0.008 + (Math.abs(i - sobre) === 1 && fileira(i) === fileira(sobre) ? 0.014 : 0)) * (1 - vem);
    tmpQ.copy(c.qBase).multiply(new THREE.Quaternion().setFromAxisAngle(eixoZ, Math.sin(t * 1.1 + c.fase) * amp));
    tmpQ.multiply(new THREE.Quaternion().setFromAxisAngle(eixoX, Math.sin(t * 0.8 + c.fase) * amp * 0.6));
    c.grupo.quaternion.copy(tmpQ).slerp(qFora, vem);
    const s = 1 + 0.12 * vem; c.grupo.scale.setScalar(s);
  });
  renderer.render(cena, camera);
}
quadro();

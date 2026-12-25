// 휴식: 공룡·공주·로봇이 움직이는 3D 장면. 모양은 모두 기본 도형으로 직접 만들었습니다.
import * as THREE from './vendor/three.module.min.js';

export const WORLDS = {
  dino: { sky: 0x9fd8ff, ground: 0x7ecb5f, actors: [
    ['trex', '🦖', ['티라노사우루스', 'Tyrannosaurus'], ['안녕! 나는 티라노사우루스야. 날카로운 이빨로 고기를 먹었어. 튼튼한 뒷다리로 걸었고 앞다리는 짧았단다.', 'Hi! I am Tyrannosaurus. I ate meat with my sharp teeth. I walked on strong back legs and had short arms.']],
    ['trike', '🦏', ['트리케라톱스', 'Triceratops'], ['나는 트리케라톱스야. 얼굴에 뿔이 세 개 있어. 풀과 나뭇잎 같은 식물을 먹었지.', 'I am Triceratops. I have three horns on my face. I ate plants.']],
    ['brachio', '🦕', ['브라키오사우루스', 'Brachiosaurus'], ['나는 브라키오사우루스야. 긴 목으로 높은 곳의 잎을 먹었어. 앞다리가 뒷다리보다 길었단다.', 'I am Brachiosaurus. My long neck reached high leaves. My front legs were longer than my back legs.']],
    ['stego', '🌿', ['스테고사우루스', 'Stegosaurus'], ['나는 스테고사우루스야. 등에는 골판이 있고 꼬리에는 가시가 있어. 몸에 비해 머리가 아주 작았어.', 'I am Stegosaurus. I have plates on my back and spikes on my tail. My head was very small.']],
    ['anky', '🛡️', ['안킬로사우루스', 'Ankylosaurus'], ['나는 안킬로사우루스야. 온몸이 갑옷처럼 단단해. 꼬리 끝에는 곤봉 같은 뼈 뭉치가 있어.', 'I am Ankylosaurus. My body has hard armor. There is a bony club on my tail.']]
  ] },
  princess: { sky: 0xffd9ee, ground: 0xa8e08a, actors: [
    ['p0', '🔭', ['별 공주 루미', 'Princess Lumi'], ['안녕, 나는 루미야. 밤마다 망원경으로 별을 관찰해. 너는 어떤 별을 좋아하니?', 'Hi, I am Lumi. I watch the stars with my telescope. Which star do you like?']],
    ['p1', '🌳', ['숲 공주 다온', 'Princess Daon'], ['나는 다온이야. 말을 타고 숲을 지키는 기사 공주란다. 나무를 아끼는 게 내 약속이야.', 'I am Daon, a knight princess. I ride through the forest and take care of the trees.']],
    ['p2', '🔧', ['발명가 공주 하늘', 'Princess Haneul'], ['나는 하늘이야. 뚝딱뚝딱 발명하는 걸 좋아해. 실패해도 다시 만들어 보면 돼!', 'I am Haneul. I love inventing. If it does not work, I try again!']],
    ['p3', '🌊', ['바다 공주 미르', 'Princess Mir'], ['나는 미르야. 배를 타고 바다를 탐험해. 바닷속 친구들을 위해 쓰레기를 주워.', 'I am Mir. I explore the sea by boat. I pick up trash to help sea animals.']],
    ['p4', '📚', ['이야기 공주 솔', 'Princess Sol'], ['나는 솔이야. 책 읽고 이야기 짓는 게 취미야. 너의 이야기도 들려줄래?', 'I am Sol. I like reading and making stories. Will you tell me yours?']]
  ] },
  robot: { sky: 0xcfd8ff, ground: 0xb9c2d6, actors: [
    ['r0', '🧹', ['청소 로봇 쓱싹', 'Sweepy'], ['삐빅! 나는 쓱싹이. 마을을 깨끗하게 청소해. 쓰레기는 나눠서 버려 줘!', 'Beep! I am Sweepy. I keep the town clean. Please sort your trash!']],
    ['r1', '🌱', ['정원 로봇 새싹', 'Sprout'], ['나는 새싹이야. 꽃에 물을 주고 화분을 돌봐.', 'I am Sprout. I water flowers and care for plants.']],
    ['r2', '📦', ['배달 로봇 슝슝', 'Zoomy'], ['나는 슝슝이! 무거운 상자를 안전하게 배달해. 길을 건널 때는 좌우를 살펴.', 'I am Zoomy! I deliver boxes safely. I look both ways before crossing.']],
    ['r3', '🎵', ['음악 로봇 딩동', 'Melody'], ['랄라라, 나는 딩동이야. 노래를 만들어 들려줘.', 'La la, I am Melody. I make songs for you.']],
    ['r4', '📖', ['도서 로봇 책벌', 'Booky'], ['나는 책벌이야. 책을 제자리에 꽂고 재미있는 책을 골라 줘.', 'I am Booky. I put books back and help you find fun ones.']]
  ] }
};

const mats = new Map();
const mat = c => mats.get(c) || mats.set(c, new THREE.MeshLambertMaterial({ color: c, flatShading: true })).get(c);
function add(parent, geo, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  parent.add(m);
  return m;
}
const BALL = new THREE.IcosahedronGeometry(1, 2), BOX = new THREE.BoxGeometry(1, 1, 1), CONE = new THREE.ConeGeometry(1, 1, 8), TUBE = new THREE.CylinderGeometry(1, 1, 1, 10);
const ball = (p, c, x, y, z, a, b = a, d = a) => add(p, BALL, c, x, y, z, a, b, d);
const box = (p, c, x, y, z, a, b, d) => add(p, BOX, c, x, y, z, a, b, d);
const cone = (p, c, x, y, z, r, h) => add(p, CONE, c, x, y, z, r, h, r);
const pole = (p, c, x, y, z, r, h) => add(p, TUBE, c, x, y, z, r, h, r);
// 관절: 이 지점을 중심으로 흔듭니다.
const joint = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const eyes = (p, x, y, z, r = 0.09) => { for (const s of [-1, 1]) { ball(p, 0xffffff, x, y, s * z, r * 1.5); ball(p, 0x1d2150, x + r, y, s * (z + r * 0.6), r); } };
function leg(g, parts, color, x, y, z, r, len, phase) {
  const j = joint(g, x, y, z);
  pole(j, color, 0, -len / 2, 0, r, len);
  ball(j, color, r * 0.5, -len, 0, r * 1.5, r * 0.7, r * 1.2);
  parts.legs.push([j, phase]);
}
function tail(g, parts, color, x, y, r, n) {
  let p = joint(g, x, y, 0);
  parts.tail.push(p);
  for (let i = 0; i < n; i++) {
    const s = r * (1 - i / (n + 1));
    ball(p, color, -s, -s * 0.25, 0, s * 1.5, s, s);
    p = joint(p, -s * 2, -s * 0.4, 0);
    parts.tail.push(p);
  }
  return p;
}

const DINO = {
  trex(g, p) {
    const c = 0xc2723d, d = 0x9a5328;
    ball(g, c, 0, 1.7, 0, 1.15, 0.75, 0.65); ball(g, 0xf0c48e, 0.2, 1.45, 0, 0.85, 0.5, 0.55);
    const head = joint(g, 0.9, 2.1, 0); p.head = head;
    ball(head, c, 0.15, 0.3, 0, 0.42); box(head, c, 0.75, 0.45, 0, 0.95, 0.38, 0.55); box(head, d, 0.72, 0.08, 0, 0.85, 0.16, 0.45); eyes(head, 0.35, 0.62, 0.26);
    for (let i = 0; i < 5; i++) for (const s of [-0.22, 0.22]) cone(head, 0xffffff, 0.5 + i * 0.16, 0.21, s, 0.045, 0.14).rotation.x = Math.PI;
    for (const s of [-1, 1]) { leg(g, p, d, -0.1, 1.45, s * 0.5, 0.22, 1.35, s); const a = joint(g, 0.85, 1.6, s * 0.52); box(a, d, 0.18, -0.12, 0, 0.42, 0.14, 0.14).rotation.z = -0.6; }
    tail(g, p, c, -0.95, 1.75, 0.5, 5);
  },
  trike(g, p) {
    const c = 0x5b8fd1, d = 0x41699c;
    ball(g, c, 0, 1.15, 0, 1.25, 0.75, 0.8);
    const head = joint(g, 1.15, 1.35, 0); p.head = head;
    add(head, TUBE, 0xf2a65a, 0.05, 0.3, 0, 0.8, 0.14, 0.8).rotation.z = Math.PI / 2 + 0.35;
    ball(head, c, 0.4, 0, 0, 0.55, 0.45, 0.45); ball(head, d, 0.85, -0.12, 0, 0.28, 0.22, 0.22); eyes(head, 0.62, 0.15, 0.36);
    for (const s of [-1, 1]) { const h = cone(head, 0xfff3d6, 0.75, 0.55, s * 0.28, 0.11, 0.8); h.rotation.z = -0.7; }
    cone(head, 0xfff3d6, 1.08, 0.12, 0, 0.09, 0.35).rotation.z = -0.5;
    for (const [x, z] of [[0.65, 1], [0.65, -1], [-0.65, 1], [-0.65, -1]]) leg(g, p, d, x, 0.85, z * 0.55, 0.22, 0.75, x * z > 0 ? 1 : -1);
    tail(g, p, c, -1.1, 1.15, 0.45, 3);
  },
  brachio(g, p) {
    const c = 0x57b894, d = 0x3f8c70;
    ball(g, c, 0, 2, 0, 1.4, 0.9, 0.8);
    const neck = joint(g, 0.9, 2.3, 0); p.head = neck;
    for (let i = 0; i < 9; i++) ball(neck, c, i * 0.17, i * 0.33, 0, 0.45 - i * 0.022);
    ball(neck, c, 1.7, 3, 0, 0.42, 0.27, 0.27); eyes(neck, 1.75, 3.12, 0.22, 0.07);
    for (const [x, z, h] of [[0.75, 1, 1.75], [0.75, -1, 1.75], [-0.75, 1, 1.4], [-0.75, -1, 1.4]]) leg(g, p, d, x, h, z * 0.55, 0.24, h - 0.1, x * z > 0 ? 1 : -1);
    tail(g, p, c, -1.25, 2, 0.5, 6);
  },
  stego(g, p) {
    const c = 0x9bc23f, d = 0x728f2c;
    ball(g, c, 0, 1.25, 0, 1.3, 0.8, 0.7);
    const head = joint(g, 1.15, 1, 0); p.head = head;
    ball(head, c, 0.35, 0, 0, 0.36, 0.26, 0.26); eyes(head, 0.48, 0.1, 0.2, 0.06);
    for (let i = 0; i < 6; i++) { const x = -0.95 + i * 0.38; const h = 0.75 - Math.abs(i - 2.5) * 0.13; const plate = cone(g, 0xe8643c, x, 1.95 - Math.abs(i - 2.5) * 0.08, (i % 2 ? 0.14 : -0.14), h * 0.5, h); plate.scale.z = 0.08; }
    for (const [x, z] of [[0.7, 1], [0.7, -1], [-0.6, 1], [-0.6, -1]]) leg(g, p, d, x, 0.9, z * 0.48, 0.2, 0.8, x * z > 0 ? 1 : -1);
    const end = tail(g, p, c, -1.15, 1.25, 0.42, 4);
    for (const s of [-1, 1]) for (const x of [0.25, 0]) cone(end, 0xfff3d6, x, 0.25, s * 0.15, 0.06, 0.55).rotation.x = s * 0.8;
  },
  anky(g, p) {
    const c = 0xa88b6a, d = 0x7d6248;
    ball(g, c, 0, 0.95, 0, 1.25, 0.55, 0.9);
    for (let i = 0; i < 4; i++) for (let k = -2; k <= 2; k++) cone(g, 0xe9d8b4, -0.75 + i * 0.5, 1.45 - Math.abs(k) * 0.13, k * 0.33, 0.12, 0.25).rotation.x = k * 0.3;
    const head = joint(g, 1.15, 0.9, 0); p.head = head;
    ball(head, c, 0.3, 0, 0, 0.42, 0.32, 0.42); eyes(head, 0.45, 0.12, 0.34, 0.06);
    for (const s of [-1, 1]) cone(head, 0xe9d8b4, 0.05, 0.25, s * 0.38, 0.09, 0.3).rotation.x = s * 0.9;
    for (const [x, z] of [[0.7, 1], [0.7, -1], [-0.7, 1], [-0.7, -1]]) leg(g, p, d, x, 0.65, z * 0.6, 0.2, 0.55, x * z > 0 ? 1 : -1);
    ball(tail(g, p, c, -1.1, 0.95, 0.34, 4), d, -0.15, 0, 0, 0.32, 0.26, 0.42);
  }
};

function princess(g, p, i) {
  const [dress, hair, skin] = [[0x6a5acd, 0x2b2233, 0xffd9b8], [0x3f8f5a, 0x8a4b2a, 0xc98d63], [0xf2a33a, 0x1f1a24, 0xf4c9a0], [0x2f9fc4, 0xb5562b, 0xffe0c7], [0xff6fae, 0x141010, 0x8d5a3b]][i];
  for (const s of [-1, 1]) leg(g, p, skin, 0, 0.55, s * 0.18, 0.1, 0.5, s);
  cone(g, dress, 0, 1.05, 0, 0.75, 1.35); pole(g, dress, 0, 1.6, 0, 0.27, 0.45); pole(g, 0xfff3a8, 0, 1.45, 0, 0.3, 0.09);
  const head = joint(g, 0, 2.2, 0); p.head = head;
  ball(head, skin, 0, 0, 0, 0.42); ball(head, hair, -0.12, 0.08, 0, 0.47); ball(head, skin, 0.06, -0.03, 0, 0.4); ball(head, hair, -0.02, 0.27, 0, 0.36, 0.2, 0.38); eyes(head, 0.38, 0.02, 0.15, 0.045);
  box(head, 0xd0506a, 0.45, -0.16, 0, 0.03, 0.035, 0.17);
  if (i === 1 || i === 3) ball(head, hair, -0.45, -0.3, 0, 0.22, 0.45, 0.22);
  if (i === 0 || i === 4) ball(head, hair, -0.15, 0.55, 0, 0.2);
  pole(head, 0xffc400, 0, 0.45, 0, 0.24, 0.09);
  for (let k = 0; k < 5; k++) cone(head, 0xffc400, Math.cos(k * 1.256) * 0.2, 0.58, Math.sin(k * 1.256) * 0.2, 0.06, 0.2);
  for (const s of [-1, 1]) { const a = joint(g, 0, 1.75, s * 0.32); pole(a, skin, 0, -0.3, s * 0.08, 0.075, 0.6).rotation.x = -s * 0.28; p.arms.push(a); }
  const hand = p.arms[1];
  if (i === 0) { const t = pole(hand, 0x394052, 0.25, -0.5, 0.2, 0.1, 0.75); t.rotation.z = -1; }
  if (i === 1) { pole(hand, 0x8a5a34, 0.1, -0.2, 0.28, 0.035, 1.5); ball(hand, 0x3f8f5a, 0.1, 0.6, 0.28, 0.16); }
  if (i === 2) { pole(hand, 0x6b6f7a, 0.2, -0.5, 0.2, 0.05, 0.55).rotation.z = -0.8; box(hand, 0x6b6f7a, 0.42, -0.3, 0.2, 0.22, 0.14, 0.12); }
  if (i === 3) { ball(hand, 0xffd23f, 0.2, -0.65, 0.2, 0.2); ball(hand, 0x1d2150, 0.36, -0.65, 0.2, 0.07); }
  if (i === 4) box(hand, 0x6a5acd, 0.22, -0.6, 0.15, 0.12, 0.45, 0.35);
}

function robot(g, p, i) {
  const c = [0x4fb3bf, 0x6fbf5a, 0xf2a33a, 0xb07bff, 0xe86a6a][i], d = 0x39415a;
  if (i === 2) { for (const s of [-1, 1]) for (const x of [-0.45, 0.45]) { const w = pole(g, d, x, 0.28, s * 0.6, 0.28, 0.18); w.rotation.x = Math.PI / 2; p.wheels.push(w); } box(g, c, 0, 0.8, 0, 1.4, 0.7, 1); box(g, 0xc99a63, -0.25, 1.5, 0, 0.65, 0.65, 0.65); }
  else { for (const s of [-1, 1]) leg(g, p, d, 0, 0.75, s * 0.25, 0.14, 0.65, s); box(g, c, 0, 1.25, 0, 0.7, 1, 0.85); }
  const head = joint(g, i === 2 ? 0.45 : 0, i === 2 ? 1.6 : 2.2, 0); p.head = head;
  box(head, c, 0, 0, 0, 0.75, 0.65, 0.85); box(head, 0xe8f6ff, 0.38, 0, 0, 0.04, 0.42, 0.65); eyes(head, 0.4, 0.05, 0.17, 0.065);
  pole(head, d, 0, 0.46, 0, 0.035, 0.28); ball(head, 0xff4d6d, 0, 0.66, 0, 0.11);
  for (const [k, color] of [[-1, 0xffd23f], [1, 0x4cd07d]]) if (i !== 2) ball(g, color, 0.37, 1.4, k * 0.18, 0.09);
  for (const s of [-1, 1]) { if (i === 2) continue; const a = joint(g, 0, 1.65, s * 0.55); pole(a, d, 0, -0.35, s * 0.05, 0.1, 0.7); ball(a, c, 0, -0.75, s * 0.05, 0.16); p.arms.push(a); }
  if (i === 0) { pole(p.arms[1], 0x8a5a34, 0.3, -0.75, 0.2, 0.04, 1.3).rotation.z = 0.5; box(g, 0xd9a441, 0.62, 0.2, 0.75, 0.35, 0.3, 0.45); }
  if (i === 1) { box(p.arms[1], 0x5a86c9, 0.2, -0.8, 0.2, 0.35, 0.35, 0.3); cone(p.arms[1], 0x5a86c9, 0.5, -0.7, 0.2, 0.08, 0.35).rotation.z = -1.1; }
  if (i === 3) for (const s of [-1, 1]) { const h = pole(head, d, 0, 0, s * 0.5, 0.22, 0.12); h.rotation.x = Math.PI / 2; }
  if (i === 4) box(g, 0x8a5a34, 0.55, 1.15, 0, 0.3, 0.45, 0.6);
}

function scenery(scene, world, spots) {
  const at = (i, n, r) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r];
  for (let i = 0; i < 26; i++) {
    const [x, z] = at(i, 26, 15 + (i % 3) * 2);
    if (world === 'robot') { box(scene, [0x8b96b8, 0x7f8db0, 0x9aa5c4][i % 3], x, 1.5 + (i % 4) / 2, z, 2, 3 + (i % 4), 2); box(scene, 0xfff3a8, x * 0.92, 2 + (i % 3), z * 0.92, 0.4, 0.4, 0.4); }
    else { pole(scene, 0x8a5a34, x, 0.7, z, 0.25, 1.4); if (world === 'dino') for (let k = 0; k < 3; k++) cone(scene, 0x2f8f4e, x, 1.6 + k * 0.6, z, 1.2 - k * 0.3, 1.1); else ball(scene, i % 2 ? 0xff9ccb : 0x6fd08a, x, 2, z, 1.1); }
  }
  for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 2 + (i * 0.17); const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    if (world === 'robot') box(scene, 0xa3adc4, x, 0.02, z, 0.3, 0.03, 0.3);
    else { cone(scene, 0x5fae45, x, 0.15, z, 0.08, 0.35); if (world === 'princess' && i % 2) ball(scene, [0xff6fae, 0xffd23f, 0xffffff][i % 3], x + 0.2, 0.2, z, 0.1); } }
  if (world === 'princess') { box(scene, 0xf6e7ff, 0, 2.5, -13, 6, 5, 2); for (const x of [-3.5, 0, 3.5]) { pole(scene, 0xf6e7ff, x, 3.5, -12.5, 1, 7); cone(scene, 0xb07bff, x, 8, -12.5, 1.3, 2); } }
  if (world === 'dino') { cone(scene, 0x8d7560, -14, 4, -18, 8, 9); cone(scene, 0xd9603b, -14, 8.6, -18, 1.3, 1); }
  for (let i = 0; i < 6; i++) { const [x, z] = at(i, 6, 18); for (let k = 0; k < 3; k++) ball(scene, 0xffffff, x + k * 1.1, 9 + (i % 3), z, 1.1 - k * 0.2, 0.7, 0.8); }
}

export function start(host, world, onPick) {
  const W = WORLDS[world];
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.domElement.setAttribute('aria-label', '3D');
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(W.sky);
  scene.fog = new THREE.Fog(W.sky, 26, 55);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x667744, 1.6));
  const sun = new THREE.DirectionalLight(0xfff2d0, 1.8);
  sun.position.set(6, 12, 8);
  scene.add(sun);
  add(scene, new THREE.CircleGeometry(60, 40), W.ground).rotation.x = -Math.PI / 2;
  scenery(scene, world);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);

  const actors = W.actors.map(([id], i) => {
    const g = new THREE.Group(), parts = { legs: [], tail: [], arms: [], wheels: [], head: null };
    if (world === 'dino') DINO[id](g, parts);
    else (world === 'princess' ? princess : robot)(g, parts, i);
    g.scale.setScalar(world === 'dino' ? 0.85 : 1.15);
    scene.add(g);
    const shadow = add(scene, new THREE.CircleGeometry(1, 20), new THREE.Color(W.ground).multiplyScalar(0.55).getHex(), 0, 0.01, 0);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(world === 'dino' ? 1.2 : 0.7, world === 'dino' ? 0.8 : 0.7, 1);
    return { g, parts, shadow, angle: i / W.actors.length * Math.PI * 2, radius: 4.2 + (i % 2) * 2.2, speed: 0.11 + (i % 3) * 0.02 };
  });

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let selected = -1, time = 0, last = performance.now(), frame = 0;
  const look = new THREE.Vector3(0, 1.2, 0), want = new THREE.Vector3(), eye = new THREE.Vector3();
  function step(dt) {
    if (!still) time += dt;
    actors.forEach((a, i) => {
      const moving = i !== selected && !still;
      if (moving) a.angle += dt * a.speed;
      a.g.position.set(Math.cos(a.angle) * a.radius, 0, Math.sin(a.angle) * a.radius);
      // 모델의 앞(+x)이 걷는 방향을 보게 합니다. 고른 친구는 카메라를 봅니다.
      a.g.rotation.y = i === selected ? Math.atan2(-(camera.position.z - a.g.position.z), camera.position.x - a.g.position.x) + 0.45 : -a.angle - Math.PI / 2;
      a.shadow.position.set(a.g.position.x, 0.01, a.g.position.z);
      const swing = moving ? Math.sin(time * 5 + i) : 0;
      a.parts.legs.forEach(([j, s]) => j.rotation.z = swing * 0.4 * s);
      a.parts.tail.forEach((j, k) => j.rotation.y = Math.sin(time * 2.2 + i - k * 0.5) * 0.14);
      a.parts.arms.forEach((j, k) => j.rotation.z = i === selected && k === 0 ? 2.4 + Math.sin(time * 7) * 0.35 : swing * 0.35 * (k ? 1 : -1));
      a.parts.wheels.forEach(w => { if (moving) w.rotation.y += dt * 4; });
      if (a.parts.head) a.parts.head.rotation.z = Math.sin(time * 1.6 + i) * 0.06;
    });
    const portrait = camera.aspect < 1;
    if (selected < 0) { eye.set(0, portrait ? 11 : 7.5, portrait ? 21 : 15); want.set(0, 1, 0); }
    else {
      const p = actors[selected].g.position, out = p.clone().setY(0).normalize();
      const far = world !== 'dino' ? 7 : portrait ? 13 : 9;
      eye.copy(p).addScaledVector(out, far).setY(world === 'dino' ? 4.5 : 3);
      want.copy(p).setY(world === 'dino' ? 1.8 : 1.5);
    }
    const ease = still || dt === 0 ? 1 : Math.min(1, dt * 3);
    camera.position.lerp(eye, ease);
    look.lerp(want, ease);
    camera.lookAt(look);
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();
  step(0);
  let prev = 0;
  function loop(now) {
    frame = requestAnimationFrame(loop);
    if (now - prev < 30 || document.hidden) return; // 초당 30장이면 충분합니다.
    prev = now;
    step(Math.min(0.1, (now - last) / 1000));
    last = now;
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(loop);
  renderer.render(scene, camera);

  const ray = new THREE.Raycaster(), point = new THREE.Vector2();
  const select = i => { selected = i; onPick(i); if (still) { step(0); renderer.render(scene, camera); } };
  renderer.domElement.onclick = e => {
    const r = renderer.domElement.getBoundingClientRect();
    point.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(point, camera);
    // 정확히 맞지 않아도 가까운 친구를 골라 줍니다.
    let best = -1, near = 1.8;
    actors.forEach((a, i) => { const d = ray.ray.distanceToPoint(a.g.position.clone().setY(1.3)); if (d < near) { near = d; best = i; } });
    select(best);
  };
  return {
    select,
    dispose() { cancelAnimationFrame(frame); removeEventListener('resize', resize); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); }
  };
}

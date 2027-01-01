// Bola dunia 3D dengan logo mengorbit (butuh three.js r128)
function wireOrbit() {
const box = document.getElementById('system');
if (!box || !window.THREE) return;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const D = 9; // jarak kamera

// [ikon Font Awesome, nama, warna]
const items = [
  ['fab fa-html5', 'HTML', '#e34f26'],
  ['fab fa-css3-alt', 'CSS', '#1572b6'],
  ['fab fa-js', 'JavaScript', '#c9a800'],
  ['fab fa-node-js', 'Node.js', '#3c873a'],
  ['fab fa-npm', 'npm', '#cb3837'],
  ['fab fa-git-alt', 'Git', '#f05032'],
  ['fab fa-github', 'GitHub', '#14123b'],
  ['fab fa-android', 'Android', '#2fb86a'],
  ['fab fa-telegram', 'Telegram', '#229ed9'],
  ['fas fa-cloud', 'Cloudflare', '#f38020']
  ,['simple-vercel', 'Vercel', '#000']
];
// 2 orbit: 4 ikon di dalam, sisanya di luar, jaraknya dibagi rata
const INNER = 4;
const planets = items.map(([ic, name, color], i) => {
  const inner = i < INNER;
  const n = inner ? INNER : items.length - INNER;
  const r = inner ? 1.75 : 2.7;
  const speed = inner ? .22 : -.14;
  const a = (inner ? i : i - INNER) / n * Math.PI * 2;
  const el = document.createElement('div');
  el.className = 'planet';
  el.style.color = color;
  el.innerHTML = `<i class="${ic}"></i><small>${name}</small>`;
  if (ic === 'simple-vercel') {
    // Font Awesome tidak punya ikon Vercel, jadi diambil dari Simple Icons
    const mask = 'url(https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/vercel.svg) center / contain no-repeat';
    el.firstChild.style.cssText = `width:1.2rem;height:1.2rem;background:${color};-webkit-mask:${mask};mask:${mask}`;
  }
  box.append(el);
  return { el, r, speed, a };
});

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
box.prepend(renderer.domElement);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(40, 1, .1, 100);
cam.position.z = D;

const tilt = new THREE.Group(), globe = new THREE.Group(), system = new THREE.Group();
tilt.rotation.x = .15;
globe.rotation.y = -2; // Indonesia menghadap depan
system.rotation.set(1.15, 0, 0); // dilihat agak dari atas
tilt.add(globe);
scene.add(tilt, system);

const light = new THREE.DirectionalLight(0xffffff, .9);
light.position.set(-3, 2, 4);
scene.add(light, new THREE.AmbientLight(0xffffff, .55));
globe.add(new THREE.Mesh(
  new THREE.SphereGeometry(.99, 48, 48),
  new THREE.MeshPhongMaterial({ color: 0x0b1550, emissive: 0x120a3a })
));

// Benua sederhana: "bujur,lintang"
const LAND = [
 '-168,65 -140,70 -95,72 -80,73 -60,55 -53,47 -75,35 -81,25 -97,26 -87,15 -78,8 -105,20 -125,40 -130,55 -165,55',
 '-78,8 -60,10 -35,-6 -40,-22 -58,-38 -68,-55 -75,-45 -70,-18 -81,-5',
 '-17,15 -6,35 10,37 32,31 43,12 51,11 40,-5 35,-25 20,-35 12,-18 9,4 -8,4',
 '-10,36 -9,44 0,50 5,60 20,70 60,70 100,77 140,73 180,68 160,60 142,52 130,42 122,30 108,20 106,10 100,13 104,1 98,8 92,22 80,8 72,20 60,25 50,30 58,22 43,12 35,30 28,37 22,38 14,40 3,43',
 '113,-22 130,-12 136,-12 142,-11 153,-27 147,-38 131,-32 115,-35',
 '-50,60 -20,70 -20,82 -60,82 -55,70',
 '95,5 106,-3 106,-6 100,-2', '105,-6 115,-7 114,-9 105,-8', '109,1 117,7 119,1 116,-4 110,-3',
 '119,1 125,2 122,-5 119,-5', '131,-1 141,-3 150,-10 141,-9 135,-4',
 '130,31 141,35 145,44 140,42 135,35', '-6,50 2,52 -3,59 -8,55', '44,-25 50,-15 49,-12 44,-20'
];
const c = document.createElement('canvas');
c.width = 720; c.height = 360;
const g = c.getContext('2d');
LAND.forEach(poly => {
  g.beginPath();
  poly.split(' ').forEach((p, i) => {
    const [x, y] = p.split(',').map(Number);
    g[i ? 'lineTo' : 'moveTo']((x + 180) * 2, (90 - y) * 2);
  });
  g.fill();
});
g.fillRect(0, 325, 720, 35); // Antartika
const data = g.getImageData(0, 0, 720, 360).data;
const pts = [], N = 12000;
for (let i = 0; i < N; i++) {
  const y = 1 - 2 * (i + .5) / N, lat = Math.asin(y);
  const lon = (i * 2.399963) % (2 * Math.PI) - Math.PI;
  const px = Math.floor((lon * 180 / Math.PI + 180) * 2) % 720;
  const py = Math.min(359, Math.floor((90 - lat * 180 / Math.PI) * 2));
  if (data[(py * 720 + px) * 4 + 3] > 128) {
    const k = Math.cos(lat);
    pts.push(k * Math.sin(lon), y, k * Math.cos(lon));
  }
}
const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
const titik = new THREE.PointsMaterial({ color: 0x00f0ff, size: .028 });
globe.add(new THREE.Points(geo, titik));
const garis = new THREE.LineBasicMaterial({ color: 0xff2bd6, transparent: true, opacity: .5 });

// Garis orbit
planets.forEach(p => {
  const ring = [];
  for (let i = 0; i <= 128; i++) {
    const t = i / 128 * Math.PI * 2;
    ring.push(new THREE.Vector3(Math.cos(t) * p.r, 0, Math.sin(t) * p.r));
  }
  system.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(ring),
    garis
  ));
});

let W = 0;
new ResizeObserver(() => { W = box.clientWidth; renderer.setSize(W, W); }).observe(box);

// Geser untuk memutar bola dunia
let drag = null;
box.onpointerdown = e => { drag = e.clientX; box.setPointerCapture(e.pointerId); };
box.onpointermove = e => {
  if (drag === null) return;
  globe.rotation.y += (e.clientX - drag) * .008;
  drag = e.clientX;
};
box.onpointerup = box.onpointercancel = () => drag = null;

const v = new THREE.Vector3();
let last = 0;
function frame(t) {
  if (!box.isConnected) { renderer.dispose(); renderer.forceContextLoss(); return; }
  const dt = Math.min((t - last) / 1000, .05);
  last = t;
  if (!still) {
    if (drag === null) globe.rotation.y += dt * .18;
    planets.forEach(p => p.a += dt * p.speed);
  }
  // warna bola dunia ikut putaran RGB
  const h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rgb-h')) / 360;
  if (!Number.isNaN(h)) { titik.color.setHSL(h % 1, 1, .5); garis.color.setHSL((h + 1 / 3) % 1, 1, .6); }
  renderer.render(scene, cam);
  const radius = W / 2 / (Math.tan(Math.PI / 9) * D); // radius globe di layar
  planets.forEach(p => {
    v.set(Math.cos(p.a) * p.r, 0, Math.sin(p.a) * p.r).applyMatrix4(system.matrixWorld);
    const z = v.z;
    v.project(cam);
    const x = (v.x + 1) * W / 2, y = (1 - v.y) * W / 2;
    const scale = D / (D - z) * Math.min(1, W / 400);
    p.el.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    p.el.style.zIndex = 500 + Math.round(z * 100);
    // sembunyikan saat lewat di belakang bola dunia
    p.el.style.opacity = z < 0 && Math.hypot(x - W / 2, y - W / 2) < radius ? 0 : 1;
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

}

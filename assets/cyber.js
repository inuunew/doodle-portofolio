// Background: galaksi Bima Sakti (spiral berbatang), bintang, dan meteor
(function () {
  const bg = document.createElement('div');
  bg.className = 'cyber-bg';
  bg.setAttribute('aria-hidden', 'true');
  bg.innerHTML = '<canvas></canvas>';
  document.body.prepend(bg);

  const c = bg.querySelector('canvas'), g = c.getContext('2d');
  const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const acak = (a, b) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  // Galaksi digambar sekali ke kanvas tersembunyi, lalu tinggal diputar
  const S = 1200, R = S / 2, galaksi = document.createElement('canvas');
  galaksi.width = galaksi.height = S;
  const k = galaksi.getContext('2d');
  k.translate(R, R);
  function awan(x, y, r, warna, alpha) {
    const grad = k.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${warna},${alpha})`);
    grad.addColorStop(1, `rgba(${warna},0)`);
    k.fillStyle = grad;
    k.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // titik acak di salah satu dari 4 lengan spiral
  function lengan(sebar, geser = 0) {
    const n = Math.random() * 4 | 0;
    const r = R * (.16 + .78 * Math.random());
    const a = n * Math.PI / 2 + Math.log(r / (R * .16)) * 3 + gauss() * sebar + geser;
    return [Math.cos(a) * r, Math.sin(a) * r, r];
  }
  k.globalCompositeOperation = 'lighter';
  awan(0, 0, R, '80,100,190', .18);
  for (let i = 0; i < 700; i++) {
    const [x, y, r] = lengan(.28);
    awan(x, y, acak(14, 46), Math.random() < .9 ? '90,130,255' : '255,90,170', .09 * (1 - r / R * .5));
  }
  // jalur debu gelap di sisi dalam lengan
  k.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 500; i++) {
    const [x, y] = lengan(.1, -.3);
    awan(x, y, acak(6, 18), '4,5,14', .28);
  }
  k.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16000; i++) {
    const [x, y] = lengan(i % 4 ? .22 : .7);
    k.fillStyle = `rgba(${Math.random() < .7 ? '190,215,255' : '255,225,190'},${acak(.2, .9)})`;
    const u = Math.random() < .02 ? 2.8 : 1.3;
    k.fillRect(x, y, u, u);
  }
  // inti dan batang tengah
  k.save(); k.scale(1.9, 1); awan(0, 0, R * .14, '255,195,125', .7); k.restore();
  awan(0, 0, R * .1, '255,240,215', .85);
  for (let i = 0; i < 3000; i++) {
    k.fillStyle = `rgba(255,220,170,${acak(.2, .7)})`;
    k.fillRect(gauss() * R * .34, gauss() * R * .12, 1.3, 1.3);
  }

  let bintang = [], meteor = [], W, H;
  // awal = true: sebar di layar; selain itu muncul lagi dari atas/kanan
  const baru = awal => ({
    x: acak(0, W * 1.5), y: awal ? acak(0, H * .7) : acak(-H * .6, -20),
    v: acak(220, 520), p: acak(70, 180), t: acak(1.2, 2.8)
  });
  function ukur() {
    W = c.width = innerWidth; H = c.height = innerHeight;
    bintang = Array.from({ length: Math.round(W * H / 6000) }, () => [acak(0, W), acak(0, H), acak(.4, 1.6), acak(0, 6)]);
    meteor = Array.from({ length: Math.max(4, Math.round(W / 220)) }, () => baru(true));
  }
  let lalu = 0, putar = 0;
  function gambar(t) {
    const dt = Math.min((t - lalu) / 1000, .05); lalu = t;
    const h = getComputedStyle(document.documentElement).getPropertyValue('--rgb-h') || 190;
    g.clearRect(0, 0, W, H);

    g.fillStyle = '#dbe6ff';
    bintang.forEach(([x, y, r, f]) => {
      g.globalAlpha = .4 + .35 * Math.sin(t / 700 + f);
      g.fillRect(x, y, r, r);
    });

    if (!diam) putar -= dt * .025;
    const d = Math.max(W, H) * 1.3;
    g.save();
    g.globalAlpha = .85;
    g.translate(W / 2, H / 2);
    g.rotate(-.45);
    g.scale(1, .55); // dimiringkan supaya terlihat 3D
    g.rotate(putar);
    g.drawImage(galaksi, -d / 2, -d / 2, d, d);
    g.restore();

    meteor.forEach((m, i) => {
      if (!diam) { m.x -= m.v * dt * .7; m.y += m.v * dt * .7; }
      if (m.y - m.p > H || m.x + m.p < 0) meteor[i] = baru(false);
      const ex = m.x + m.p * .7, ey = m.y - m.p * .7;
      const ekor = g.createLinearGradient(m.x, m.y, ex, ey);
      ekor.addColorStop(0, `hsl(${h} 100% 70% / .95)`);
      ekor.addColorStop(1, `hsl(${h} 100% 55% / 0)`);
      g.strokeStyle = ekor; g.lineWidth = m.t; g.lineCap = 'round';
      g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(ex, ey); g.stroke();
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(m.x, m.y, m.t * .8, 0, 7); g.fill();
    });
    if (!diam) requestAnimationFrame(gambar);
  }
  addEventListener('resize', () => { ukur(); if (diam) gambar(0); });
  ukur(); requestAnimationFrame(gambar);
})();

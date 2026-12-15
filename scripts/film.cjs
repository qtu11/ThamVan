// Original time-lapse. Run after npm ci --prefix asset/build-tools.
const { createCanvas, loadImage } = require('../asset/build-tools/node_modules/@napi-rs/canvas');
const fs = require('node:fs'),
  { spawnSync } = require('node:child_process');
const ffmpeg =
  process.env.FFMPEG ||
  (process.platform === 'win32'
    ? 'asset/build-tools/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
    : 'ffmpeg');
const folder = 'public/images/journey',
  fps = 24,
  seconds = 8;
const canvas = createCanvas(1440, 900),
  ctx = canvas.getContext('2d');
const { sin, cos, PI } = Math;
const clamp = (n) => Math.max(0, Math.min(1, n)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
let seed = 1;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function gradient(a, b, p, q, ...cols) {
  const g = ctx.createLinearGradient(a, b, p, q);
  cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
  return g;
}
function rect(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
}
function poly(c, ...args) {
  ctx.fillStyle = c;
  ctx.beginPath();
  for (let i = 0; i < args.length; i += 2) ctx.lineTo(args[i], args[i + 1]);
  ctx.closePath();
  ctx.fill();
}
function oval(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, PI * 2);
  ctx.fill();
}
function line(x, y, a, b, c, w = 1) {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(a, b);
  ctx.stroke();
}
function palm(x, y, h, wind) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(h / 300, h / 300);
  poly('#68472e', -10, 0, 10, 0, 20, -160, 7, -292, 0, -292, 6, -160);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.translate(4, -284);
    ctx.rotate(-2.15 + i * 0.58 + wind * 0.06);
    const color = ['#215645', '#27725b', '#4c8849', '#75a341'][i % 4];
    for (let j = 0; j < 25; j++) {
      const u = j / 25,
        a = 110 * u,
        b = -80 * sin(u * 2.3),
        z = sin(PI * u) * 27;
      line(a, b, a + 6, b - 4 * cos(u * 2.3), color, 4);
      poly(color, a - 5, b, a + 5, b - 4 * cos(u * 2.3), a + 6 + 12 * u, b + z + 7);
    }
    ctx.restore();
  }
  ctx.restore();
}
function house(type, t) {
  const straw = type === 1,
    stilt = type === 3,
    k = stilt ? -88 : 0;
  ctx.save();
  ctx.translate(0, k);
  ctx.scale(stilt ? 1.08 : 1, stilt ? 1.08 : 1);
  if (stilt) {
    for (let x = -154; x < 173; x += 53) rect(x, 0, 13, 110, '#533526');
    line(-150, 100, -64, 0, '#804732', 7);
    line(140, 100, 50, 0, '#804732', 7);
  }
  rect(-154, -137, 290, 140, straw ? '#d39145' : '#ad5931');
  poly('#65341f', 135, -138, 210, -119, 210, -20, 135, 3);
  for (let x = -154; x < 135; x += 7) rect(x, -133, 2, 135, '#4922193e');
  for (let x = -154; x < 135; x += 92) {
    rect(x, -126, 9, 130, '#5f3122');
    rect(x + 9, -126, 2, 130, '#ffd693');
  }
  rect(-36, -100, 70, 102, '#352622');
  rect(-25, -95, 10, 96, '#67412c');
  for (let x of [-118, 66]) {
    rect(x, -91, 46, 52, '#472d1e');
    for (let i = 1; i < 6; i++) rect(x + 7 * i, -91, 3, 52, '#975533');
    rect(x - 4, -42, 55, 6, '#f1aa59');
  }
  rect(-176, 0, 331, 9, '#65301e');
  poly('#6e3620', -177, -123, 164, -123, 238, -154, 51, -244, -89, -225);
  const roof = gradient(
    0,
    -235,
    0,
    -120,
    ...(straw ? ['#f6cc68', '#c98c31', '#965a23'] : ['#ed9353', '#c94e2e', '#8d3324']),
  );
  poly(roof, -187, -122, 162, -122, 105, -230, -110, -230);
  for (let i = 0; i < 95; i++) {
    let f = i / 95;
    line(
      -110 + f * 215,
      -228,
      -188 + 350 * f,
      -123 + rnd() * (straw ? 17 : 2),
      i % 3 ? '#ffc67385' : '#67301a50',
      straw ? 3 : 2,
    );
  }
  if (!straw) {
    for (let j = 1; j < 6; j++)
      line(-112 - j * 13, -230 + j * 18, 105 + j * 10, -230 + j * 18, '#702e25', 2);
    line(-114, -230, 108, -230, '#732c23', 9);
  }
  if (stilt) {
    for (let x = -146; x < 154; x += 20) rect(x, -32, 5, 34, '#784323');
    rect(-159, -35, 310, 6, '#613826');
    for (let y = 1; y < 8; y++) rect(-97 - 7 * y, y * 13, 54, 7, '#bc7744');
    for (const x of [-97, -45]) line(x, 5, x - 60, 100, '#683820', 5);
  } else {
    rect(-70, 6, 129, 8, '#c69258');
    rect(-83, 14, 152, 6, '#b77e45');
  }
  if (!straw) {
    for (let x of [-136, 118]) {
      line(x, -119, x, -99, '#d9b156', 2);
      oval(x, -91, 11, 14, '#d5371c');
      rect(x - 4, -77, 8, 7, '#f9b437');
    }
  }
  ctx.restore();
}
function city(t) {
  for (let i = 0; i < 43; i++) {
    const x = i * 39 - 112,
      w = 29 + rnd() * 38,
      h = (55 + rnd() * 226) * smooth((t - 4.19 - rnd() * 0.45) * 1.55);
    rect(x, 544 - h, w, h, ['#458fa3', '#81b6bb', '#458997', '#8ecbca'][i % 4]);
    rect(x, 544 - h, w * 0.24, h, '#bbdfda');
    for (let y = 552 - h; y < 541; y += 9) rect(x + w * 0.34, y, w * 0.6, 3, '#2e758981');
  }
  let h = 355 * smooth((t - 4.54) * 1.6);
  ctx.save();
  ctx.translate(728, 548);
  ctx.scale(1, h / 355);
  for (let i = 0; i < 6; i++) {
    const x = -52 + i * 18,
      y = [182, 248, 315, 272, 224, 152][i];
    rect(x, -y, 20, y, '#275e78');
    rect(x, -y, 6, y, '#baded6');
    for (let j = 3; j < 19; j += 4) rect(x + j, -y, 1, y, '#69b9cb');
  }
  rect(-14, -377, 7, 89, '#376981');
  rect(-12, -423, 2, 51, '#214963');
  poly('#31758c', 95, 0, 93, -145, 122, -234, 151, -244, 165, -151, 168, 0);
  for (let i = 0; i < 40; i++) line(105, -6 * i, 150, -6 * i - 4, '#a3d9d7', 1.6);
  oval(104, -168, 51, 7, '#f5e7c8');
  oval(104, -172, 51, 6, '#38687f');
  ctx.restore();
}
function draw(t, bg, logo) {
  seed = 101;
  rect(0, 0, 1440, 900, gradient(0, 0, 0, 605, '#4db5c5', '#ade2da', '#ffedbb', '#ffd27a'));
  const sun = 342 - 27 * t;
  const glow = ctx.createRadialGradient(635, sun, 35, 635, sun, 330);
  glow.addColorStop(0, '#fff9b8');
  glow.addColorStop(1, '#ffe69b00');
  rect(0, 0, 1440, 900, glow);
  oval(635, sun, 80, 80, '#fffce1');
  for (let i = 0; i < 14; i++) {
    const x = rnd() * 1920 - 190 - 16 * t,
      y = 72 + rnd() * 346;
    for (let j = 0; j < 10; j++) {
      const w = 25 + rnd() * 64;
      oval(x + j * 22, y - w * 0.18, w, w * rnd() * 0.56, '#fffbe698');
    }
  }
  for (let l = 0; l < 3; l++) {
    for (let i = -2; i < 68; i++) {
      const x = i * 25 - ((t * 21 * (l + 1)) % 25);
      oval(
        x,
        512 + l * 21 - 30 * sin((x + t * 15) / 98 + l),
        48,
        24 + rnd() * 36,
        ['#83b0a2', '#5b9984', '#397a60'][l],
      );
    }
  }
  if (t > 4.1) city(t);
  const water = smooth((t - 3.15) * 1.8);
  rect(0, 542, 1440, 360, gradient(0, 542, 0, 900, '#fceb81', '#eab942', '#b17327'));
  ctx.save();
  ctx.globalAlpha = water;
  rect(0, 542, 1440, 360, gradient(0, 542, 0, 900, '#89c9b4', '#48a4a0', '#256a73'));
  for (let i = 0; i < 800; i++) {
    const x = 1440 * rnd(),
      y = 542 + 360 * rnd();
    rect(
      x + 12 * sin(t * 4 + i),
      y,
      3 + 38 * rnd(),
      1 + rnd() * 3,
      Math.abs(x - 634) < rnd() * 190 ? '#ffedaa' : '#fff9dd66',
    );
  }
  ctx.restore();
  seed = 77;
  for (let l = 0; l < 2; l++) {
    for (let j = -1; j < 23; j++) {
      const x = j * 88 - t * (l + 1) * 35,
        y = 544 + l * 19;
      if (Math.abs(x - 710) < 180) continue;
      palm(x, y, 60 + rnd() * 85 + 40 * l, sin(t * 2 + j));
    }
  }
  for (let i = 1; i <= 3; i++) {
    const stage = t - (i * 1.04 + 0.55),
      show = smooth((stage + 0.79) * 2.36) * (1 - smooth((stage - 0.28) * 2.4));
    if (!show) continue;
    ctx.save();
    ctx.globalAlpha = show;
    ctx.translate(720 - stage * 133, 605 + stage * 20);
    ctx.scale(1.16 + 0.08 * stage, 1.16 + 0.08 * stage);
    oval(0, 21, 260, 21, '#343a2344');
    palm(-201, 0, 322, sin(2 * t));
    palm(198, -20, 257, sin(3 * t));
    house(i, t);
    ctx.restore();
  }
  if (water < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - water;
    seed = 478;
    for (let i = 0; i < 3600; i++) {
      const z = 0.15 + 2.2 * (i / 3600) ** 2,
        y = 567 + 139 * z,
        x = ((rnd() * 1980 + 2000 - t * 132 * z) % 1980) - 210;
      const h = 28 * z + rnd() * 48 * z,
        bend = z * (8 * sin(x * 0.008 + t * 3 + y * 0.023) + 3);
      const c = ['#d68c26', '#ffda49', '#fbef84', '#8b9c28', '#b38217', '#ffbf2e'][i % 6];
      poly(c, x - 3 * z, y, x + bend, y - h, x + z, y);
      line(x, y, x + bend - 9 * z, y - h * 0.51, c, 1.55 * z);
      if (i % 3 === 0)
        for (let j = 0; j < 5; j++)
          oval(x + bend + z * j * 2.5, y - h + j * j * 0.65 * z, z * 1.6, z * 2.2, '#fff192');
    }
    ctx.restore();
  }
  for (let i = 0; i < 6; i++) {
    const x = 340 + 114 * t - i * 70,
      y = 162 + 12 * sin(t + i) + i * 16,
      flap = 10 * sin(t * 8 + i);
    poly(
      '#184657',
      x - 19,
      y - flap,
      x - 6,
      y - 4,
      x,
      y + 1,
      x + 8,
      y - 5,
      x + 22,
      y - flap,
      x + 7,
      y,
      x,
      y + 8,
      x - 7,
      y,
    );
  }
  if (t > 5.25) {
    ctx.globalAlpha = smooth((t - 5.25) * 1.75);
    ctx.drawImage(bg, -80, 0, 1600, 900);
    ctx.globalAlpha = 1;
  }
  if (t > 6.28) {
    let f = smooth((t - 6.28) * 1.9);
    ctx.globalAlpha = f;
    rect(0, 0, 1440, 900, '#fff9e4e6');
    ctx.save();
    ctx.translate(720, 435);
    ctx.scale(0.72 + 0.28 * f, 0.72 + 0.28 * f);
    ctx.drawImage(logo, -102, -163, 204, 220);
    ctx.font = 'bold 71px Georgia';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#094638';
    ctx.fillText('Thám Văn', 0, 146);
    ctx.restore();
    ctx.globalAlpha = 1;
  }
}
function run(args) {
  let r = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', ...args], {
    stdio: 'inherit',
    windowsHide: true,
  });
  if (r.status !== 0) throw Error('FFmpeg failed ' + r.error);
}
async function main() {
  const bg = await loadImage(folder + '/saigon.webp'),
    logo = await loadImage('public/icons/tvan.png');
  fs.mkdirSync('video/render', { recursive: true });
  fs.mkdirSync(folder + '/frames', { recursive: true });
  for (let i = 0; i < fps * seconds; i++) {
    draw(i / fps, bg, logo);
    fs.writeFileSync(
      'video/render/' + String(i).padStart(3, '0') + '.jpg',
      canvas.toBuffer('image/jpeg', 94),
    );
  }
  run([
    '-framerate',
    '24',
    '-i',
    'video/render/%03d.jpg',
    '-pix_fmt',
    'yuv420p',
    '-c:v',
    'libx264',
    '-crf',
    '20',
    '-movflags',
    '+faststart',
    'video/saigon.mp4',
  ]);
  // Keep the last second's wordmark live in the web player for multilingual visitors.
  for (const [file, filter] of [
    ['wide', 'scale=1280:800'],
    ['tall', 'crop=620:900,scale=620:900'],
  ])
    run([
      '-i',
      'video/saigon.mp4',
      '-t',
      '6.25',
      '-vf',
      filter,
      '-pix_fmt',
      'yuv420p',
      '-c:v',
      'libx264',
      '-crf',
      '22',
      '-movflags',
      '+faststart',
      folder + '/' + file + '.mp4',
    ]);
  run([
    '-i',
    'video/saigon.mp4',
    '-t',
    '6.25',
    '-vf',
    'fps=12,scale=800:500',
    '-c:v',
    'libwebp',
    '-quality',
    '78',
    '-start_number',
    '0',
    folder + '/frames/%02d.webp',
  ]);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

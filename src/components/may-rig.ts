import { joint as F, identity, type Frame, type Studio } from './may-mesh';
import type { Pose } from './MascotArt';
import type { Profile } from '@/lib/journey';
import { skin, hairDye, cloth, cheeks } from '@/lib/wardrobe';

const { sin, cos, PI, max } = Math;
const gold = 0xf7c363,
  ivory = 0xfff7e7,
  brown = 0x462c24,
  black = 0x202526,
  berry = 0xd73730;
const rgb = (hex: string) => Number.parseInt(hex.slice(1), 16);
type Vec = [number, number, number];

// The same joints and approximate proportions as asset/character-originals/May-3D.
// Yaw is separate from animation time so turning still works with reduced motion.
export function drawMay(
  studio: Studio,
  r: Profile,
  pose: Pose,
  time: number,
  yaw: number,
  active: boolean,
) {
  const { paint, sphere, cone, tunic, ring, cylinder, block } = studio;
  const silk = rgb(cloth[r.coat]),
    hair = rgb(hairDye[r.dye]),
    face = rgb(skin[r.skin]);
  const cycle = active ? time : 0;
  const lively = active && r.motion === 'lively',
    beat = sin(cycle * 2.8);
  const walking = pose === 'walk',
    flying = pose === 'fly',
    jump = pose === 'jump';
  const joy = jump || pose === 'happy' || pose === 'love' || pose === 'star';
  const lift = jump ? (lively ? max(0, sin(cycle * 4)) : 0.5) : 0;
  const step = walking ? sin(cycle * 6 + 0.9) : 0;
  const blink = active ? max(0, 1 - Math.abs((cycle % 4.3) - 3.9) * 11) : 0;
  studio.begin(
    blink,
    0.029 * sin(cycle * 1.6),
    pose === 'sleep' ? 5 : jump || pose === 'happy' ? 3 : joy ? 2 : 0,
    r.face ? rgb(cheeks[r.face]) : 0xffc9bf,
  );
  function ball(
    p: Frame,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    color: number,
    roll = 0,
  ) {
    paint(sphere, F(p, x, y, z, 0, 0, roll), a, b, c, color);
  }
  function rod(p: Frame, a: Vec, b: Vec, w: number, color: number, rect = false) {
    const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      len = Math.hypot(x, y, z);
    if (len < 0.01) return;
    const axis = F(
      p,
      a[0] + x / 2,
      a[1] + y / 2,
      a[2] + z / 2,
      Math.atan2(x, z),
      Math.acos(Math.min(1, Math.max(-1, y / len))),
    );
    paint(rect ? block : cylinder, axis, w, len / 2, w, color);
  }
  const root = F(
    identity,
    0,
    -7 - 63 * lift - (flying ? 23 * beat : 0),
    0,
    yaw + (lively ? 0.045 * sin(cycle * 1.4) : 0),
  );
  const B = F(root, 0, beat * 5, 0, step * 0.11, flying ? 0.12 : 0, step * 0.034);
  const head = F(
    B,
    0,
    -277 + beat * 3,
    0,
    active ? 0.07 * sin(cycle * 1.3) : 0,
    pose === 'sleep' ? -0.19 : 0.025 * beat,
    (pose === 'think' ? 0.14 : pose === 'wave' ? -0.075 : 0) + 0.027 * beat,
  );
  const short = [1, 5, 6].includes(r.outfit);
  for (const d of [-1, 1]) {
    const thigh = F(
      root,
      d * 83,
      208,
      0,
      0,
      0.47 * d * step + (flying || jump ? d * 0.35 : 0),
      -d * 0.04,
    );
    ball(thigh, 0, 100, 0, 72, 154, 76, ivory);
    const shin = F(
      thigh,
      0,
      174,
      0,
      0,
      -0.6 * max(0, -d * step) - (flying || jump ? (d > 0 ? 0.35 : 0.78) : 0),
    );
    paint(cylinder, F(shin, 0, 96, 0), 82, 94, 83, ivory);
    ball(shin, 0, 8, 0, 82, 67, 83, ivory);
    ball(shin, 0, 204, 30, 76, 45, 104, ivory);
    ball(shin, 0, 236, 29, 76, 18, 105, brown);
  }
  const length = short ? 347 : 510;
  paint(cylinder, F(B, 0, -53, 0), 94, 48, 92, silk);
  paint(tunic, F(B, 0, -62, 0), short ? 199 : 236, length, short ? 165 : 201, silk, 1);
  paint(ring, F(B, 0, length - 63, 0), short ? 199 : 236, 7, short ? 165 : 201, gold);
  ball(B, 0, length - 66, 0, short ? 197 : 232, 5, short ? 162 : 197, silk);
  if (pose === 'travel' || walking) {
    ball(B, 0, 100, -167, 162, 196, 94, 0xb96d38);
    ball(B, 0, 39, -203, 156, 101, 75, 0xd89149);
    for (const d of [-1, 1]) rod(B, [d * 80, -42, -140], [d * 138, 110, 53], 19, 0xbd753b);
  }
  if (r.accessory === 3 || r.accessory === 5) {
    const color = r.accessory === 3 ? 0xb56730 : 0xedcd96;
    rod(B, [112, -29, 108], [-136, 274, 155], 12, color);
    paint(block, F(B, -142, 291, 153, 0, 0, 0.14), 86, 77, 37, color);
    ball(B, -142, 280, 193, 19, 15, 6, gold);
  }
  if (r.accessory >= 6) {
    const color = [0xc73c47, 0x4d90b6, 0xeeb73b][r.accessory - 6];
    ball(B, 0, -30, 0, 175, 54, 152, color);
    ball(B, 116, 48, 125, 31, 108, 31, color, -0.2);
    ball(B, 82, 38, 141, 24, 76, 20, color, -0.09);
  }
  paint(sphere, head, 257, 222, 236, face, 3);
  if (r.hair) {
    const n = r.hair;
    ball(head, 0, -60, -46, 268, 186, 232, hair);
    for (const d of [-1, 1]) {
      ball(head, 233 * d, -55, 0, 46, n === 2 ? 169 : 110, 107, hair);
      if (n === 4) {
        // Lower the twin buns below the brim, like the illustrated version.
        const uncovered = r.hat === 1;
        ball(
          head,
          d * (uncovered ? 213 : 225),
          uncovered ? -175 : 103,
          -75,
          uncovered ? 106 : 72,
          uncovered ? 105 : 76,
          uncovered ? 106 : 77,
          hair,
        );
      }
      if ([3, 7, 8].includes(n)) {
        ball(head, d * 209, 59, -85, 70, n === 3 ? 174 : 272, 122, hair, -d * 0.14);
        if (n === 8)
          for (let j = 0; j < 3; j++)
            ball(head, d * (208 + j * 14), 36 + j * 84, -32, 81, 76, 76, hair);
      }
      if (n === 9)
        for (let j = 0; j < 6; j++)
          ball(head, d * (210 + sin(j) * 21), 50 + j * 51, -57, 55 - j * 3, 53, 53, hair);
    }
    if (n === 5 || (n === 6 && r.hat === 1))
      ball(head, 0, n === 5 ? -75 : -239, n === 5 ? -238 : -40, 115, n === 5 ? 192 : 95, 122, hair);
    if (n === 2)
      for (let k = -2; k <= 2; k++)
        ball(head, k * 68, -134, 165 - Math.abs(k) * 11, 62, 92, 61, hair);
    else {
      ball(head, -78, -149, 144, 158, 68, 83, hair, n === 10 ? 0.28 : -0.36);
      ball(head, 113, -132, 130, 115, 61, 81, hair, 0.56);
      if (n === 10) ball(head, 0, -208, 46, 140, 69, 111, hair, -0.34);
    }
  }
  const hat = F(head, 0, 24, -20, 0, 0.405, 0.014 * beat);
  if (r.hat === 0) {
    paint(cone, F(hat, 0, -426, 0), 429, 426, 429, 0xffe1ae, 2);
    paint(ring, hat, 423, 8, 423, 0xeac18c);
    ball(hat, 0, -425, 0, 13, 7, 13, 0xf6d6a7);
  } else if (r.hat === 2 || r.hat === 3) {
    const color = r.hat === 2 ? 0xe3b278 : silk;
    const cap = F(head, 0, -115, 0, 0, 0.14);
    paint(cylinder, F(cap, 0, -55, 0), 251, 86, 236, color);
    paint(cylinder, F(cap, 0, 0, 0), 254, 23, 239, r.hat === 2 ? brown : gold);
    ball(cap, 0, 24, 0, r.hat === 2 ? 363 : 322, 17, r.hat === 2 ? 339 : 304, color);
  } else if (r.hat > 3) {
    ball(head, 0, -145, 0, 257, 158, 240, r.hat === 4 ? silk : berry);
    paint(ring, F(head, 0, -104, 0), 258, 40, 232, ivory);
    ball(head, r.hat === 4 ? 0 : 194, r.hat === 4 ? -296 : -224, 12, 51, 51, 51, ivory);
  }
  if (r.accessory === 1 || r.accessory === 4) {
    for (const d of [-1, 1]) {
      const lens = F(head, 109 * d, 6, 227, d * 0.42, PI / 2);
      paint(ring, lens, 91, 9, 83, black);
      if (r.accessory === 4) paint(sphere, lens, 92, 19, 82, 0x17313d);
      rod(head, [192 * d, 0, 188], [257 * d, -17, -21], 8, black);
    }
    rod(head, [-28, 3, 259], [28, 3, 259], 7, black);
  }
  function flower(base: Frame) {
    for (let i = 0; i < 5; i++) {
      const a = PI * 0.4 * i;
      ball(base, 35 * sin(a), -35 * cos(a), 0, 23, 35, 17, 0xff7b86, a);
    }
    ball(base, 0, 0, 19, 22, 22, 14, gold);
  }
  if (r.accessory === 2) flower(F(head, 196, -65, 218, 0.42));
  function camera(p: Frame) {
    paint(block, p, 115, 74, 42, black);
    paint(block, F(p, 0, -68, 0), 112, 14, 44, 0xb7ae99);
    paint(cylinder, F(p, 0, 0, 70, 0, PI / 2), 60, 37, 60, 0x706858);
    paint(cylinder, F(p, 0, 0, 100, 0, PI / 2), 52, 16, 52, black);
    ball(p, 0, 0, 114, 39, 39, 8, 0x234859);
    ball(p, -17, -12, 122, 10, 10, 3, ivory);
  }
  function lantern(p: Frame) {
    rod(p, [0, -113, 0], [0, 129, 0], 7, brown);
    ball(p, 0, 0, 0, 83, 98, 83, berry);
    for (const d of [-1, 1]) paint(cylinder, F(p, 0, 90 * d, 0), 37, 9, 37, gold);
    ball(p, 0, 137, 0, 12, 36, 12, gold);
    for (let i = 0; i < 4; i++)
      paint(ring, F(p, 0, 0, 0, (i * PI) / 4, PI / 2), 83, 2, 98, 0xf4aa4e);
  }
  // A two-handed action temporarily puts away a selected handheld accessory.
  const held = [
    'camera',
    'map',
    'love',
    'star',
    'book',
    'phone',
    'coffee',
    'coconut',
    'pho',
    'banhmi',
    'lotus',
    'guitar',
    'laptop',
    'kite',
  ].includes(pose);
  const prop = held ? 0 : pose === 'flag' ? 4 : pose === 'lantern' ? 2 : r.prop;
  const rhythm = sin(cycle * 7);
  const cup = pose === 'coconut' || pose === 'coffee';
  for (const d of [-1, 1]) {
    const wave = d === 1 && pose === 'wave',
      raised = jump || flying || pose === 'happy';
    const a: Vec = [d * 112, -4, 0];
    let elbow: Vec = [d * 199, 115, -20],
      wrist: Vec = [d * 239, 260, 62];
    if (wave) {
      elbow = [263, 33, 80];
      wrist = [344 + 38 * sin(cycle * 8), -106 + 16 * beat, 172];
    }
    if (raised) {
      elbow = [d * 239, 12, 40];
      wrist = [d * 365, (flying ? 6 : -105) + 28 * beat, 103];
    }
    if (walking) {
      elbow = [d * 190, 115, -step * d * 90];
      wrist = [d * 205, 218, 67 - step * d * 181];
    }
    if (pose === 'think' && d === -1) {
      elbow = [-176, 94, 114];
      wrist = [-44, -54, 227];
    }
    if (pose === 'point' && d === -1) {
      elbow = [-247, 19, 32];
      wrist = [-396, -12, 68];
    }
    if (held) {
      elbow = [d * 205, 118, 83];
      wrist = [d * (pose === 'phone' ? 92 : 151), 114, 232];
    }
    if (cup) wrist = [d * 104, 73 - 18 * beat, 255];
    if (pose === 'guitar') wrist = d < 0 ? [-55, 160 + rhythm * 30, 355] : [199, 57, 242];
    if (pose === 'pho') wrist = d < 0 ? [-177, 143, 264] : [196, 48 - 25 * beat, 280];
    if (pose === 'kite') wrist = d < 0 ? [-244, 10, 178] : [100, 130, 240];
    if (pose === 'lotus') wrist = [d * 93, 132, 232];
    if (prop && d === -1) {
      elbow = [-208, 87, 79];
      wrist = [-261, 93, 195];
      const p = F(B, ...wrist);
      if (prop === 1)
        for (let i = -3; i <= 3; i++)
          ball(F(p, 0, 0, 0, 0, 0, i * 0.29), 0, -94, 0, 23, 100, 11, i % 2 ? gold : ivory);
      if (prop === 2) lantern(F(p, 0, 132, 0, 0, 0, 0.09 * beat));
      if (prop === 3) {
        rod(p, [0, 5, 0], [0, -150, 0], 8, gold);
        flower(F(p, 0, -155, 0));
      }
      if (prop === 4) {
        rod(p, [0, 80, 0], [0, -266, 0], 8, brown);
        paint(block, F(p, -96, -205, 0), 96, 60, 6, berry);
        for (const side of [-1, 1])
          paint(studio.star, F(p, -96, -205, 7 * side), 35, 35, 1, 0xffdd2a);
      }
      if (prop === 5) camera(F(p, -18, 78, 22));
    }
    ball(B, ...a, 63, 59, 64, silk);
    rod(B, a, elbow, 60, silk);
    ball(B, ...elbow, 62, 62, 62, silk);
    const at = (t: number): Vec => [
      elbow[0] + (wrist[0] - elbow[0]) * t,
      elbow[1] + (wrist[1] - elbow[1]) * t,
      elbow[2] + (wrist[2] - elbow[2]) * t,
    ];
    rod(B, elbow, at(0.79), 64, silk);
    rod(B, at(0.64), at(0.71), 66, gold);
    rod(B, at(0.76), at(0.78), 65, gold);
    ball(B, ...wrist, 49, 55, 48, ivory);
    ball(B, wrist[0] - d * 34, wrist[1] - 15, wrist[2] + 17, 22, 27, 21, ivory);
  }
  if (held) {
    const p = F(B, 0, 95 + beat * 6, 228, 0, -0.07, 0.024 * beat);
    if (pose === 'camera') camera(p);
    if (pose === 'map' || pose === 'book') {
      for (const d of [-1, 1]) {
        const page = F(p, d * 63, 0, 0, d * 0.22);
        paint(block, page, 64, 82, 6, pose === 'map' ? 0xe3d09c : 0xb12920);
        for (let j = -1; j <= 1; j++) paint(block, F(page, j * 37, 0, 8), 4, 82, 2, ivory);
        for (let j = -1; j <= 1; j++) paint(block, F(page, 0, j * 43, 8), 64, 4, 2, ivory);
      }
      ball(p, 37, -17, 14, 21, 22, 9, berry);
      ball(p, 37, -16, 22, 8, 8, 3, ivory);
    }
    if (pose === 'love') {
      for (const d of [-1, 1]) ball(p, 42 * d, 0, 18, 68, 115, 64, 0xf24f53, d * 0.65);
    }
    if (pose === 'star') {
      for (let j = 0; j < 5; j++)
        ball(F(p, 0, 0, 0, 0, 0, j * PI * 0.4), 0, -57, 0, 50, 83, 48, gold);
      ball(p, 0, 0, 0, 83, 83, 58, gold);
    }
    if (pose === 'phone') paint(block, p, 63, 106, 11, black);
    if (cup) {
      const glass = F(B, 0, 70 - 18 * beat, 254);
      if (pose === 'coconut') {
        ball(glass, 0, 12, 0, 98, 105, 97, 0x80a844);
        ball(glass, 0, -63, 0, 74, 29, 74, ivory);
      } else {
        paint(cylinder, glass, 78, 92, 78, 0x754125);
        paint(cylinder, F(glass, 0, 56, 0), 80, 35, 80, 0xe7b674);
        paint(ring, F(glass, 0, -90, 0), 78, 7, 78, ivory);
        for (let i = -1; i <= 1; i++)
          paint(block, F(glass, i * 36, -94, i * 14, 0.38), 15, 16, 15, 0xffeac4);
      }
      rod(glass, [27, -57, 0], [56, -176, 0], 7, 0x308071);
      rod(glass, [56, -176, 0], [2, -193, -12], 7, 0x308071);
    }
    if (pose === 'pho') {
      const bowl = F(B, 0, 143, 262, 0, -0.28);
      ball(bowl, 0, 0, 0, 165, 94, 151, 0xe9f0ef);
      paint(cylinder, F(bowl, 0, -34, 0), 165, 30, 155, ivory);
      paint(ring, F(bowl, 0, -57, 0), 165, 7, 155, 0x458989);
      ball(bowl, 0, -66, 0, 151, 9, 139, 0xc4773e);
      for (let i = -2; i <= 2; i++) {
        ball(bowl, i * 44, -77, 33 * sin(i * 2), 26, 9, 20, i % 2 ? 0x43874c : 0xfed792);
        paint(ring, F(bowl, i * 30, -81, i * 14), 34, 4, 26, ivory);
      }
      for (const i of [-1, 1])
        rod(B, [48 + i * 9, 98, 293], [270 + i * 13, -11 - 27 * beat, 276], 6, brown);
    }
    if (pose === 'banhmi') {
      ball(p, 0, 0, 31, 170, 65, 68, 0xdb8727, -0.14);
      ball(p, 0, 10, 80, 143, 21, 35, 0x618940, -0.14);
      ball(p, 0, -23, 49, 162, 52, 57, 0xf8ad43, -0.14);
      for (let i = -1; i <= 1; i++) ball(p, i * 65, -40 - i * 9, 97, 10, 28, 6, ivory, 0.58);
    }
    if (pose === 'lotus') {
      ball(p, 0, 52, 0, 131, 21, 88, 0x46925f);
      for (let i = -2; i <= 2; i++)
        ball(
          p,
          35 * i,
          -12,
          21 - Math.abs(i) * 13,
          36,
          82,
          39,
          i % 2 ? 0xf7808f : 0xffb3c7,
          i * 0.42,
        );
      for (let i = -1; i <= 1; i++) ball(p, 29 * i, 17, 58, 32, 44, 26, 0xff7290, i * 0.56);
    }
    if (pose === 'laptop') {
      paint(block, F(p, 0, 69, -14), 167, 11, 103, 0x445e61);
      paint(block, F(p, 0, -30, 84, 0, -0.08), 167, 99, 10, 0x73989c);
      ball(p, 0, -30, 96, 26, 26, 5, ivory);
    }
    if (pose === 'guitar') {
      const instrument = F(B, -26, 141, 265, 0, 0, -0.38);
      ball(instrument, -103, 0, 0, 113, 127, 52, 0xb56222);
      ball(instrument, 11, 0, 0, 95, 93, 49, 0xe19a49);
      paint(block, F(instrument, 160, 0, 3), 143, 22, 17, brown);
      paint(block, F(instrument, 312, 0, 5), 40, 33, 16, 0xa86a3f);
      ball(instrument, -15, 0, 51, 50, 50, 6, brown);
      for (let i = -1; i <= 1; i++) rod(instrument, [-116, i * 9, 57], [332, i * 9, 22], 2, ivory);
    }
    if (pose === 'kite') {
      const kite = F(B, -344, -170 + beat * 17, 240, 0, 0, -0.25 + 0.1 * beat);
      rod(B, [-244, 10, 178], [-344, -170 + beat * 17, 240], 3, brown);
      paint(block, F(kite, 0, 0, 0, 0, 0, PI / 4), 75, 75, 6, berry);
      for (const d of [-1, 1]) ball(kite, 35 * d, 0, 9, 24, 48, 6, gold, d * 0.6);
      rod(kite, [0, 97, 0], [-70, 221, 0], 5, berry);
      ball(kite, -54, 190, 0, 33, 10, 9, gold, 0.4);
    }
  }
}

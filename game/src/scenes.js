// Bright daylight illustrated scene painters for all 6 districts (12 scenes, 120 authored differences).
// Both panels derive from ONE deterministic scene definition; reflection applies only authored differences.

import { SCENE_H, SCENE_W, diffValue } from './differences.js';

const INK = '#232736';

// ---- Compact Vector Illustration Primitives ----

function fs(ctx, fill, lw = 2.4, stroke = INK) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw > 0) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

function box(ctx, x, y, w, h, r, fill, lw = 2.4, stroke = INK) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
  fs(ctx, fill, lw, stroke);
}

function circ(ctx, x, y, r, fill, lw = 2.4, stroke = INK) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  fs(ctx, fill, lw, stroke);
}

function ell(ctx, x, y, rx, ry, fill, lw = 2.4, rot = 0, stroke = INK) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  fs(ctx, fill, lw, stroke);
}

function poly(ctx, pts, fill, lw = 2.4, stroke = INK) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  fs(ctx, fill, lw, stroke);
}

function seg(ctx, x1, y1, x2, y2, lw = 3, stroke = INK) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = lw;
  ctx.strokeStyle = stroke;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawSky(ctx, top, mid, bot, sunX = 480, sunY = 78, sunR = 34) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H * 0.72);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);

  const halo = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3.8);
  halo.addColorStop(0, 'rgba(255,252,224,0.95)');
  halo.addColorStop(0.35, 'rgba(255,236,153,0.4)');
  halo.addColorStop(1, 'rgba(255,236,153,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 3.8, 0, Math.PI * 2);
  ctx.fill();
  circ(ctx, sunX, sunY, sunR, '#FFF7B2', 0);
}

function drawCloud(ctx, x, y, sc = 1, tall = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.beginPath();
  const puffs = tall
    ? [[-22, 8, 18], [0, -14, 28], [24, 6, 19], [0, 12, 22]]
    : [[-30, 8, 17], [-8, -4, 23], [18, -2, 20], [36, 9, 15]];
  for (const [px, py, r] of puffs) ctx.arc(px, py, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fill();
  ctx.restore();
}

function drawShadow(ctx, x, y, rx, ry, a = 0.16) {
  ell(ctx, x, y, rx, ry, `rgba(30,41,59,${a})`, 0);
}

function drawClock(ctx, x, y, r, timeStr, rim = '#D97706') {
  ctx.save();
  ctx.translate(x, y);
  circ(ctx, 0, 0, r + 5, rim, 2.5);
  circ(ctx, 0, 0, r, '#FFFDF5', 2);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inn = i % 3 === 0 ? r * 0.72 : r * 0.83;
    seg(ctx, Math.cos(a) * inn, Math.sin(a) * inn, Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, i % 3 === 0 ? 3 : 1.5);
  }
  const [hh, mm] = timeStr.split(':').map(Number);
  const ha = (((hh % 12) + mm / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const ma = (mm / 60) * Math.PI * 2 - Math.PI / 2;
  seg(ctx, 0, 0, Math.cos(ha) * r * 0.52, Math.sin(ha) * r * 0.52, 4.2, '#1E293B');
  seg(ctx, 0, 0, Math.cos(ma) * r * 0.78, Math.sin(ma) * r * 0.78, 3, '#DC2626');
  circ(ctx, 0, 0, 3.8, '#1E293B', 0);
  ctx.restore();
}

function drawAwning(ctx, x, y, w, h, col, alt = '#FFFBEB', stripes = 7, scallop = true) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i += 1) {
    const sx = x + i * sw;
    ctx.beginPath();
    ctx.moveTo(sx + (i / stripes) * 8 - 4, y);
    ctx.lineTo(sx + sw + ((i + 1) / stripes) * 8 - 4, y);
    ctx.lineTo(sx + sw, y + h);
    if (scallop) ctx.arc(sx + sw / 2, y + h, sw / 2, 0, Math.PI, false);
    else ctx.lineTo(sx, y + h);
    ctx.closePath();
    fs(ctx, i % 2 === 0 ? col : alt, 2);
  }
}

function drawCat(ctx, x, y, body = '#F97316', stripe = '#C2410C', sc = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.beginPath();
  ctx.moveTo(18, 12);
  ctx.quadraticCurveTo(38, 10, 34, -10);
  ctx.quadraticCurveTo(32, -20, 22, -16);
  ctx.lineWidth = 7; ctx.strokeStyle = body; ctx.lineCap = 'round'; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  ell(ctx, 0, 4, 21, 18, body, 2.4);
  ell(ctx, -4, 8, 9, 10, '#FFF7ED', 0);
  circ(ctx, -4, -18, 15, body, 2.4);
  for (const d of [-1, 1]) poly(ctx, [[-4 + d * 5, -30], [-4 + d * 14, -40], [-4 + d * 15, -23]], body, 2.2);
  for (const ox of [-9, -4, 1]) seg(ctx, ox, -31, ox, -25, 2.2, stripe);
  circ(ctx, -9, -18, 2.3, '#1E293B', 0);
  circ(ctx, 1, -18, 2.3, '#1E293B', 0);
  poly(ctx, [[-6, -13], [-2, -13], [-4, -10]], '#FB7185', 0);
  ctx.restore();
}

function drawBird(ctx, x, y, col = '#FFFFFF', wing = '#94A3B8', sc = 1, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc * flip, sc);
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.quadraticCurveTo(-4, -22, 6, -4);
  ctx.quadraticCurveTo(18, -18, 26, -6);
  ctx.quadraticCurveTo(14, 4, 4, 6);
  ctx.quadraticCurveTo(-8, 10, -22, -4);
  fs(ctx, col, 2.2);
  ctx.beginPath();
  ctx.moveTo(-12, -2);
  ctx.quadraticCurveTo(-2, -14, 8, -2);
  ctx.strokeStyle = wing; ctx.lineWidth = 2.4; ctx.stroke();
  poly(ctx, [[22, -6], [30, -3], [22, 0]], '#F59E0B', 1.6);
  ctx.restore();
}

function drawStar(ctx, x, y, rOut, rIn, pts, fill) {
  const arr = [];
  for (let i = 0; i < pts * 2; i += 1) {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = (i * Math.PI) / pts - Math.PI / 2;
    arr.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  poly(ctx, arr, fill, 2.2);
}

function drawGear(ctx, x, y, r, teeth, fill = '#F59E0B') {
  ctx.save();
  ctx.translate(x, y);
  const arr = [];
  for (let i = 0; i < teeth * 2; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.74;
    const a = (i / (teeth * 2)) * Math.PI * 2;
    arr.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  poly(ctx, arr, fill, 2.4);
  circ(ctx, 0, 0, r * 0.36, '#FEF3C7', 2);
  ctx.restore();
}

function drawPine(ctx, x, y, w, h, snow = true, rounded = false) {
  ctx.save();
  ctx.translate(x, y);
  box(ctx, -w * 0.14, 0, w * 0.28, h * 0.24, 3, '#7C4A2D', 2);
  if (rounded) {
    circ(ctx, 0, -h * 0.35, w * 0.44, '#15803D', 2.4);
    circ(ctx, 0, -h * 0.65, w * 0.32, '#16A34A', 2.4);
    if (snow) {
      ctx.beginPath();
      ctx.arc(0, -h * 0.72, w * 0.26, Math.PI, 0);
      fs(ctx, '#FFFFFF', 2);
    }
  } else {
    for (let t = 0; t < 3; t += 1) {
      const ty = -t * h * 0.26;
      const tw = w * (0.55 - t * 0.11);
      const th = h * 0.42;
      poly(ctx, [[0, ty - th], [tw, ty], [-tw, ty]], t === 2 ? '#16A34A' : '#15803D', 2.3);
      if (snow) {
        ctx.beginPath();
        ctx.moveTo(0, ty - th);
        ctx.lineTo(tw * 0.52, ty - th * 0.45);
        ctx.quadraticCurveTo(0, ty - th * 0.32, -tw * 0.52, ty - th * 0.45);
        ctx.closePath();
        fs(ctx, '#FFFFFF', 1.8);
      }
    }
  }
  ctx.restore();
}

// ---- DISTRICT 1: MORNING MARKET ----

function drawMarket1(ctx, side, dm) {
  drawSky(ctx, '#5DC2FF', '#B5E8FF', '#FFF3C4', 110, 74, 34);
  drawCloud(ctx, 210, 68, 0.85);
  drawCloud(ctx, 515, 76, 0.9);
  ctx.fillStyle = '#FDBA74';
  ctx.fillRect(0, 175, SCENE_W, 170);

  // Central clock tower & side villas
  box(ctx, 250, 56, 100, 260, 8, '#FFF4D6', 2.6);
  poly(ctx, [[240, 62], [300, 18], [360, 62]], '#D9534F', 2.6);
  drawClock(ctx, 300, 118, 30, diffValue(dm, 'mm1_clock', side), '#F59E0B');

  box(ctx, 18, 128, 224, 200, 6, '#FFE5B4', 2.4);
  box(ctx, 358, 134, 224, 194, 6, '#FFD8A8', 2.4);
  for (const bx of [58, 146, 396, 488]) {
    box(ctx, bx, 152, 42, 54, 20, '#38BDF8', 2);
    seg(ctx, bx + 21, 152, bx + 21, 206, 2, '#FFFBEB');
    seg(ctx, bx, 182, bx + 42, 182, 2, '#FFFBEB');
  }

  // Sunlit cobblestone plaza
  const fl = ctx.createLinearGradient(0, 315, 0, SCENE_H);
  fl.addColorStop(0, '#FDE68A');
  fl.addColorStop(1, '#F5CBA7');
  ctx.fillStyle = fl;
  ctx.fillRect(0, 315, SCENE_W, SCENE_H - 315);
  for (let r = 0; r < 7; r += 1) seg(ctx, 0, 335 + r * 32, SCENE_W, 335 + r * 32, 1.6, 'rgba(180,120,60,0.25)');

  // Diff mm1_bird (move)
  const bo = diffValue(dm, 'mm1_bird', side);
  drawBird(ctx, 86 + bo.dx, 108 + bo.dy, '#FFFFFF', '#64748B', 1.15);

  // Diff mm1_flag (added festival banner)
  if (diffValue(dm, 'mm1_flag', side)) {
    seg(ctx, 432, 175, 432, 76, 5, '#78350F');
    poly(ctx, [[434, 80], [526, 104], [498, 122], [526, 142], [434, 156]], '#D946EF', 2.6);
    drawStar(ctx, 472, 118, 14, 6, 5, '#FACC15');
  }

  // Left market stall + Diff mm1_awning (colour crimson vs cobalt!)
  drawShadow(ctx, 142, 362, 118, 18);
  box(ctx, 44, 240, 198, 118, 6, '#FFF7ED', 2.4);
  box(ctx, 34, 296, 218, 64, 6, '#B45309', 2.4);
  box(ctx, 44, 306, 198, 44, 4, '#D97706', 2);
  ['#EF4444', '#FACC15', '#22C55E', '#FB923C'].forEach((c, i) => {
    for (let j = 0; j < 3; j += 1) circ(ctx, 66 + i * 48 + (j - 1) * 10, 290 - (j === 1 ? 8 : 0), 10, c, 2);
  });
  drawAwning(ctx, 28, 186, 232, 54, diffValue(dm, 'mm1_awning', side), '#FFFBEB', 7, true);

  // Right flower stall + Diff mm1_umbrella (colour)
  drawShadow(ctx, 462, 362, 104, 18);
  seg(ctx, 462, 248, 462, 355, 6, '#78350F');
  ctx.beginPath(); ctx.arc(462, 266, 76, Math.PI, 0); ctx.closePath();
  fs(ctx, diffValue(dm, 'mm1_umbrella', side), 2.6);
  for (const ox of [-38, 0, 38]) {
    ctx.beginPath(); ctx.moveTo(462, 190); ctx.quadraticCurveTo(462 + ox, 224, 462 + ox * 1.4, 266);
    ctx.strokeStyle = '#FFFBEB'; ctx.lineWidth = 3; ctx.stroke();
  }
  box(ctx, 388, 308, 148, 52, 6, '#92400E', 2.4);
  for (let i = 0; i < 5; i += 1) circ(ctx, 406 + i * 28, 300, 12, i % 2 === 0 ? '#FB7185' : '#FDE047', 2);

  // Central stone fountain + Diff mm1_fountain (shape arch vs star)
  drawShadow(ctx, 300, 424, 78, 18);
  ell(ctx, 300, 412, 72, 24, '#CBD5E1', 2.6);
  ell(ctx, 300, 408, 58, 16, '#38BDF8', 2);
  box(ctx, 284, 362, 32, 46, 6, '#E2E8F0', 2.2);
  if (diffValue(dm, 'mm1_fountain', side) === 'arch') {
    ctx.beginPath(); ctx.arc(300, 358, 26, Math.PI, 0); ctx.lineTo(326, 370); ctx.lineTo(274, 370); ctx.closePath();
    fs(ctx, '#F1F5F9', 2.4);
    ctx.beginPath(); ctx.arc(300, 358, 12, Math.PI, 0); fs(ctx, '#38BDF8', 2);
  } else {
    drawStar(ctx, 300, 356, 30, 13, 6, '#FDE047');
  }

  // Left crate + Diff mm1_cat (missing ginger cat!)
  drawShadow(ctx, 160, 512, 72, 14);
  box(ctx, 98, 458, 124, 54, 6, '#C27803', 2.6);
  seg(ctx, 98, 476, 222, 476, 2); seg(ctx, 98, 494, 222, 494, 2);
  if (diffValue(dm, 'mm1_cat', side)) drawCat(ctx, 162, 444, '#F97316', '#9A3412', 1.25);

  // Right citrus basket + Diff mm1_basket (colour)
  drawShadow(ctx, 446, 512, 62, 14);
  const fc = diffValue(dm, 'mm1_basket', side);
  for (const [fx, fy] of [[-24, -18], [0, -24], [24, -18], [-12, -8], [14, -8]]) circ(ctx, 446 + fx, 464 + fy, 15, fc, 2.2);
  poly(ctx, [[394, 462], [498, 462], [482, 512], [410, 512]], '#D97706', 2.6);
  seg(ctx, 400, 480, 492, 480, 2, '#92400E'); seg(ctx, 405, 496, 487, 496, 2, '#92400E');
}

function drawMarket2(ctx, side, dm) {
  drawSky(ctx, '#60C5FF', '#BAE6FD', '#FEF3C7', 485, 76, 32);
  drawCloud(ctx, 140, 72, 0.9);
  box(ctx, 24, 108, 220, 250, 8, '#FFF1D0', 2.6);
  box(ctx, 356, 118, 220, 240, 8, '#FFE4C4', 2.6);
  box(ctx, 244, 134, 112, 224, 6, '#FDE68A', 2.4);
  poly(ctx, [[234, 138], [300, 96], [366, 138]], '#C2410C', 2.6);

  if (diffValue(dm, 'mm2_rooster', side)) {
    seg(ctx, 300, 100, 300, 72, 3);
    ell(ctx, 298, 76, 14, 9, '#EF4444', 2.2, -0.2);
    circ(ctx, 310, 70, 7, '#F59E0B', 2.2);
  }
  ctx.fillStyle = '#F3D5B5'; ctx.fillRect(0, 354, SCENE_W, SCENE_H - 354);
  seg(ctx, 0, 354, SCENE_W, 354, 2.6);

  seg(ctx, 86, 140, 192, 140, 4);
  box(ctx, 102, 142, 86, 44, 12, diffValue(dm, 'mm2_sign', side), 2.6);
  ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('BAKERY', 145, 171);

  box(ctx, 114, 240, 56, 58, 6, '#38BDF8', 2.4);
  if (diffValue(dm, 'mm2_shutter', side) === 'open') {
    box(ctx, 88, 240, 24, 58, 4, '#15803D', 2.2);
    box(ctx, 172, 240, 24, 58, 4, '#15803D', 2.2);
  } else {
    box(ctx, 114, 240, 28, 58, 4, '#15803D', 2.2);
    box(ctx, 142, 240, 28, 58, 4, '#15803D', 2.2);
  }

  drawAwning(ctx, 360, 192, 180, 48, '#0D9488', '#FFFBEB', 6, diffValue(dm, 'mm2_awning', side) === 'scallops');

  const lo = diffValue(dm, 'mm2_lamp', side);
  seg(ctx, 300, 144, 300, 235 + lo.dy, 3);
  box(ctx, 284, 224 + lo.dy, 32, 34, 10, '#FACC15', 2.4);

  drawShadow(ctx, 308, 456, 60, 14);
  seg(ctx, 308, 378, 308, 456, 5);
  ctx.beginPath(); ctx.arc(308, 396, 62, Math.PI, 0); ctx.closePath();
  fs(ctx, diffValue(dm, 'mm2_teapot', side), 2.6);
  box(ctx, 266, 424, 84, 14, 6, '#FFFFFF', 2.2);

  drawShadow(ctx, 155, 496, 86, 14);
  box(ctx, 76, 374, 154, 68, 8, '#F59E0B', 2.6);
  box(ctx, 90, 354, 126, 24, 6, '#FEF3C7', 2.2);
  const wm = diffValue(dm, 'mm2_wheel', side);
  circ(ctx, 162, 448, 34, wm === 'solid' ? '#92400E' : '#FFF7ED', 4);
  if (wm === 'spokes') {
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      seg(ctx, 162, 448, 162 + Math.cos(a) * 32, 448 + Math.sin(a) * 32, 3, '#92400E');
    }
  }
  circ(ctx, 162, 448, 8, '#FACC15', 2);

  box(ctx, 476, 444, 72, 48, 8, '#D97706', 2.4);
  if (diffValue(dm, 'mm2_dog', side)) {
    ell(ctx, 428, 470, 24, 16, '#FFFFFF', 2.4);
    circ(ctx, 410, 452, 14, '#FFFFFF', 2.4);
    ell(ctx, 402, 454, 6, 11, '#475569', 2, 0.2);
    circ(ctx, 434, 468, 6, '#475569', 0);
  }
}

// ---- DISTRICT 2: NOON HARBOR ----

function drawHarbor1(ctx, side, dm) {
  drawSky(ctx, '#29B6F6', '#81D4FA', '#E1F5FE', 260, 80, 30);
  if (diffValue(dm, 'nh1_sun', side) === 'rays') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      seg(ctx, 260 + Math.cos(a) * 38, 80 + Math.sin(a) * 38, 260 + Math.cos(a) * 52, 80 + Math.sin(a) * 52, 4, '#FACC15');
    }
  } else {
    circ(ctx, 260, 80, 44, null, 4, '#FACC15');
  }

  drawCloud(ctx, 410, 68, 0.85);
  if (diffValue(dm, 'nh1_gull', side)) drawBird(ctx, 495, 122, '#FFFFFF', '#0284C7', 1.25);

  ctx.beginPath(); ctx.moveTo(0, 290); ctx.quadraticCurveTo(110, 230, 225, 290); ctx.closePath();
  fs(ctx, '#4ADE80', 2.4);

  const sea = ctx.createLinearGradient(0, 286, 0, SCENE_H);
  sea.addColorStop(0, '#0EA5E9'); sea.addColorStop(1, '#0369A1');
  ctx.fillStyle = sea; ctx.fillRect(0, 286, SCENE_W, SCENE_H - 286);
  for (let i = 0; i < 7; i += 1) seg(ctx, 40 + ((i * 93) % 480), 310 + i * 26, 98 + ((i * 93) % 480), 310 + i * 26, 2.5, 'rgba(255,255,255,0.48)');

  // Lighthouse
  const lhc = diffValue(dm, 'nh1_lighthouse', side);
  const lhPts = [[76, 280], [92, 124], [132, 124], [148, 280]];
  poly(ctx, lhPts, '#FFFFFF', 2.6);
  ctx.save(); ctx.clip(); ctx.fillStyle = lhc;
  ctx.fillRect(60, 148, 100, 32); ctx.fillRect(60, 212, 100, 34); ctx.restore();
  poly(ctx, lhPts, null, 2.6);
  box(ctx, 90, 96, 44, 28, 4, '#FEF08A', 2.4);
  poly(ctx, [[84, 98], [112, 68], [140, 98]], lhc, 2.4);

  // Sailboat
  seg(ctx, 345, 142, 345, 336, 5, '#78350F');
  const fPts = diffValue(dm, 'nh1_flag', side) === 'triangle'
    ? [[345, 138], [392, 150], [345, 164]]
    : [[345, 138], [392, 138], [376, 151], [392, 164], [345, 164]];
  poly(ctx, fPts, '#EF4444', 2.2);
  poly(ctx, [[342, 168], [342, 324], [256, 324]], diffValue(dm, 'nh1_sail', side), 2.6);
  poly(ctx, [[350, 186], [418, 320], [350, 320]], '#FFFFFF', 2.4);
  poly(ctx, [[240, 332], [442, 332], [416, 376], [264, 376]], '#1E3A8A', 2.6);
  const pc = diffValue(dm, 'nh1_porthole', side);
  for (let i = 0; i < pc; i += 1) circ(ctx, (pc === 3 ? 304 : 318) + i * 32, 355, 8.5, '#FEF08A', 2.2);

  if (diffValue(dm, 'nh1_buoy', side)) {
    ctx.beginPath(); ctx.arc(185, 392, 22, Math.PI, 0); ctx.closePath(); fs(ctx, '#EF4444', 2.4);
    box(ctx, 175, 364, 20, 22, 4, '#FFFFFF', 2.2);
    circ(ctx, 185, 360, 6, '#FACC15', 2);
  }

  box(ctx, 0, 444, SCENE_W, 108, 0, '#B45309', 2.6);
  for (let px = 44; px < SCENE_W; px += 64) seg(ctx, px, 444, px, SCENE_H, 2, '#78350F');
  for (const bx of [424, 478, 536]) box(ctx, bx - 12, 412, 24, 40, 6, '#92400E', 2.4);

  const po = diffValue(dm, 'nh1_pelican', side);
  const px = 478 + po.dx; const py = 398 + po.dy;
  ell(ctx, px, py + 2, 18, 13, '#FFFFFF', 2.4);
  circ(ctx, px - 8, py - 14, 10, '#FFFFFF', 2.4);
  poly(ctx, [[px - 16, py - 16], [px - 36, py - 12], [px - 14, py - 7]], '#F59E0B', 2.2);

  box(ctx, 84, 444, 68, 72, 10, '#78350F', 2.6);
  ell(ctx, 118, 454, 34, 14, diffValue(dm, 'nh1_barrel', side), 2.4);
}

function drawHarbor2(ctx, side, dm) {
  drawSky(ctx, '#38BDF8', '#93C5FD', '#E0F2FE', 505, 78, 30);
  drawCloud(ctx, 120, 92, 1.05, diffValue(dm, 'nh2_cloud', side) === 'tall');

  if (diffValue(dm, 'nh2_kite', side)) {
    poly(ctx, [[332, 74], [356, 102], [332, 134], [308, 102]], '#F43F5E', 2.4);
    ctx.beginPath(); ctx.moveTo(332, 134); ctx.quadraticCurveTo(314, 158, 344, 176);
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 3; ctx.stroke();
  }

  const sea = ctx.createLinearGradient(0, 270, 0, SCENE_H);
  sea.addColorStop(0, '#0284C7'); sea.addColorStop(1, '#0EA5E9');
  ctx.fillStyle = sea; ctx.fillRect(0, 270, SCENE_W, SCENE_H - 270);

  // Crane
  seg(ctx, 548, 360, 548, 128, 9, '#D97706');
  seg(ctx, 548, 128, 446, 128, 9, '#D97706');
  seg(ctx, 482, 128, 482, 174, 2.5);
  if (diffValue(dm, 'nh2_crane', side) === 'crate') box(ctx, 456, 174, 52, 42, 4, '#F59E0B', 2.4);
  else ell(ctx, 482, 195, 28, 22, '#EC4899', 2.4);

  // Ferry
  const fc = diffValue(dm, 'nh2_ferry', side);
  box(ctx, 182, 186, 36, 48, 4, fc, 2.4);
  box(ctx, 114, 230, 174, 54, 10, '#FFFFFF', 2.6);
  for (let i = 0; i < 4; i += 1) box(ctx, 128 + i * 38, 242, 26, 22, 4, '#38BDF8', 2);
  poly(ctx, [[76, 284], [318, 284], [290, 354], [100, 354]], '#1E293B', 2.6);
  ctx.fillStyle = fc; ctx.fillRect(88, 288, 218, 18);
  ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(diffValue(dm, 'nh2_number', side), 208, 338);

  // Dinghy
  poly(ctx, [[432, 240], [432, 342], [372, 342]], diffValue(dm, 'nh2_dinghy', side), 2.4);
  poly(ctx, [[368, 346], [486, 346], [468, 376], [384, 376]], '#FFFFFF', 2.4);

  box(ctx, 0, 416, SCENE_W, 134, 0, '#E2E8F0', 2.6);
  box(ctx, 0, 416, SCENE_W, 18, 0, '#94A3B8', 2.2);

  const ao = diffValue(dm, 'nh2_anchor', side);
  const ax = 108 + ao.dx; const ay = 448 + ao.dy;
  seg(ctx, ax, ay - 24, ax, ay + 24, 6, '#334155');
  seg(ctx, ax - 16, ay - 12, ax + 16, ay - 12, 6, '#334155');
  ctx.beginPath(); ctx.arc(ax, ay + 12, 22, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#334155'; ctx.lineWidth = 6; ctx.stroke();

  if (diffValue(dm, 'nh2_lifering', side)) {
    circ(ctx, 365, 452, 26, '#F97316', 2.6);
    circ(ctx, 365, 452, 12, '#E2E8F0', 2.2);
  }
  poly(ctx, [[492, 444], [538, 444], [530, 492], [500, 492]], diffValue(dm, 'nh2_bucket', side), 2.4);
}

// ---- DISTRICT 3: GLASS GARDEN ----

function drawGarden1(ctx, side, dm) {
  drawSky(ctx, '#34D399', '#A7F3D0', '#FEFCE8', 300, 82, 34);

  // Glass conservatory dome + iron arches
  ctx.beginPath(); ctx.arc(300, 250, 240, Math.PI, 0); ctx.lineTo(540, 360); ctx.lineTo(60, 360); ctx.closePath();
  fs(ctx, 'rgba(236,253,245,0.78)', 3, '#065F46');
  for (const rx of [150, 225, 300, 375, 450]) {
    ctx.beginPath(); ctx.moveTo(rx, 360); ctx.quadraticCurveTo(300 + (rx - 300) * 0.65, 90, 300, 12);
    ctx.strokeStyle = '#047857'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(300, 250, 172, Math.PI, 0);
  ctx.strokeStyle = 'rgba(4,120,87,0.38)'; ctx.lineWidth = 2.4; ctx.stroke();

  if (diffValue(dm, 'gg1_finial', side) === 'spire') poly(ctx, [[300, 44], [318, 102], [282, 102]], '#F59E0B', 2.4);
  else circ(ctx, 300, 82, 22, '#FACC15', 2.4);

  circ(ctx, 396, 152, 24, '#FEF08A', 2.4);
  if (diffValue(dm, 'gg1_rosette', side) === 'sun') drawStar(ctx, 396, 152, 18, 8, 8, '#F97316');
  else ell(ctx, 396, 152, 16, 9, '#10B981', 2, -0.6);

  // Lush garden hedge silhouettes & lawn
  for (let i = 0; i < 8; i += 1) circ(ctx, 36 + i * 76, 330, 34, i % 2 === 0 ? '#16A34A' : '#15803D', 2, '#065F46');
  const lawn = ctx.createLinearGradient(0, 326, 0, SCENE_H);
  lawn.addColorStop(0, '#4ADE80'); lawn.addColorStop(1, '#15803D');
  ctx.fillStyle = lawn; ctx.fillRect(0, 326, SCENE_W, SCENE_H - 326);

  // Lotus Pond + Koi
  ell(ctx, 300, 404, 122, 56, '#E7E5E4', 3);
  ell(ctx, 300, 404, 106, 44, '#06B6D4', 2.2);
  for (const [lx, ly] of [[236, 414], [362, 390]]) {
    ctx.beginPath(); ctx.arc(lx, ly, 16, 0.25, Math.PI * 2 - 0.25); ctx.lineTo(lx, ly); ctx.closePath();
    fs(ctx, '#22C55E', 2);
  }
  const kc = diffValue(dm, 'gg1_koi', side);
  ell(ctx, 300, 396, 30, 14, kc, 2.4, -0.15);
  poly(ctx, [[326, 398], [344, 384], [340, 410]], kc, 2.2);
  circ(ctx, 286, 393, 3, '#FFFFFF', 0);

  // Tall Sunflower
  seg(ctx, 116, 390, 116, 272, 7, '#166534');
  const pet = diffValue(dm, 'gg1_sunflower', side);
  for (let i = 0; i < pet; i += 1) {
    const a = (i / pet) * Math.PI * 2;
    ell(ctx, 116 + Math.cos(a) * 26, 272 + Math.sin(a) * 26, 14, 7, '#FACC15', 2, a);
  }
  circ(ctx, 116, 272, 18, '#78350F', 2.4);

  // Honeybee (move)
  const bo = diffValue(dm, 'gg1_bee', side);
  const bx = 202 + bo.dx; const by = 212 + bo.dy;
  ell(ctx, bx - 4, by - 14, 10, 6, 'rgba(255,255,255,0.9)', 1.8, -0.3);
  ell(ctx, bx + 6, by - 14, 10, 6, 'rgba(255,255,255,0.9)', 1.8, 0.3);
  ell(ctx, bx, by, 18, 12, '#FACC15', 2.2);
  ctx.fillStyle = INK; ctx.fillRect(bx - 5, by - 11, 5, 22); ctx.fillRect(bx + 5, by - 10, 5, 20);

  // Terracotta planter
  if (diffValue(dm, 'gg1_pot', side) === 'round') circ(ctx, 196, 358, 22, '#EA580C', 2.4);
  else poly(ctx, [[174, 336], [218, 336], [208, 378], [184, 378]], '#EA580C', 2.4);

  // Birdhouse
  seg(ctx, 486, 344, 486, 412, 7, '#78350F');
  box(ctx, 458, 294, 56, 52, 6, diffValue(dm, 'gg1_birdhouse', side), 2.4);
  poly(ctx, [[448, 298], [486, 266], [524, 298]], '#FEF3C7', 2.4);
  circ(ctx, 486, 322, 9, '#1E293B', 0);

  // Blue morpho butterfly (missing)
  if (diffValue(dm, 'gg1_butterfly', side)) {
    for (const d of [-1, 1]) {
      ell(ctx, 468 + d * 18, 196, 20, 15, '#0284C7', 2.4, d * 0.35);
      ell(ctx, 468 + d * 14, 216, 14, 11, '#38BDF8', 2.2, -d * 0.3);
    }
    box(ctx, 465, 188, 6, 34, 3, INK, 0);
  }

  // Tulips (colour)
  const tc = diffValue(dm, 'gg1_tulips', side);
  for (const [tx, ty] of [[92, 444], [124, 428], [156, 446]]) {
    seg(ctx, tx, ty + 14, tx, ty + 62, 5, '#14532D');
    ctx.beginPath(); ctx.arc(tx, ty, 20, 0, Math.PI);
    ctx.lineTo(tx - 20, ty - 14); ctx.lineTo(tx - 6, ty - 4); ctx.lineTo(tx, ty - 18);
    ctx.lineTo(tx + 6, ty - 4); ctx.lineTo(tx + 20, ty - 14); ctx.closePath();
    fs(ctx, tc, 2.4);
  }

  // Copper watering can (added)
  if (diffValue(dm, 'gg1_can', side)) {
    box(ctx, 462, 440, 44, 38, 8, '#F97316', 2.6);
    seg(ctx, 462, 462, 438, 442, 8, '#EA580C');
    ctx.beginPath(); ctx.arc(508, 456, 14, -Math.PI / 2, Math.PI / 2);
    ctx.lineWidth = 5; ctx.strokeStyle = '#9A3412'; ctx.stroke();
  }
}

function drawGarden2(ctx, side, dm) {
  drawSky(ctx, '#2DD4BF', '#A7F3D0', '#FEF9C3', 130, 74, 32);
  drawCloud(ctx, 310, 62, 0.85);
  ctx.fillStyle = '#4ADE80'; ctx.fillRect(0, 310, SCENE_W, SCENE_H - 310);
  poly(ctx, [[235, 310], [365, 310], [445, SCENE_H], [155, SCENE_H]], '#FEF3C7', 2.2);

  box(ctx, 210, 174, 180, 146, 6, '#FFFFFF', 2.6);
  ctx.beginPath(); ctx.moveTo(186, 178); ctx.quadraticCurveTo(300, 96, 414, 178); ctx.closePath();
  fs(ctx, diffValue(dm, 'gg2_roof', side), 2.8);

  if (diffValue(dm, 'gg2_sunbird', side)) drawBird(ctx, 444, 108, '#FACC15', '#EA580C', 1.1, -1);

  if (diffValue(dm, 'gg2_terrarium', side)) {
    seg(ctx, 116, 120, 116, 184, 3);
    circ(ctx, 116, 206, 24, 'rgba(186,230,253,0.88)', 2.4);
    ctx.beginPath(); ctx.arc(116, 214, 12, 0, Math.PI); fs(ctx, '#16A34A', 0);
  }

  ell(ctx, 300, 266, 32, 12, '#38BDF8', 2.2);
  seg(ctx, 300, 264, 300, 264 - (diffValue(dm, 'gg2_jet', side) === 'high' ? 46 : 16), 6, '#38BDF8');

  box(ctx, 242, 306, 124, 42, 6, '#FFFFFF', 2.4);
  if (diffValue(dm, 'gg2_bench', side) === 'vertical') {
    for (let x = 256; x <= 354; x += 16) seg(ctx, x, 308, x, 346, 2.4, '#0F766E');
  } else {
    for (let x = 248; x <= 344; x += 24) {
      seg(ctx, x, 308, x + 20, 346, 2.4, '#0F766E');
      seg(ctx, x + 20, 308, x, 346, 2.4, '#0F766E');
    }
  }

  const dfo = diffValue(dm, 'gg2_dragonfly', side);
  const dx = 454 + dfo.dx; const dy = 244 + dfo.dy;
  ell(ctx, dx, dy - 7, 24, 6, 'rgba(224,242,254,0.9)', 1.8);
  ell(ctx, dx, dy + 7, 24, 6, 'rgba(224,242,254,0.9)', 1.8);
  box(ctx, dx - 22, dy - 3, 44, 6, 3, '#059669', 2);

  box(ctx, 488, 392, 36, 36, 4, '#D97706', 2.4);
  if (diffValue(dm, 'gg2_topiary', side) === 'cone') poly(ctx, [[506, 294], [540, 392], [472, 392]], '#15803D', 2.4);
  else { circ(ctx, 506, 372, 24, '#15803D', 2.4); circ(ctx, 506, 326, 19, '#16A34A', 2.4); }

  ctx.beginPath(); ctx.arc(148, 426, 52, Math.PI, 0); ctx.closePath();
  fs(ctx, diffValue(dm, 'gg2_peacock', side), 2.6);
  for (let i = -2; i <= 2; i += 1) {
    const a = -Math.PI / 2 + i * 0.42;
    circ(ctx, 148 + Math.cos(a) * 34, 426 + Math.sin(a) * 34, 7, '#FACC15', 1.8);
  }
  ell(ctx, 148, 430, 16, 24, '#1D4ED8', 2.4);
  circ(ctx, 148, 404, 10, '#1D4ED8', 2.4);

  const oc = diffValue(dm, 'gg2_orchid', side);
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circ(ctx, 274 + Math.cos(a) * 18, 466 + Math.sin(a) * 18, 13, oc, 2.2);
  }
  circ(ctx, 274, 466, 9, '#FFFFFF', 2);

  ell(ctx, 462, 462, 54, 24, '#38BDF8', 2.4);
  ell(ctx, 462, 458, 30, 14, '#22C55E', 2.2);
  if (diffValue(dm, 'gg2_frog', side)) {
    ell(ctx, 462, 444, 18, 13, '#84CC16', 2.4);
    circ(ctx, 454, 434, 5, '#FFFFFF', 2); circ(ctx, 470, 434, 5, '#FFFFFF', 2);
  }
}

// ---- DISTRICT 4: CLOCKWORK STATION ----

function drawStation1(ctx, side, dm) {
  drawSky(ctx, '#7DD3FC', '#BAE6FD', '#FEF3C7', 300, 130, 36);
  ctx.strokeStyle = '#92400E'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(300, 300, 275, Math.PI, 0); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(300, 300, 232, Math.PI, 0); ctx.stroke();

  box(ctx, 20, 224, 560, 146, 6, '#FEF3C7', 2.4);
  ctx.fillStyle = '#FDE68A'; ctx.fillRect(0, 368, SCENE_W, SCENE_H - 368);
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 10; c += 1) {
      if ((r + c) % 2 === 0) { ctx.fillStyle = 'rgba(217,119,6,0.16)'; ctx.fillRect(c * 60, 368 + r * 38, 60, 38); }
    }
  }

  drawClock(ctx, 300, 134, 42, diffValue(dm, 'cs1_clock', side), '#D97706');

  if (diffValue(dm, 'cs1_owl', side)) {
    ell(ctx, 114, 136, 18, 22, '#D97706', 2.4);
    circ(ctx, 107, 126, 6, '#FEF08A', 2); circ(ctx, 121, 126, 6, '#FEF08A', 2);
  }
  drawGear(ctx, 446, 120, 32, diffValue(dm, 'cs1_gear', side) === 'eight' ? 8 : 4, '#F59E0B');

  const bo = diffValue(dm, 'cs1_bell', side);
  seg(ctx, 304, 182, 304 + bo.dx, 256, 4, '#92400E');
  circ(ctx, 304 + bo.dx, 256, 18, '#FACC15', 2.4);

  if (diffValue(dm, 'cs1_steam', side) === 'puffs') drawCloud(ctx, 186, 204, 0.78);
  else circ(ctx, 186, 204, 24, null, 10, '#FFFFFF');

  box(ctx, 168, 232, 32, 42, 4, '#334155', 2.4);
  box(ctx, 68, 270, 224, 134, 18, diffValue(dm, 'cs1_train', side), 2.8);
  circ(ctx, 185, 324, 38, '#F59E0B', 2.6);
  circ(ctx, 185, 324, 20, '#FEF08A', 2.2);
  const wr = diffValue(dm, 'cs1_wheel', side);
  for (const wx of [132, 228]) { circ(ctx, wx, 424, 30, wr, 3); circ(ctx, wx, 424, 14, '#334155', 2); }

  box(ctx, 378, 286, 104, 64, 8, '#1E293B', 2.6);
  ctx.fillStyle = '#FACC15'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(diffValue(dm, 'cs1_board', side), 430, 330);

  if (diffValue(dm, 'cs1_lamp', side)) {
    seg(ctx, 494, 174, 494, 218, 4, '#92400E');
    circ(ctx, 494, 234, 20, '#FEF08A', 2.4);
  }

  box(ctx, 276, 464, 110, 26, 6, '#92400E', 2.4);
  if (diffValue(dm, 'cs1_cap', side)) {
    ctx.beginPath(); ctx.arc(326, 456, 20, Math.PI, 0); ctx.closePath(); fs(ctx, '#1D4ED8', 2.4);
    box(ctx, 302, 452, 48, 8, 3, '#FACC15', 2);
  }
  box(ctx, 418, 424, 96, 68, 8, diffValue(dm, 'cs1_trunk', side), 2.6);
  ctx.fillStyle = '#F59E0B'; ctx.fillRect(434, 424, 12, 68); ctx.fillRect(486, 424, 12, 68);
}

function drawStation2(ctx, side, dm) {
  drawSky(ctx, '#60A5FA', '#BFDBFE', '#FDE68A', 120, 74, 34);
  drawCloud(ctx, 340, 68, 0.85);

  // Vaulted sunlit train shed glass canopy + brass ribs
  ctx.beginPath(); ctx.moveTo(0, 198); ctx.quadraticCurveTo(300, 18, 600, 198);
  ctx.lineTo(600, 232); ctx.lineTo(0, 232); ctx.closePath();
  fs(ctx, 'rgba(254,243,199,0.74)', 3, '#92400E');
  for (let i = 1; i < 6; i += 1) seg(ctx, i * 100, 115 + Math.abs(3 - i) * 20, i * 100, 232, 2, 'rgba(146,64,14,0.32)');

  const co = diffValue(dm, 'cs2_cog', side);
  drawGear(ctx, 256 + co.dx, 114 + co.dy, 28, 8, '#F59E0B');
  if (diffValue(dm, 'cs2_dove', side)) drawBird(ctx, 114, 128, '#FACC15', '#B45309', 1.2);

  // Viaduct Clock Tower
  box(ctx, 418, 72, 104, 212, 10, '#FFFBEB', 2.8);
  poly(ctx, [[410, 78], [470, 30], [530, 78]], '#B45309', 2.6);
  drawClock(ctx, 470, 136, 34, diffValue(dm, 'cs2_clock', side), '#D97706');

  // Stone viaduct deck, railway track, & stone arches
  ctx.fillStyle = '#F5D0A9'; ctx.fillRect(0, 366, SCENE_W, SCENE_H - 366);
  box(ctx, 0, 364, SCENE_W, 12, 0, '#78350F', 2);
  for (const ax of [120, 300, 480]) { ctx.beginPath(); ctx.arc(ax, 540, 66, Math.PI, 0); fs(ctx, '#D6B892', 2.4); }

  if (diffValue(dm, 'cs2_keystone', side) === 'diamond') poly(ctx, [[300, 416], [328, 446], [300, 476], [272, 446]], '#F59E0B', 2.6);
  else circ(ctx, 300, 446, 28, '#F59E0B', 2.6);

  poly(ctx, [[286, 186], [402, 186], [388, 214], [402, 240], [286, 240]], diffValue(dm, 'cs2_banner', side), 2.6);
  drawStar(ctx, 338, 213, 14, 6, 5, '#FFFBEB');

  // Express Locomotive + brass wheels
  const fPts = diffValue(dm, 'cs2_funnel', side) === 'flared'
    ? [[174, 194], [218, 194], [208, 246], [184, 246]]
    : [[182, 200], [210, 200], [210, 246], [182, 246]];
  poly(ctx, fPts, '#334155', 2.6);
  box(ctx, 102, 246, 248, 114, 16, diffValue(dm, 'cs2_loco', side), 3);
  ctx.fillStyle = '#FACC15'; ctx.fillRect(142, 246, 14, 114); ctx.fillRect(216, 246, 14, 114);
  box(ctx, 260, 264, 68, 48, 8, '#BAE6FD', 2.4);
  for (const wx of [146, 216, 286]) { circ(ctx, wx, 362, 18, '#F59E0B', 2.4); circ(ctx, wx, 362, 7, '#334155', 0); }

  const hb = diffValue(dm, 'cs2_headlamp', side) === 'bright';
  if (hb) poly(ctx, [[102, 344], [24, 304], [24, 386]], 'rgba(254,240,138,0.68)', 0);
  circ(ctx, 102, 344, 16, hb ? '#FEF08A' : '#64748B', 2.4);

  seg(ctx, 516, 242, 516, 366, 7, '#334155');
  box(ctx, 496, 246, 40, 56, 8, '#1E293B', 2.4);
  circ(ctx, 516, 274, 15, diffValue(dm, 'cs2_signal', side), 2.4);

  box(ctx, 98, 460, 96, 62, 6, '#FFFBEB', 2.4);
  drawAwning(ctx, 90, 434, 112, 32, diffValue(dm, 'cs2_kiosk', side), '#FFFBEB', 5, true);

  if (diffValue(dm, 'cs2_trolley', side)) {
    box(ctx, 392, 436, 82, 46, 8, '#D97706', 2.6);
    box(ctx, 404, 412, 56, 26, 6, '#FACC15', 2.4);
    circ(ctx, 410, 492, 12, '#334155', 2.2); circ(ctx, 458, 492, 12, '#334155', 2.2);
  }
}

// ---- DISTRICT 5: SNOWFALL VILLAGE ----

function drawVillage1(ctx, side, dm) {
  drawSky(ctx, '#3B82F6', '#93C5FD', '#F0F9FF', 495, 74, 30);
  poly(ctx, [[0, 290], [130, 124], [260, 290], [395, 110], [540, 290], [600, 175], [600, 320], [0, 320]], '#E0F2FE', 2.4, '#60A5FA');

  // Ski-lift cable + gondola (move)
  seg(ctx, 220, 132, 590, 56, 3, '#334155');
  const go = diffValue(dm, 'sv1_gondola', side);
  box(ctx, 346 + go.dx, 88 + go.dy, 44, 32, 8, '#EF4444', 2.4);
  box(ctx, 354 + go.dx, 94 + go.dy, 28, 14, 4, '#BAE6FD', 1.8);

  const snow = ctx.createLinearGradient(0, 300, 0, SCENE_H);
  snow.addColorStop(0, '#FFFFFF'); snow.addColorStop(1, '#DBEAFE');
  ctx.fillStyle = snow; ctx.fillRect(0, 300, SCENE_W, SCENE_H - 300);

  // Left Alpine Chalet
  box(ctx, 98, 152, 26, 44, 4, '#92400E', 2.4);
  drawCloud(ctx, 112 + (diffValue(dm, 'sv1_smoke', side) === 'right' ? 24 : -24), 122, 0.52);
  box(ctx, 64, 240, 180, 144, 6, diffValue(dm, 'sv1_chalet', side), 2.8);
  poly(ctx, [[42, 248], [154, 162], [266, 248]], '#FFFFFF', 2.8);
  box(ctx, 86, 266, 36, 38, 6, '#FEF08A', 2.2);
  box(ctx, 186, 266, 36, 38, 6, '#FEF08A', 2.2);
  box(ctx, 132, 318, 44, 66, 6, '#78350F', 2.4);
  if (diffValue(dm, 'sv1_wreath', side)) {
    circ(ctx, 154, 348, 16, '#16A34A', 2.4);
    circ(ctx, 154, 348, 7, '#78350F', 1.8);
    circ(ctx, 154, 336, 4.5, '#EF4444', 0);
  }

  // Right Cottage + pine + robin
  box(ctx, 396, 248, 138, 126, 6, '#FEF3C7', 2.4);
  poly(ctx, [[382, 254], [465, 192], [548, 254]], '#FFFFFF', 2.6);
  if (diffValue(dm, 'sv1_window', side) === 'round') circ(ctx, 456, 296, 20, '#38BDF8', 2.4);
  else box(ctx, 438, 274, 36, 44, 18, '#38BDF8', 2.4);
  drawPine(ctx, 526, 364, 96, 152, true, false);
  if (diffValue(dm, 'sv1_robin', side)) drawBird(ctx, 466, 224, '#EF4444', '#7F1D1D', 1.1, -1);

  // Giant Village Spruce
  drawPine(ctx, 300, 384, 156, 210, true, false);
  if (diffValue(dm, 'sv1_topper', side) === 'star') drawStar(ctx, 300, 174, 22, 9, 5, '#FACC15');
  else { ctx.beginPath(); ctx.arc(300, 178, 18, Math.PI, 0); ctx.lineTo(322, 192); ctx.lineTo(278, 192); ctx.closePath(); fs(ctx, '#FACC15', 2.4); }
  circ(ctx, 300, 290, 20, diffValue(dm, 'sv1_bauble', side), 2.6);

  // Jolly Snowman + scarf + broom
  drawShadow(ctx, 444, 496, 56, 14);
  circ(ctx, 444, 464, 38, '#FFFFFF', 2.6);
  circ(ctx, 444, 412, 28, '#FFFFFF', 2.6);
  circ(ctx, 444, 368, 21, '#FFFFFF', 2.6);
  box(ctx, 422, 330, 44, 24, 4, '#1E293B', 2.4);
  box(ctx, 414, 348, 60, 8, 4, '#1E293B', 2.2);
  poly(ctx, [[444, 366], [466, 370], [444, 374]], '#F97316', 1.8);
  const sc = diffValue(dm, 'sv1_scarf', side);
  box(ctx, 422, 342, 44, 8, 2, sc, 1.6);
  box(ctx, 420, 384, 48, 14, 6, sc, 2.4);
  box(ctx, 452, 394, 16, 36, 5, sc, 2.4);
  if (diffValue(dm, 'sv1_broom', side)) {
    seg(ctx, 506, 478, 524, 358, 6, '#92400E');
    poly(ctx, [[510, 366], [542, 366], [532, 336], [518, 336]], '#F59E0B', 2.2);
  }

  // Toboggan sled
  box(ctx, 202, 462, 108, 24, 10, diffValue(dm, 'sv1_sled', side), 2.6);
  seg(ctx, 192, 496, 318, 496, 5, '#64748B');

  // Wooden snow fence with upright posts + mittens
  box(ctx, 54, 422, 16, 76, 3, '#78350F', 2.2);
  box(ctx, 126, 422, 16, 76, 3, '#78350F', 2.2);
  box(ctx, 42, 434, 114, 16, 4, '#92400E', 2.2);
  box(ctx, 42, 466, 114, 16, 4, '#92400E', 2.2);
  if (diffValue(dm, 'sv1_mittens', side)) {
    for (const mx of [78, 112]) {
      box(ctx, mx - 12, 436, 24, 34, 10, '#EC4899', 2.4);
      ctx.fillStyle = '#FEF08A'; ctx.fillRect(mx - 10, 448, 20, 7);
    }
  }
}

function drawVillage2(ctx, side, dm) {
  drawSky(ctx, '#2563EB', '#93C5FD', '#EFF6FF', 485, 76, 30);
  const pkPts = diffValue(dm, 'sv2_peak', side) === 'twin'
    ? [[10, 260], [84, 104], [124, 174], [164, 112], [234, 260]]
    : [[10, 260], [118, 96], [234, 260]];
  poly(ctx, pkPts, '#E0F2FE', 2.4, '#3B82F6');

  const eo = diffValue(dm, 'sv2_eagle', side);
  drawBird(ctx, 214 + eo.dx, 104 + eo.dy, '#92400E', '#FACC15', 1.25);

  seg(ctx, 432, 164, 432, 98, 4);
  box(ctx, 432, 102, 52, 34, 4, '#EF4444', 2.2);
  ctx.fillStyle = '#FFFFFF';
  if (diffValue(dm, 'sv2_flag', side) === 'striped') ctx.fillRect(432, 114, 52, 10);
  else { ctx.fillRect(453, 106, 10, 26); ctx.fillRect(442, 114, 32, 10); }

  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 250, SCENE_W, SCENE_H - 250);
  const ice = ctx.createLinearGradient(0, 380, 0, SCENE_H);
  ice.addColorStop(0, '#7DD3FC'); ice.addColorStop(1, '#38BDF8');
  poly(ctx, [[190, 355], [410, 355], [490, SCENE_H], [110, SCENE_H]], ice, 0);

  box(ctx, 56, 240, 138, 118, 6, '#FEF3C7', 2.6);
  poly(ctx, [[42, 244], [125, 186], [208, 244]], '#FFFFFF', 2.6);
  box(ctx, 102, 274, 48, 84, 6, diffValue(dm, 'sv2_door', side), 2.6);
  drawPine(ctx, 496, 360, 124, 182, true, diffValue(dm, 'sv2_pine', side) === 'rounded');

  box(ctx, 204, 314, 192, 68, 6, '#92400E', 2.6);
  poly(ctx, [[186, 320], [300, 266], [414, 320]], diffValue(dm, 'sv2_bridge', side), 2.8);

  const ic = diffValue(dm, 'sv2_icicles', side);
  for (let i = 0; i < ic; i += 1) {
    const ix = (ic === 5 ? 236 : 276) + i * 32;
    poly(ctx, [[ix - 6, 318], [ix + 6, 318], [ix, 344]], '#BAE6FD', 1.8);
  }
  box(ctx, 372, 336, 28, 34, 8, diffValue(dm, 'sv2_lantern', side), 2.4);

  if (diffValue(dm, 'sv2_logs', side)) {
    for (const [lx, ly] of [[202, 394], [220, 394], [211, 378]]) circ(ctx, lx, ly, 10, '#B45309', 2);
  }
  poly(ctx, [[304, 442], [326, 480], [282, 480]], diffValue(dm, 'sv2_skater', side), 2.6);
  circ(ctx, 304, 432, 13, '#FDE68A', 2.4);
  if (diffValue(dm, 'sv2_fox', side)) drawCat(ctx, 136, 462, '#EA580C', '#9A3412', 1.15);
  if (diffValue(dm, 'sv2_skis', side)) {
    for (const sx of [480, 502]) box(ctx, sx - 7, 392, 14, 92, 7, '#FACC15', 2.4);
  }
}

// ---- DISTRICT 6: SKY OBSERVATORY ----

function drawObservatory1(ctx, side, dm) {
  drawSky(ctx, '#0284C7', '#7DD3FC', '#FFF7D6', 300, 68, 34);
  for (let i = 0; i < 6; i += 1) drawCloud(ctx, 50 + i * 104, 345 + (i % 2) * 14, 1.35);

  circ(ctx, 116, 122, 38, diffValue(dm, 'so1_balloon', side), 2.6);
  ell(ctx, 116, 122, 16, 38, '#FEF08A', 2);
  box(ctx, 104, 166, 24, 18, 4, '#92400E', 2.2);

  const ao = diffValue(dm, 'so1_airship', side);
  ell(ctx, 466 + ao.dx, 124 + ao.dy, 44, 22, '#F59E0B', 2.6);
  box(ctx, 450 + ao.dx, 146 + ao.dy, 32, 14, 4, '#78350F', 2.2);

  // Telescope + finder
  ctx.save(); ctx.translate(332, 186); ctx.rotate(-0.55);
  box(ctx, 0, -14, 86, 28, 6, '#D97706', 2.6);
  if (diffValue(dm, 'so1_finder', side)) box(ctx, 16, -28, 52, 12, 4, '#FACC15', 2.2);
  ctx.restore();

  // Main Dome
  ctx.beginPath(); ctx.arc(296, 286, 118, Math.PI, 0); ctx.closePath(); fs(ctx, '#FFFFFF', 3);
  ctx.beginPath(); ctx.arc(296, 286, 118, Math.PI * 1.32, Math.PI * 1.68); ctx.lineTo(296, 286); ctx.closePath();
  fs(ctx, diffValue(dm, 'so1_dome', side), 2.4);

  box(ctx, 178, 286, 236, 120, 6, '#F8FAFC', 2.8);
  if (diffValue(dm, 'so1_portal', side) === 'arch') {
    box(ctx, 266, 332, 60, 74, 30, '#0284C7', 2.6);
  } else {
    const hPts = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
      return [296 + Math.cos(a) * 32, 368 + Math.sin(a) * 32];
    });
    poly(ctx, hPts, '#0284C7', 2.6);
  }

  seg(ctx, 88, 390, 88, 256, 5);
  const ss = diffValue(dm, 'so1_sock', side);
  for (let i = 0; i < ss; i += 1) box(ctx, 90 + i * 16, 262, 16, 28 - i * 3, 2, i % 2 === 0 ? '#EF4444' : '#FFFFFF', 2);

  if (diffValue(dm, 'so1_vane', side)) {
    seg(ctx, 496, 390, 496, 294, 5, '#92400E');
    seg(ctx, 472, 312, 520, 312, 3, '#92400E');
    circ(ctx, 472, 312, 10, '#FACC15', 2.2); circ(ctx, 520, 312, 10, '#FACC15', 2.2);
  }

  ctx.fillStyle = '#FEF3C7'; ctx.fillRect(0, 404, SCENE_W, SCENE_H - 404);
  ctx.fillStyle = '#E2E8F0'; ctx.fillRect(0, 404, SCENE_W, 18);
  drawStar(ctx, 296, 476, 36, 14, 4, diffValue(dm, 'so1_compass', side));

  circ(ctx, 156, 426, 34, null, 5, '#D97706');
  if (diffValue(dm, 'so1_orrery', side) === 'sun') {
    drawStar(ctx, 156, 426, 20, 9, 8, '#FACC15');
  } else {
    ctx.beginPath(); ctx.arc(156, 426, 18, 0.35 * Math.PI, 1.65 * Math.PI);
    ctx.arc(164, 426, 14, 1.55 * Math.PI, 0.45 * Math.PI, true); ctx.closePath();
    fs(ctx, '#FACC15', 2.2);
  }
  if (diffValue(dm, 'so1_cat', side)) drawCat(ctx, 432, 464, '#FFFFFF', '#94A3B8', 1.15);
}

function drawObservatory2(ctx, side, dm) {
  drawSky(ctx, '#0EA5E9', '#BAE6FD', '#FEF3C7', 300, 74, 34);
  for (let i = 0; i < 6; i += 1) drawCloud(ctx, 46 + i * 108, 362 + (i % 2) * 16, 1.3);

  if (diffValue(dm, 'so2_bird', side)) drawBird(ctx, 124, 114, '#FFFFFF', '#0284C7', 1.3);
  const wbo = diffValue(dm, 'so2_balloon', side);
  circ(ctx, 486 + wbo.dx, 114 + wbo.dy, 24, '#FACC15', 2.4);

  box(ctx, 104, 286, 24, 126, 4, '#94A3B8', 2.4);
  if (diffValue(dm, 'so2_beacon', side) === 'dome') {
    ctx.beginPath(); ctx.arc(116, 276, 24, Math.PI, 0); ctx.closePath(); fs(ctx, '#F59E0B', 2.4);
  } else {
    poly(ctx, [[116, 232], [138, 286], [94, 286]], '#F59E0B', 2.4);
  }

  ell(ctx, 300, 214, 146, 62, diffValue(dm, 'so2_hull', side), 3);
  ctx.fillStyle = '#FACC15'; ctx.fillRect(160, 206, 280, 16);
  box(ctx, 224, 266, 152, 42, 10, '#92400E', 2.6);
  const pc = diffValue(dm, 'so2_portholes', side);
  for (let i = 0; i < pc; i += 1) circ(ctx, (pc === 4 ? 250 : 264) + i * 30, 287, 8, '#FEF08A', 2);

  const bl = diffValue(dm, 'so2_prop', side);
  for (let i = 0; i < bl; i += 1) {
    const a = (i / bl) * Math.PI * 2;
    ctx.save(); ctx.translate(466, 244); ctx.rotate(a);
    ell(ctx, 0, -18, 7, 18, '#F59E0B', 2.2); ctx.restore();
  }
  circ(ctx, 466, 244, 8, '#334155', 2);

  poly(ctx, [[246, 326], [354, 326], [334, 368], [266, 368]], diffValue(dm, 'so2_banner', side), 2.6);
  box(ctx, 0, 404, SCENE_W, SCENE_H - 404, 0, '#D97706', 2.6);
  box(ctx, 0, 404, SCENE_W, 20, 0, '#FDE68A', 2.2);

  ell(ctx, 146, 456, 36, 16, '#FEF3C7', 2.4);
  if (diffValue(dm, 'so2_sundial', side) === 'triangle') poly(ctx, [[146, 412], [172, 454], [124, 454]], '#F59E0B', 2.4);
  else circ(ctx, 146, 434, 22, null, 6, '#F59E0B');

  seg(ctx, 286, 474, 262, 514, 5, '#78350F'); seg(ctx, 286, 474, 310, 514, 5, '#78350F');
  ctx.save(); ctx.translate(286, 464); ctx.rotate(-0.28);
  box(ctx, -38, -11, 76, 22, 6, diffValue(dm, 'so2_spyglass', side), 2.6);
  ctx.restore();

  if (diffValue(dm, 'so2_chest', side)) {
    box(ctx, 424, 434, 72, 52, 8, '#78350F', 2.6);
    ctx.fillStyle = '#FACC15'; ctx.fillRect(424, 452, 72, 10);
    box(ctx, 452, 446, 16, 20, 4, '#FACC15', 2);
  }
}

const PAINTERS = {
  'market-1': drawMarket1,
  'market-2': drawMarket2,
  'harbor-1': drawHarbor1,
  'harbor-2': drawHarbor2,
  'garden-1': drawGarden1,
  'garden-2': drawGarden2,
  'station-1': drawStation1,
  'station-2': drawStation2,
  'village-1': drawVillage1,
  'village-2': drawVillage2,
  'observatory-1': drawObservatory1,
  'observatory-2': drawObservatory2,
};

export function paintScene(ctx, scene, side) {
  const diffMap = new Map();
  for (const d of scene.differences) diffMap.set(d.id, d);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCENE_W, SCENE_H);
  ctx.clip();
  (PAINTERS[scene.id] || drawMarket1)(ctx, side, diffMap);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, SCENE_W - 4, SCENE_H - 4);
  ctx.restore();
}

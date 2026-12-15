// SUNSPLIT canvas renderer: cached daylight diptych panels, glowing fracture divider,
// oversized cyan+gold double rings, discovery bursts, hint outlines, and keyboard magnifier.

import { SCENE_H, SCENE_W, diffCenter } from './differences.js';
import { paintScene } from './scenes.js';

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.layout = {
      stacked: false,
      dpr: 1,
      width: 1280,
      height: 620,
      left: { x: 0, y: 0, w: 600, h: 550 },
      right: { x: 624, y: 0, w: 600, h: 550 },
      seam: { x: 600, y: 0, w: 24, h: 550 },
    };
    this.cachedSceneId = null;
    this.leftBuffer = this.makeOffscreen();
    this.rightBuffer = this.makeOffscreen();
  }

  makeOffscreen() {
    const c = document.createElement('canvas');
    c.width = SCENE_W;
    c.height = SCENE_H;
    return c;
  }

  ensureSceneCache(scene) {
    if (this.cachedSceneId === scene.id) return;
    this.cachedSceneId = scene.id;
    const lctx = this.leftBuffer.getContext('2d');
    const rctx = this.rightBuffer.getContext('2d');
    lctx.clearRect(0, 0, SCENE_W, SCENE_H);
    rctx.clearRect(0, 0, SCENE_W, SCENE_H);
    paintScene(lctx, scene, 'left');
    paintScene(rctx, scene, 'right');
  }

  /** Resize canvas to match container CSS size and compute responsive panel rects. */
  resize(forceStacked = false) {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width));
    const cssH = Math.max(240, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
    }

    const stacked = forceStacked || (cssH > cssW && cssW < 760);
    const aspect = SCENE_W / SCENE_H;

    let left;
    let right;
    let seam;

    if (stacked) {
      const padX = 6;
      const padY = 4;
      const seamH = 14;
      const availW = cssW - padX * 2;
      const availH = (cssH - padY * 2 - seamH) / 2;
      // Fit edge-to-edge preserving panel ratio cleanly
      let pw = availW;
      let ph = pw / aspect;
      if (ph > availH) {
        ph = availH;
        pw = ph * aspect;
      }
      const ox = Math.round((cssW - pw) / 2);
      const totalH = ph * 2 + seamH;
      const oy = Math.round((cssH - totalH) / 2);
      left = { x: ox, y: oy, w: Math.round(pw), h: Math.round(ph) };
      seam = { x: ox, y: oy + left.h, w: left.w, h: seamH };
      right = { x: ox, y: seam.y + seamH, w: left.w, h: left.h };
    } else {
      const padX = 12;
      const padY = 8;
      const seamW = 22;
      const availW = (cssW - padX * 2 - seamW) / 2;
      const availH = cssH - padY * 2;
      let pw = availW;
      let ph = pw / aspect;
      if (ph > availH) {
        ph = availH;
        pw = ph * aspect;
      }
      const totalW = pw * 2 + seamW;
      const ox = Math.round((cssW - totalW) / 2);
      const oy = Math.round((cssH - ph) / 2);
      left = { x: ox, y: oy, w: Math.round(pw), h: Math.round(ph) };
      seam = { x: ox + left.w, y: oy, w: seamW, h: left.h };
      right = { x: seam.x + seamW, y: oy, w: left.w, h: left.h };
    }

    this.layout = { stacked, dpr, width: cssW, height: cssH, left, right, seam };
    return this.layout;
  }

  /** Map CSS client coordinates inside the canvas to panel side + logical (0..600, 0..550) coords. */
  clientToScene(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    for (const side of ['left', 'right']) {
      const p = this.layout[side];
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) {
        return {
          side,
          sx: ((x - p.x) / p.w) * SCENE_W,
          sy: ((y - p.y) / p.h) * SCENE_H,
        };
      }
    }
    return null;
  }

  sceneToCanvas(side, sx, sy) {
    const p = this.layout[side];
    return {
      x: p.x + (sx / SCENE_W) * p.w,
      y: p.y + (sy / SCENE_H) * p.h,
      scaleX: p.w / SCENE_W,
      scaleY: p.h / SCENE_H,
    };
  }

  render(engine, cursor = null) {
    this.ensureSceneCache(engine.scene);
    const ctx = this.ctx;
    const { dpr, width, height, left, right, seam, stacked } = this.layout;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Bright sunlit background mat
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#FFF8E7');
    bg.addColorStop(1, '#FDECC8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Draw Left & Right Panels with crisp sunlit frame
    this.drawPanel(ctx, this.leftBuffer, left, 'ORIGINAL');
    this.drawPanel(ctx, this.rightBuffer, right, 'MIRROR');

    // Draw Glowing Central Mirror Fracture Divider
    this.drawFractureSeam(ctx, seam, stacked, engine);

    // Draw Permanent Oversized Double Rings (Cyan + Gold) on BOTH panels
    for (const diff of engine.scene.differences) {
      if (!engine.foundIds.has(diff.id)) continue;
      this.drawDoubleRing(ctx, diff, 'left', engine.elapsed);
      this.drawDoubleRing(ctx, diff, 'right', engine.elapsed);
    }

    // Draw Active Hint Pulsing Gold Outline on BOTH panels
    if (engine.activeHint) {
      this.drawHintPulse(ctx, engine.activeHint, engine.elapsed);
    }

    // Draw Discovery Bursts + Fracture Energy Bridge + Score Popups
    for (const b of engine.bursts) {
      this.drawBurst(ctx, b);
    }

    // Draw Wrong Click Red X + "-8 SEC" Popups
    for (const m of engine.misses) {
      this.drawMiss(ctx, m);
    }

    // Draw Streak Banner ("3x STREAK") when active
    if (engine.streakBanner) {
      this.drawStreakBanner(ctx, engine.streakBanner, width, height);
    }

    // Low-time urgent red pulse border (<= 20s)
    if (engine.isLowTime) {
      const pulse = 0.55 + 0.45 * Math.sin(engine.elapsed * 7.5);
      ctx.save();
      ctx.strokeStyle = `rgba(220, 38, 38, ${0.42 + pulse * 0.45})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, width - 10, height - 10);
      ctx.restore();
    }

    // Keyboard Magnifier Cursor (only when active via keyboard)
    if (cursor && cursor.active && engine.status === 'playing') {
      this.drawMagnifier(ctx, cursor);
    }

    ctx.restore();
  }

  drawPanel(ctx, buffer, rect, tag) {
    ctx.save();
    // Soft elevation shadow
    ctx.shadowColor = 'rgba(120, 72, 18, 0.22)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4);
    ctx.shadowColor = 'transparent';

    ctx.drawImage(buffer, rect.x, rect.y, rect.w, rect.h);

    // Crisp panel frame outline
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

    // Clean corner pill identifying panel (ORIGINAL top-left, MIRROR top-right so center streak banner never overlaps)
    const pillW = 84;
    const pillH = 22;
    const px = tag === 'MIRROR' ? rect.x + rect.w - pillW - 10 : rect.x + 10;
    const py = rect.y + 8;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 11);
    ctx.fill();
    ctx.fillStyle = tag === 'MIRROR' ? '#FDE047' : '#38BDF8';
    ctx.font = '800 11px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, px + pillW / 2, py + pillH / 2 + 0.5);
    ctx.restore();
  }

  drawFractureSeam(ctx, seam, stacked, engine) {
    ctx.save();
    const pulse = engine.fracturePulse;
    const glow = 0.65 + pulse * 0.35;

    // Dark obsidian mirror channel behind luminous fracture crack
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(seam.x, seam.y, seam.w, seam.h);

    // Prismatic gold-to-cyan core glow
    const grad = stacked
      ? ctx.createLinearGradient(seam.x, seam.y, seam.x + seam.w, seam.y)
      : ctx.createLinearGradient(seam.x, seam.y, seam.x, seam.y + seam.h);
    grad.addColorStop(0, '#00E5FF');
    grad.addColorStop(0.5, '#FFD000');
    grad.addColorStop(1, '#00E5FF');

    // Jagged mirror fracture line
    ctx.beginPath();
    if (stacked) {
      const cy = seam.y + seam.h / 2;
      const steps = 18;
      for (let i = 0; i <= steps; i += 1) {
        const px = seam.x + (i / steps) * seam.w;
        const zig = i === 0 || i === steps ? 0 : (i % 2 === 0 ? -3.2 : 3.2);
        if (i === 0) ctx.moveTo(px, cy + zig);
        else ctx.lineTo(px, cy + zig);
      }
    } else {
      const cx = seam.x + seam.w / 2;
      const steps = 18;
      for (let i = 0; i <= steps; i += 1) {
        const py = seam.y + (i / steps) * seam.h;
        const zig = i === 0 || i === steps ? 0 : (i % 2 === 0 ? -4.2 : 4.2);
        if (i === 0) ctx.moveTo(cx + zig, py);
        else ctx.lineTo(cx + zig, py);
      }
    }
    ctx.shadowColor = pulse > 0.1 ? '#FFD000' : '#00E5FF';
    ctx.shadowBlur = 10 + pulse * 18;
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3.5 + pulse * 3.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Central luminous prism diamond on the divider
    const mx = seam.x + seam.w / 2;
    const my = stacked
      ? seam.y + seam.h / 2
      : seam.y + (engine.fractureY / SCENE_H) * seam.h;
    const dr = 8 + pulse * 10;
    ctx.beginPath();
    ctx.moveTo(mx, my - dr);
    ctx.lineTo(mx + dr * 0.72, my);
    ctx.lineTo(mx, my + dr);
    ctx.lineTo(mx - dr * 0.72, my);
    ctx.closePath();
    ctx.fillStyle = `rgba(255, 250, 210, ${glow})`;
    ctx.fill();
    ctx.strokeStyle = '#FFD000';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  drawDoubleRing(ctx, diff, side, elapsed) {
    const c = diffCenter(diff, side);
    const pt = this.sceneToCanvas(side, c.x, c.y);
    const scale = Math.min(pt.scaleX, pt.scaleY);
    const baseR = Math.max(36, diff.r * 0.94) * scale;
    const shimmer = 1 + 0.025 * Math.sin(elapsed * 3.2);
    const r = baseR * shimmer;

    ctx.save();
    // Subtle translucent highlight fill inside ring
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 232, 92, 0.14)';
    ctx.fill();

    // Thick dark contrast halo so rings pop in bright daylight & at 256x144
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r + 4.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 11;
    ctx.stroke();

    // Outer oversized CYAN ring
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r + 5.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 5.5;
    ctx.stroke();

    // Inner oversized GOLD ring
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r - 1.5, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFD000';
    ctx.lineWidth = 5.5;
    ctx.stroke();
    ctx.restore();
  }

  drawHintPulse(ctx, activeHint, elapsed) {
    const progress = activeHint.timer / activeHint.duration;
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 10);

    for (const side of ['left', 'right']) {
      const c = diffCenter(activeHint.diff, side);
      const pt = this.sceneToCanvas(side, c.x, c.y);
      const scale = Math.min(pt.scaleX, pt.scaleY);
      const baseR = Math.max(44, activeHint.diff.r * 1.12) * scale;

      ctx.save();
      // Glowing radial gold halo
      const halo = ctx.createRadialGradient(pt.x, pt.y, baseR * 0.4, pt.x, pt.y, baseR * 1.75);
      halo.addColorStop(0, 'rgba(255, 215, 0, 0.32)');
      halo.addColorStop(0.65, 'rgba(255, 180, 0, 0.22)');
      halo.addColorStop(1, 'rgba(255, 180, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, baseR * 1.75, 0, Math.PI * 2);
      ctx.fill();

      // Dark backing ring for crisp daylight contrast
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, baseR + pulse * 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.lineWidth = 11;
      ctx.setLineDash([16, 10]);
      ctx.lineDashOffset = -elapsed * 45;
      ctx.stroke();

      // Pulsing gold outline
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, baseR + pulse * 8, 0, Math.PI * 2);
      ctx.strokeStyle = '#FFD000';
      ctx.lineWidth = 6.5;
      ctx.stroke();

      // Inner bright white pulse ring
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, baseR * (0.78 + pulse * 0.14), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.55 + progress * 0.4})`;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // "HINT" pill directly above ring
      const tagY = Math.max(this.layout[side].y + 22, pt.y - baseR - 20);
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(pt.x - 34, tagY - 12, 68, 24, 12);
      ctx.fill();
      ctx.strokeStyle = '#FFD000';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#FFD000';
      ctx.font = '900 12px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('HINT', pt.x, tagY + 0.5);
      ctx.restore();
    }
  }

  drawBurst(ctx, b) {
    const t = Math.min(1, b.age / b.duration);
    const alpha = Math.max(0, 1 - t * t);
    const lp = this.sceneToCanvas('left', b.lx, b.ly);
    const rp = this.sceneToCanvas('right', b.rx, b.ry);

    ctx.save();
    // Luminous golden-cyan energy bridge linking both panels across the fracture!
    const bridgeGrad = ctx.createLinearGradient(lp.x, lp.y, rp.x, rp.y);
    bridgeGrad.addColorStop(0, `rgba(0, 229, 255, ${alpha * 0.9})`);
    bridgeGrad.addColorStop(0.5, `rgba(255, 215, 0, ${alpha})`);
    bridgeGrad.addColorStop(1, `rgba(0, 229, 255, ${alpha * 0.9})`);
    ctx.beginPath();
    ctx.moveTo(lp.x, lp.y);
    ctx.lineTo(rp.x, rp.y);
    ctx.strokeStyle = bridgeGrad;
    ctx.lineWidth = 8 * (1 - t * 0.55);
    ctx.shadowColor = '#FFD000';
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Radiating gold starburst rays & sparkles on both panels
    for (const pt of [lp, rp]) {
      const expand = 26 + t * 96;
      // Expanding golden shockwave ring
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, expand, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 215, 0, ${alpha})`;
      ctx.lineWidth = 6 * (1 - t * 0.6);
      ctx.stroke();

      // 14 deterministic starburst rays + diamond sparks
      for (let i = 0; i < 14; i += 1) {
        const ang = (i / 14) * Math.PI * 2 + 0.2;
        const inner = 22 + t * 28;
        const outer = inner + (i % 2 === 0 ? 52 : 34) * (1 - t * 0.35);
        ctx.beginPath();
        ctx.moveTo(pt.x + Math.cos(ang) * inner, pt.y + Math.sin(ang) * inner);
        ctx.lineTo(pt.x + Math.cos(ang) * outer, pt.y + Math.sin(ang) * outer);
        ctx.strokeStyle = i % 2 === 0 ? `rgba(255, 212, 0, ${alpha})` : `rgba(0, 229, 255, ${alpha})`;
        ctx.lineWidth = i % 2 === 0 ? 5.5 : 4;
        ctx.lineCap = 'round';
        ctx.stroke();

        const sx = pt.x + Math.cos(ang) * (outer + 12);
        const sy = pt.y + Math.sin(ang) * (outer + 12);
        ctx.fillStyle = `rgba(255, 250, 210, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5 * (1 - t * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center bold floating "+300" popup right at the midpoint between panels!
    const midX = (lp.x + rp.x) / 2;
    const midY = (lp.y + rp.y) / 2 - 22 - t * 34;
    ctx.font = '900 54px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.strokeStyle = `rgba(15, 23, 42, ${Math.min(1, alpha * 1.15)})`;
    ctx.strokeText(`+${b.points}`, midX, midY);
    ctx.fillStyle = `rgba(255, 220, 48, ${Math.min(1, alpha * 1.15)})`;
    ctx.fillText(`+${b.points}`, midX, midY);
    ctx.restore();
  }

  drawMiss(ctx, m) {
    const t = Math.min(1, m.age / m.duration);
    const alpha = Math.max(0, 1 - t);
    const pt = this.sceneToCanvas(m.side, m.x, m.y);

    ctx.save();
    // Bold Red X
    const sz = 22 + t * 8;
    ctx.strokeStyle = `rgba(15, 23, 42, ${alpha})`;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x - sz, pt.y - sz);
    ctx.lineTo(pt.x + sz, pt.y + sz);
    ctx.moveTo(pt.x + sz, pt.y - sz);
    ctx.lineTo(pt.x - sz, pt.y + sz);
    ctx.stroke();

    ctx.strokeStyle = `rgba(239, 68, 68, ${alpha})`;
    ctx.lineWidth = 6;
    ctx.stroke();

    // "-8 SEC" floating warning popup
    const py = pt.y - 34 - t * 30;
    ctx.font = '900 28px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 7;
    ctx.strokeStyle = `rgba(15, 23, 42, ${alpha})`;
    ctx.strokeText('-8 SEC', pt.x, py);
    ctx.fillStyle = `rgba(254, 202, 202, ${alpha})`;
    ctx.fillText('-8 SEC', pt.x, py);
    ctx.restore();
  }

  drawStreakBanner(ctx, banner, width) {
    const t = Math.min(1, banner.age / banner.duration);
    const alpha = t < 0.75 ? 1 : Math.max(0, 1 - (t - 0.75) / 0.25);
    const cx = width / 2;
    const cy = 62;

    ctx.save();
    ctx.globalAlpha = alpha;
    // Bold golden sunburst ribbon pill readable at 256x144
    const bw = 290;
    const bh = 58;
    ctx.shadowColor = 'rgba(15, 23, 42, 0.45)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;
    const grad = ctx.createLinearGradient(cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2);
    grad.addColorStop(0, '#FF6B00');
    grad.addColorStop(0.5, '#FFD000');
    grad.addColorStop(1, '#FF6B00');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 29);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.lineWidth = 5;
    ctx.strokeStyle = '#0F172A';
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '900 32px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`★ ${banner.text} ★`, cx, cy + 1);
    ctx.restore();
  }

  drawMagnifier(ctx, cursor) {
    const active = this.sceneToCanvas(cursor.side, cursor.sx, cursor.sy);
    const mirrorSide = cursor.side === 'left' ? 'right' : 'left';
    const mirror = this.sceneToCanvas(mirrorSide, cursor.sx, cursor.sy);

    ctx.save();
    // Active magnifier ring
    ctx.beginPath();
    ctx.arc(active.x, active.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Crosshair lines
    ctx.beginPath();
    ctx.moveTo(active.x - 10, active.y);
    ctx.lineTo(active.x + 10, active.y);
    ctx.moveTo(active.x, active.y - 10);
    ctx.lineTo(active.x, active.y + 10);
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Synced mirror reticle on paired panel
    ctx.beginPath();
    ctx.arc(mirror.x, mirror.y, 18, 0, Math.PI * 2);
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255, 208, 0, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }
}

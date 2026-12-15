// Mouse, touch, and full keyboard magnifier cursor input controller for SUNSPLIT.

import { SCENE_H, SCENE_W } from './differences.js';

export class InputController {
  constructor(canvas, renderer, callbacks) {
    this.canvas = canvas;
    this.renderer = renderer;
    this.callbacks = callbacks;

    this.cursor = {
      active: false,
      side: 'left',
      sx: SCENE_W * 0.5,
      sy: SCENE_H * 0.5,
    };
    this.keysDown = new Set();

    this.onPointerDown = this.onPointerDown.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);

    canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  onPointerDown(ev) {
    if (ev.button !== undefined && ev.button !== 0) return;
    const hit = this.renderer.clientToScene(ev.clientX, ev.clientY);
    if (!hit) return;
    this.cursor.active = false;
    this.cursor.side = hit.side;
    this.cursor.sx = hit.sx;
    this.cursor.sy = hit.sy;
    this.callbacks.onPanelClick(hit.side, hit.sx, hit.sy);
  }

  onKeyDown(ev) {
    const key = ev.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', ' ', 'Enter'].includes(key)) {
      ev.preventDefault();
    }

    if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
      this.cursor.active = true;
      this.keysDown.add(key);
      // Immediate crisp step for single tap precision
      const nudge = ev.shiftKey ? 28 : 14;
      if (key === 'ArrowLeft') this.cursor.sx = Math.max(16, this.cursor.sx - nudge);
      if (key === 'ArrowRight') this.cursor.sx = Math.min(SCENE_W - 16, this.cursor.sx + nudge);
      if (key === 'ArrowUp') this.cursor.sy = Math.max(16, this.cursor.sy - nudge);
      if (key === 'ArrowDown') this.cursor.sy = Math.min(SCENE_H - 16, this.cursor.sy + nudge);
      return;
    }

    if (key === 'Tab') {
      this.cursor.active = true;
      this.cursor.side = this.cursor.side === 'left' ? 'right' : 'left';
      return;
    }

    if (key === 'Enter' || key === ' ') {
      if (this.callbacks.isModalOpen()) {
        this.callbacks.onPrimaryAction();
      } else {
        this.cursor.active = true;
        this.callbacks.onPanelClick(this.cursor.side, this.cursor.sx, this.cursor.sy);
      }
      return;
    }

    const lower = key.toLowerCase();
    if (lower === 'h') this.callbacks.onHint();
    else if (lower === 'm') this.callbacks.onMute();
    else if (lower === 'r') this.callbacks.onRestart();
    else if (lower === 'n') this.callbacks.onNext();
    else if (key === 'Escape') this.callbacks.onToggleMap();
  }

  onKeyUp(ev) {
    this.keysDown.delete(ev.key);
  }

  /** Smoothly move keyboard magnifier when arrow keys are held down. */
  step(dt) {
    if (!this.cursor.active || this.keysDown.size === 0) return;
    const speed = 260;
    if (this.keysDown.has('ArrowLeft')) this.cursor.sx = Math.max(16, this.cursor.sx - speed * dt);
    if (this.keysDown.has('ArrowRight')) this.cursor.sx = Math.min(SCENE_W - 16, this.cursor.sx + speed * dt);
    if (this.keysDown.has('ArrowUp')) this.cursor.sy = Math.max(16, this.cursor.sy - speed * dt);
    if (this.keysDown.has('ArrowDown')) this.cursor.sy = Math.min(SCENE_H - 16, this.cursor.sy + speed * dt);
  }
}

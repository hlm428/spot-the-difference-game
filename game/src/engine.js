// Core SUNSPLIT game state engine: timer, streak multiplier, hints, scoring, stars, and campaign progression.

import { DISTRICTS, SCENES, TOTAL_DIFFERENCES, diffCenter, hitTestDifference } from './differences.js';

export const STREAK_WINDOW = 7.0;
export const WRONG_PENALTY_SEC = 8;
export const HINT_MAX_PER_LEVEL = 3;
export const HINT_COOLDOWN_SEC = 20;
export const HINT_DURATION_SEC = 2.0;
export const LOW_TIME_THRESHOLD = 20;
export const BASE_FIND_POINTS = 100;
export const PERFECT_BONUS = 250;

const STORAGE_KEY = 'sunsplit_progress_v1';

export class GameEngine {
  constructor(sound = null) {
    this.sound = sound;
    this.frozen = false; // True only in deterministic ?shot=... capture mode

    // Persistent campaign progress across 6 districts / 12 scenes
    this.unlockedScenes = 1;
    this.sceneStars = new Array(SCENES.length).fill(0);
    this.sceneBestScores = new Array(SCENES.length).fill(0);
    this.scenePerfect = new Array(SCENES.length).fill(false);
    this.sceneCleared = new Array(SCENES.length).fill(false);
    this.loadProgress();

    // Active scene state
    this.sceneIndex = 0;
    this.scene = SCENES[0];
    this.district = DISTRICTS[0];
    this.foundIds = new Set();
    this.timeLimit = DISTRICTS[0].timeLimit;
    this.timeLeft = this.timeLimit;
    this.score = 0;
    this.sceneScore = 0;
    this.streak = 1;
    this.streakTimer = 0;
    this.hintsLeft = HINT_MAX_PER_LEVEL;
    this.hintCooldown = 0;
    this.activeHint = null; // { diff, timer, duration }
    this.wrongClicks = 0;
    this.status = 'playing'; // 'playing' | 'complete' | 'timeup' | 'campaign'
    this.lastClearSummary = null;

    // Visual effects queues (driven deterministically by dt)
    this.bursts = [];
    this.misses = [];
    this.fracturePulse = 0;
    this.fractureY = 275;
    this.streakBanner = null; // { streak, age, duration }
    this.elapsed = 0;
    this.announcement = '';

    this.startScene(0, false);
  }

  loadProgress() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Number.isInteger(data.unlockedScenes)) {
        this.unlockedScenes = Math.max(1, Math.min(SCENES.length, data.unlockedScenes));
      }
      if (Array.isArray(data.sceneStars) && data.sceneStars.length === SCENES.length) {
        this.sceneStars = data.sceneStars.map((n) => Math.max(0, Math.min(3, Number(n) || 0)));
      }
      if (Array.isArray(data.sceneBestScores) && data.sceneBestScores.length === SCENES.length) {
        this.sceneBestScores = data.sceneBestScores.map((n) => Math.max(0, Number(n) || 0));
      }
      if (Array.isArray(data.scenePerfect) && data.scenePerfect.length === SCENES.length) {
        this.scenePerfect = data.scenePerfect.map(Boolean);
      }
      if (Array.isArray(data.sceneCleared) && data.sceneCleared.length === SCENES.length) {
        this.sceneCleared = data.sceneCleared.map(Boolean);
      }
    } catch {
      // Ignore storage errors in sandboxed/offline contexts
    }
  }

  saveProgress() {
    if (this.frozen) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        unlockedScenes: this.unlockedScenes,
        sceneStars: this.sceneStars,
        sceneBestScores: this.sceneBestScores,
        scenePerfect: this.scenePerfect,
        sceneCleared: this.sceneCleared,
      }));
    } catch {
      // Ignore storage errors
    }
  }

  startScene(index, keepCampaignScore = true) {
    const clamped = Math.max(0, Math.min(SCENES.length - 1, index));
    this.sceneIndex = clamped;
    this.scene = SCENES[clamped];
    this.district = DISTRICTS[this.scene.districtIndex];
    this.foundIds = new Set();
    this.timeLimit = this.district.timeLimit;
    this.timeLeft = this.timeLimit;
    if (!keepCampaignScore) this.score = 0;
    this.sceneScore = 0;
    this.streak = 1;
    this.streakTimer = 0;
    this.hintsLeft = HINT_MAX_PER_LEVEL;
    this.hintCooldown = 0;
    this.activeHint = null;
    this.wrongClicks = 0;
    this.status = 'playing';
    this.lastClearSummary = null;
    this.bursts = [];
    this.misses = [];
    this.fracturePulse = 0;
    this.streakBanner = null;
    this.announcement = `${this.district.name}: ${this.scene.name}. Find ${this.scene.differences.length} differences.`;
  }

  restartScene() {
    this.score = Math.max(0, this.score - this.sceneScore);
    this.startScene(this.sceneIndex, true);
  }

  nextScene() {
    if (this.sceneIndex + 1 < SCENES.length) {
      this.startScene(this.sceneIndex + 1, true);
      return true;
    }
    this.status = 'campaign';
    return false;
  }

  get remainingCount() {
    return this.scene.differences.length - this.foundIds.size;
  }

  get foundCount() {
    return this.foundIds.size;
  }

  get totalCount() {
    return this.scene.differences.length;
  }

  get isLowTime() {
    return this.status === 'playing' && this.timeLeft <= LOW_TIME_THRESHOLD;
  }

  get completedDistrictCount() {
    let count = 0;
    for (const d of DISTRICTS) {
      if (d.sceneIndices.every((idx) => this.sceneCleared[idx])) count += 1;
    }
    return count;
  }

  get totalStars() {
    return this.sceneStars.reduce((a, b) => a + b, 0);
  }

  get totalFoundCampaign() {
    let total = 0;
    for (let i = 0; i < SCENES.length; i += 1) {
      if (this.sceneCleared[i]) total += SCENES[i].differences.length;
      else if (i === this.sceneIndex) total += this.foundIds.size;
    }
    return Math.min(TOTAL_DIFFERENCES, total);
  }

  /** Advance timers and visual FX by dt seconds. */
  step(dt) {
    this.elapsed += dt;
    if (this.frozen) return;

    if (this.status === 'playing') {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        this.status = 'timeup';
        this.streak = 1;
        this.streakTimer = 0;
        this.announcement = 'Time is up! Press R to retry.';
        if (this.sound) this.sound.playTimeUp();
      }
      if (this.streakTimer > 0) {
        this.streakTimer = Math.max(0, this.streakTimer - dt);
        if (this.streakTimer === 0) this.streak = 1;
      }
      if (this.hintCooldown > 0) {
        this.hintCooldown = Math.max(0, this.hintCooldown - dt);
      }
      if (this.activeHint) {
        this.activeHint.timer = Math.max(0, this.activeHint.timer - dt);
        if (this.activeHint.timer === 0) this.activeHint = null;
      }
    }

    this.fracturePulse = Math.max(0, this.fracturePulse - dt * 1.4);

    for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
      this.bursts[i].age += dt;
      if (this.bursts[i].age >= this.bursts[i].duration) this.bursts.splice(i, 1);
    }
    for (let i = this.misses.length - 1; i >= 0; i -= 1) {
      this.misses[i].age += dt;
      if (this.misses[i].age >= this.misses[i].duration) this.misses.splice(i, 1);
    }
    if (this.streakBanner) {
      this.streakBanner.age += dt;
      if (this.streakBanner.age >= this.streakBanner.duration) this.streakBanner = null;
    }
  }

  /** Handle a click/tap at logical scene coordinates (sx, sy) on 'left' or 'right' panel. */
  handleClick(side, sx, sy) {
    if (this.status !== 'playing') return { status: 'ignored' };

    const hit = hitTestDifference(this.scene, sx, sy, this.foundIds);
    if (hit.status === 'already') {
      return { status: 'already', diff: hit.diff };
    }

    if (hit.status === 'found') {
      return this.applyFind(hit.diff, side);
    }

    // Wrong click penalty
    this.wrongClicks += 1;
    this.streak = 1;
    this.streakTimer = 0;
    this.timeLeft = Math.max(0, this.timeLeft - WRONG_PENALTY_SEC);
    this.misses.push({ x: sx, y: sy, side, age: 0, duration: 0.95 });
    this.announcement = `Miss! -${WRONG_PENALTY_SEC} seconds. ${this.remainingCount} differences left.`;
    if (this.sound) this.sound.playWrong();

    if (this.timeLeft <= 0) {
      this.status = 'timeup';
      this.announcement = 'Time is up! Press R to retry.';
      if (this.sound) this.sound.playTimeUp();
    }
    return { status: 'miss' };
  }

  /** Apply finding a specific difference (used by live clicks and deterministic shot staging). */
  applyFind(diff, side = 'left', silent = false) {
    if (this.foundIds.has(diff.id)) return { status: 'already', diff };

    // Consecutive find within 7s raises multiplier up to x3
    if (this.streakTimer > 0) {
      this.streak = Math.min(3, this.streak + 1);
    } else {
      this.streak = 1;
    }
    this.streakTimer = STREAK_WINDOW;

    const points = BASE_FIND_POINTS * this.streak;
    this.foundIds.add(diff.id);
    this.score += points;
    this.sceneScore += points;

    if (this.activeHint && this.activeHint.diff.id === diff.id) {
      this.activeHint = null;
    }

    const lc = diffCenter(diff, 'left');
    const rc = diffCenter(diff, 'right');
    this.bursts.push({
      diff,
      lx: lc.x,
      ly: lc.y,
      rx: rc.x,
      ry: rc.y,
      side,
      age: 0,
      duration: 1.35,
      points,
      streak: this.streak,
    });
    this.fracturePulse = 1.0;
    this.fractureY = (lc.y + rc.y) * 0.5;

    if (this.streak >= 2) {
      this.streakBanner = {
        streak: this.streak,
        text: `${this.streak}x STREAK`,
        age: 0,
        duration: 1.6,
      };
    }

    if (!silent && this.sound) this.sound.playFind(this.streak);
    this.announcement = `Found ${diff.label}! +${points}. ${this.remainingCount} left.`;

    if (this.remainingCount === 0) {
      this.completeScene(silent);
    }
    return { status: 'found', diff, points, streak: this.streak };
  }

  completeScene(silent = false) {
    const timeBonus = Math.round(this.timeLeft) * 10;
    const isPerfect = this.wrongClicks === 0;
    const perfectBonus = isPerfect ? PERFECT_BONUS : 0;
    const totalBonus = timeBonus + perfectBonus;
    this.score += totalBonus;
    this.sceneScore += totalBonus;

    const timeRatio = this.timeLeft / this.timeLimit;
    let stars = 1;
    if (timeRatio >= 0.35 && this.wrongClicks <= 1) stars = 3;
    else if (timeRatio >= 0.15) stars = 2;

    this.sceneCleared[this.sceneIndex] = true;
    this.sceneStars[this.sceneIndex] = Math.max(this.sceneStars[this.sceneIndex], stars);
    this.sceneBestScores[this.sceneIndex] = Math.max(this.sceneBestScores[this.sceneIndex], this.sceneScore);
    if (isPerfect) this.scenePerfect[this.sceneIndex] = true;
    if (this.sceneIndex + 1 >= this.unlockedScenes) {
      this.unlockedScenes = Math.min(SCENES.length, this.sceneIndex + 2);
    }
    this.saveProgress();

    this.lastClearSummary = {
      sceneName: this.scene.name,
      districtName: this.district.name,
      found: this.totalCount,
      timeLeft: Math.round(this.timeLeft),
      timeBonus,
      isPerfect,
      perfectBonus,
      sceneScore: this.sceneScore,
      stars,
      isFinalScene: this.sceneIndex === SCENES.length - 1,
    };

    this.status = this.sceneIndex === SCENES.length - 1 ? 'campaign' : 'complete';
    this.announcement = `${this.scene.name} complete! ${stars} stars${isPerfect ? ', PERFECT!' : ''}.`;
    if (!silent && this.sound) this.sound.playWin();
  }

  /** Activate a 2s pulsing hint outline on an unfound difference (never auto-finds). */
  useHint(preferredDiffId = null, silent = false) {
    if (this.status !== 'playing') return { ok: false, reason: 'inactive' };
    if (this.hintsLeft <= 0) return { ok: false, reason: 'empty' };
    if (this.hintCooldown > 0) return { ok: false, reason: 'cooldown' };

    let target = null;
    if (preferredDiffId) {
      target = this.scene.differences.find((d) => d.id === preferredDiffId && !this.foundIds.has(d.id)) || null;
    }
    if (!target) {
      target = this.scene.differences.find((d) => !this.foundIds.has(d.id)) || null;
    }
    if (!target) return { ok: false, reason: 'done' };

    this.hintsLeft -= 1;
    this.hintCooldown = HINT_COOLDOWN_SEC;
    this.activeHint = {
      diff: target,
      timer: HINT_DURATION_SEC,
      duration: HINT_DURATION_SEC,
    };
    this.announcement = `Hint highlighted! ${this.hintsLeft} hints remaining.`;
    if (!silent && this.sound) this.sound.playHint();
    return { ok: true, diff: target };
  }
}

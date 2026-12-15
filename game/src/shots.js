// Deterministic screenshot staging for ?shot=cover|burst|late|phone&seed=N.
// Uses real GameEngine rules so every HUD number, ring, burst, and hint is mathematically consistent.

import { SCENES } from './differences.js';

export function parseShotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || 1) || 1;
  return { shot, seed };
}

function findByIds(engine, ids) {
  for (const id of ids) {
    const diff = engine.scene.differences.find((d) => d.id === id);
    if (diff) engine.applyFind(diff, 'left', true);
  }
}

/**
 * Configure engine to the exact requested screenshot composition, freeze randomness/time drift,
 * and return layout options (such as forcing portrait stacked layout for ?shot=phone).
 */
export function stageShot(shot, engine) {
  if (!shot) return { staged: false, forceStacked: false };

  engine.frozen = true;

  if (shot === 'cover') {
    // Morning Market scene 1: 5/8 found, 3 big unfound (red->blue awning, missing cat, extra flag),
    // giant "3 LEFT", timer 1:42 (102s), streak x3, consistent score (100+200+300+300+300 = 1200).
    engine.unlockedScenes = 1;
    engine.sceneCleared.fill(false);
    engine.startScene(0, false);
    findByIds(engine, ['mm1_clock', 'mm1_umbrella', 'mm1_bird', 'mm1_fountain', 'mm1_basket']);
    engine.bursts = [];
    engine.streakBanner = null;
    engine.fracturePulse = 0.25;
    engine.timeLeft = 102; // 1:42
    engine.streak = 3;
    engine.streakTimer = 5.4;
    engine.elapsed = 1.2;
    return { staged: true, forceStacked: false };
  }

  if (shot === 'burst') {
    // Glass Garden scene 5 (index 4): 7/10 found, active gold discovery burst on central koi
    // + "+300" popup + "3x STREAK" banner, hint button showing 2 left.
    engine.unlockedScenes = 5;
    for (let i = 0; i < 4; i += 1) {
      engine.sceneCleared[i] = true;
      engine.sceneStars[i] = 3;
    }
    engine.startScene(4, false);
    // Replay 6 earlier finds, use 1 hint (so 2 hints left), then trigger 7th find for live burst!
    findByIds(engine, ['gg1_finial', 'gg1_sunflower', 'gg1_birdhouse', 'gg1_bee', 'gg1_pot', 'gg1_rosette']);
    engine.bursts = [];
    engine.useHint('gg1_koi', true);
    engine.hintCooldown = 0; // Ready again while showing 2 left
    findByIds(engine, ['gg1_koi']); // 7th find -> +300 burst right at center pond!
    engine.timeLeft = 84; // 1:24
    engine.bursts[0].age = 0.24; // Peak radiant starburst & "+300" popup
    engine.streakBanner.age = 0.24; // Crisp "3x STREAK" banner
    engine.fracturePulse = 0.92;
    engine.elapsed = 1.8;
    return { staged: true, forceStacked: false };
  }

  if (shot === 'late') {
    // Clockwork Station scene 8/12 (index 7): 8/11 found, hint pulse active on express engine cab,
    // district progress 4/6, timer low 0:19 red pulse!
    engine.unlockedScenes = 8;
    for (let i = 0; i < 7; i += 1) {
      engine.sceneCleared[i] = true;
      engine.sceneStars[i] = i < 5 ? 3 : 2;
    }
    engine.startScene(7, false);
    findByIds(engine, [
      'cs2_clock',
      'cs2_signal',
      'cs2_dove',
      'cs2_keystone',
      'cs2_cog',
      'cs2_headlamp',
      'cs2_kiosk',
      'cs2_funnel',
    ]);
    engine.bursts = [];
    engine.streakBanner = null;
    engine.useHint('cs2_loco', true); // Active pulsing gold hint on crimson->blue locomotive!
    engine.activeHint.timer = 1.55;
    engine.timeLeft = 19; // 0:19 urgent red pulse!
    engine.streak = 2;
    engine.streakTimer = 4.2;
    engine.fracturePulse = 0.35;
    engine.elapsed = 0.95;
    return { staged: true, forceStacked: false };
  }

  if (shot === 'phone') {
    // Snowfall Village scene 9/12 (index 8): portrait stacked panels edge-to-edge,
    // 4/12 found, giant "8 LEFT" in bottom HUD, hint/combo chips!
    engine.unlockedScenes = 9;
    for (let i = 0; i < 8; i += 1) {
      engine.sceneCleared[i] = true;
      engine.sceneStars[i] = 3;
    }
    engine.startScene(8, false);
    findByIds(engine, ['sv1_wreath', 'sv1_topper', 'sv1_gondola', 'sv1_bauble']);
    engine.bursts = [];
    engine.streakBanner = null;
    engine.timeLeft = 78; // 1:18
    engine.streak = 3;
    engine.streakTimer = 5.0;
    engine.fracturePulse = 0.25;
    engine.elapsed = 1.1;
    return { staged: true, forceStacked: true };
  }

  // Fallback for any unknown shot name -> Morning Market cover
  engine.startScene(0, false);
  return { staged: true, forceStacked: false };
}

export function getSceneSummaryCounts() {
  return {
    districts: 6,
    scenes: SCENES.length,
    differences: SCENES.reduce((acc, s) => acc + s.differences.length, 0),
  };
}

// SUNSPLIT bootstrap: wires GameEngine, GameRenderer, InputController, SoundEngine, HUD, and modals.

import { SoundEngine } from './audio.js';
import { DISTRICTS, SCENES, TOTAL_DIFFERENCES } from './differences.js';
import { GameEngine } from './engine.js';
import { InputController } from './input.js';
import { GameRenderer } from './render.js';
import { parseShotParams, stageShot } from './shots.js';

const $ = (id) => document.getElementById(id);

const els = {
  app: $('app'),
  stage: $('stage'),
  status: $('status'),
  // Desktop top HUD
  leftCount: $('left-count'),
  foundRatio: $('found-ratio'),
  districtLabel: $('district-label'),
  sceneLabel: $('scene-label'),
  timerValue: $('timer-value'),
  timerFill: $('timer-fill'),
  timerBox: $('timer-box'),
  streakBox: $('streak-box'),
  streakValue: $('streak-value'),
  scoreValue: $('score-value'),
  hintBtn: $('hint-btn'),
  hintCount: $('hint-count'),
  // Bottom bar (desktop district pills + controls)
  districtStrip: $('district-strip'),
  districtProgressChip: $('district-progress-chip'),
  mapBtn: $('map-btn'),
  restartBtn: $('restart-btn'),
  muteBtn: $('mute-btn'),
  // Phone portrait compact top + giant bottom HUD
  phoneDistrict: $('phone-district'),
  phoneTimer: $('phone-timer'),
  phoneTimerFill: $('phone-timer-fill'),
  phoneLeftCount: $('phone-left-count'),
  phoneFoundSub: $('phone-found-sub'),
  phoneHintBtn: $('phone-hint-btn'),
  phoneHintVal: $('phone-hint-val'),
  phoneStreakChip: $('phone-streak-chip'),
  phoneScoreVal: $('phone-score-val'),
  phoneMapBtn: $('phone-map-btn'),
  // Overlays / Modals
  overlay: $('overlay'),
  modalTitle: $('modal-title'),
  modalSubtitle: $('modal-subtitle'),
  modalBody: $('modal-body'),
  modalActions: $('modal-actions'),
};

const sound = new SoundEngine();
const engine = new GameEngine(sound);
const renderer = new GameRenderer(els.stage);

let modalMode = null; // null | 'map' | 'complete' | 'timeup' | 'campaign'
let forceStacked = false;
let lastAnnouncement = '';

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function buildDistrictStrip() {
  els.districtStrip.innerHTML = '';
  for (const d of DISTRICTS) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'dist-dot';
    chip.dataset.district = String(d.index);
    chip.title = `${d.name} (${d.sceneIndices.map((i) => SCENES[i].differences.length).join('+')} diffs)`;
    chip.textContent = `${d.index + 1}`;
    chip.addEventListener('click', () => openDistrictMap());
    els.districtStrip.appendChild(chip);
  }
}

function syncHud() {
  const rem = engine.remainingCount;
  const found = engine.foundCount;
  const total = engine.totalCount;
  const timeStr = formatTime(engine.timeLeft);
  const timePct = Math.max(0, Math.min(100, (engine.timeLeft / engine.timeLimit) * 100));
  const distNum = engine.district.index + 1;
  const sceneNum = engine.sceneIndex + 1;

  // Desktop Top HUD
  els.leftCount.textContent = `${rem} LEFT`;
  els.foundRatio.textContent = `${found}/${total} FOUND`;
  els.districtLabel.textContent = `DISTRICT ${distNum}/${DISTRICTS.length} · ${engine.district.name.toUpperCase()}`;
  els.sceneLabel.textContent = `Scene ${sceneNum}/${SCENES.length}: ${engine.scene.name}`;
  els.timerValue.textContent = timeStr;
  els.timerFill.style.width = `${timePct}%`;
  els.timerBox.classList.toggle('low-time', engine.isLowTime);

  els.streakValue.textContent = `x${engine.streak}`;
  els.streakBox.classList.toggle('hot', engine.streak >= 2);
  els.streakBox.classList.toggle('blazing', engine.streak >= 3);
  els.scoreValue.textContent = engine.score.toLocaleString('en-US');

  const cd = Math.ceil(engine.hintCooldown);
  els.hintCount.textContent = cd > 0 && engine.hintsLeft > 0 ? `${engine.hintsLeft} (${cd}s)` : `${engine.hintsLeft}`;
  els.hintBtn.disabled = engine.hintsLeft <= 0 || engine.hintCooldown > 0 || engine.status !== 'playing';
  els.hintBtn.classList.toggle('active-hint', Boolean(engine.activeHint));

  els.districtProgressChip.textContent = `DISTRICT ${distNum}/6 · SCENE ${sceneNum}/12`;
  els.muteBtn.textContent = sound.muted ? 'SOUND OFF [M]' : 'SOUND ON [M]';

  for (const dot of els.districtStrip.children) {
    const idx = Number(dot.dataset.district);
    const d = DISTRICTS[idx];
    const cleared = d.sceneIndices.every((si) => engine.sceneCleared[si]);
    const active = idx === engine.district.index;
    dot.classList.toggle('active', active);
    dot.classList.toggle('done', cleared);
  }

  // Phone Portrait HUD
  els.phoneDistrict.textContent = `D${distNum}/6 · ${engine.district.name}`;
  els.phoneTimer.textContent = timeStr;
  els.phoneTimer.classList.toggle('low-time', engine.isLowTime);
  els.phoneTimerFill.style.width = `${timePct}%`;
  els.phoneTimerFill.classList.toggle('low-time', engine.isLowTime);
  els.phoneLeftCount.textContent = `${rem} LEFT`;
  els.phoneFoundSub.textContent = `${found}/${total} FOUND`;
  els.phoneHintVal.textContent = cd > 0 && engine.hintsLeft > 0 ? `${engine.hintsLeft} (${cd}s)` : `${engine.hintsLeft}`;
  els.phoneHintBtn.disabled = els.hintBtn.disabled;
  els.phoneStreakChip.textContent = `🔥 x${engine.streak}`;
  els.phoneStreakChip.classList.toggle('hot', engine.streak >= 2);
  els.phoneScoreVal.textContent = `${engine.score.toLocaleString('en-US')} PTS`;

  // Screen-reader live announcement
  if (engine.announcement !== lastAnnouncement) {
    lastAnnouncement = engine.announcement;
    els.status.textContent = engine.announcement;
  }

  // Sync automatic status overlays when playing live
  if (!engine.frozen) {
    if (engine.status === 'complete' && modalMode !== 'complete') openCompleteModal(false);
    else if (engine.status === 'campaign' && modalMode !== 'campaign') openCompleteModal(true);
    else if (engine.status === 'timeup' && modalMode !== 'timeup') openTimeUpModal();
  }
}

function closeModal() {
  modalMode = null;
  els.overlay.classList.add('hidden');
}

function openCompleteModal(isCampaign) {
  modalMode = isCampaign ? 'campaign' : 'complete';
  const sum = engine.lastClearSummary;
  const starGlyphs = '★'.repeat(sum.stars) + '☆'.repeat(3 - sum.stars);

  els.modalTitle.textContent = isCampaign ? 'CAMPAIGN COMPLETE!' : `${sum.sceneName.toUpperCase()} CLEAR!`;
  els.modalSubtitle.textContent = isCampaign
    ? `All 6 Districts · 12 Scenes · ${TOTAL_DIFFERENCES} Differences Mastered`
    : `${sum.districtName} · ${starGlyphs}`;

  els.modalBody.innerHTML = `
    <div class="clear-stars">${starGlyphs}</div>
    ${sum.isPerfect ? '<div class="perfect-badge">✦ PERFECT · ZERO MISSES (+250) ✦</div>' : ''}
    <div class="stat-grid">
      <div class="stat-card"><span>FOUND</span><strong>${sum.found}/${sum.found}</strong></div>
      <div class="stat-card"><span>TIME BONUS</span><strong>+${sum.timeBonus}</strong></div>
      <div class="stat-card"><span>SCENE SCORE</span><strong>${sum.sceneScore}</strong></div>
      <div class="stat-card"><span>TOTAL SCORE</span><strong>${engine.score}</strong></div>
    </div>
  `;

  els.modalActions.innerHTML = '';
  if (!isCampaign) {
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-primary';
    nextBtn.textContent = 'NEXT SCENE [N]';
    nextBtn.addEventListener('click', () => {
      closeModal();
      engine.nextScene();
      syncHud();
    });
    els.modalActions.appendChild(nextBtn);
  } else {
    const againBtn = document.createElement('button');
    againBtn.type = 'button';
    againBtn.className = 'btn-primary';
    againBtn.textContent = 'PLAY FROM DISTRICT 1';
    againBtn.addEventListener('click', () => {
      closeModal();
      engine.startScene(0, false);
      syncHud();
    });
    els.modalActions.appendChild(againBtn);
  }

  const mapBtn = document.createElement('button');
  mapBtn.type = 'button';
  mapBtn.className = 'btn-secondary';
  mapBtn.textContent = 'DISTRICT MAP';
  mapBtn.addEventListener('click', () => openDistrictMap());
  els.modalActions.appendChild(mapBtn);

  els.overlay.classList.remove('hidden');
}

function openTimeUpModal() {
  modalMode = 'timeup';
  els.modalTitle.textContent = 'TIME UP!';
  els.modalSubtitle.textContent = `${engine.district.name} · ${engine.foundCount}/${engine.totalCount} Found`;
  els.modalBody.innerHTML = `
    <p class="modal-note">Only <strong>${engine.remainingCount}</strong> differences remained before sunset! Try again with a fresh clock.</p>
  `;
  els.modalActions.innerHTML = '';
  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className = 'btn-primary';
  retryBtn.textContent = 'RETRY SCENE [R]';
  retryBtn.addEventListener('click', () => {
    closeModal();
    engine.restartScene();
    syncHud();
  });
  els.modalActions.appendChild(retryBtn);

  const mapBtn = document.createElement('button');
  mapBtn.type = 'button';
  mapBtn.className = 'btn-secondary';
  mapBtn.textContent = 'DISTRICT MAP';
  mapBtn.addEventListener('click', () => openDistrictMap());
  els.modalActions.appendChild(mapBtn);
  els.overlay.classList.remove('hidden');
}

function openDistrictMap() {
  modalMode = 'map';
  els.modalTitle.textContent = 'SUNSPLIT · 6 DISTRICTS';
  els.modalSubtitle.textContent = `12 Sunlit Scenes · ${TOTAL_DIFFERENCES} Authored Differences · ★ ${engine.totalStars}/36`;

  const grid = document.createElement('div');
  grid.className = 'district-grid';

  for (const d of DISTRICTS) {
    const card = document.createElement('div');
    card.className = 'district-card';
    card.style.borderTopColor = d.accent;
    const totalD = d.sceneIndices.reduce((a, i) => a + SCENES[i].differences.length, 0);
    card.innerHTML = `<div class="dc-head"><strong>${d.index + 1}. ${d.name}</strong><span>${d.timeLimit}s · ${totalD} diffs</span></div>`;

    const row = document.createElement('div');
    row.className = 'dc-scenes';
    for (const si of d.sceneIndices) {
      const s = SCENES[si];
      const unlocked = si < engine.unlockedScenes;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-pick';
      if (si === engine.sceneIndex) btn.classList.add('current');
      if (engine.sceneCleared[si]) btn.classList.add('cleared');
      btn.disabled = !unlocked;
      const stars = engine.sceneStars[si];
      const starTxt = stars > 0 ? '★'.repeat(stars) : unlocked ? 'PLAY' : 'LOCKED';
      btn.innerHTML = `<span>${si + 1}. ${s.name}</span><em>${s.differences.length} diffs · ${starTxt}</em>`;
      btn.addEventListener('click', () => {
        closeModal();
        engine.startScene(si, true);
        syncHud();
      });
      row.appendChild(btn);
    }
    card.appendChild(row);
    grid.appendChild(card);
  }

  els.modalBody.innerHTML = '';
  els.modalBody.appendChild(grid);
  els.modalActions.innerHTML = '';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn-primary';
  closeBtn.textContent = 'RESUME SCENE [ESC]';
  closeBtn.addEventListener('click', () => closeModal());
  els.modalActions.appendChild(closeBtn);
  els.overlay.classList.remove('hidden');
}

const input = new InputController(els.stage, renderer, {
  isModalOpen: () => modalMode !== null,
  onPanelClick: (side, sx, sy) => {
    if (modalMode !== null) return;
    engine.handleClick(side, sx, sy);
    syncHud();
  },
  onHint: () => {
    if (modalMode !== null) return;
    engine.useHint();
    syncHud();
  },
  onMute: () => {
    sound.toggleMute();
    syncHud();
  },
  onRestart: () => {
    closeModal();
    engine.restartScene();
    syncHud();
  },
  onNext: () => {
    if (engine.status === 'complete') {
      closeModal();
      engine.nextScene();
      syncHud();
    }
  },
  onToggleMap: () => {
    if (modalMode === 'map') closeModal();
    else if (modalMode === null) openDistrictMap();
  },
  onPrimaryAction: () => {
    if (modalMode === 'complete') {
      closeModal();
      engine.nextScene();
      syncHud();
    } else if (modalMode === 'timeup') {
      closeModal();
      engine.restartScene();
      syncHud();
    } else if (modalMode === 'map') {
      closeModal();
    }
  },
});

// Wire HUD buttons
els.hintBtn.addEventListener('click', () => { engine.useHint(); syncHud(); });
els.phoneHintBtn.addEventListener('click', () => { engine.useHint(); syncHud(); });
els.restartBtn.addEventListener('click', () => { closeModal(); engine.restartScene(); syncHud(); });
els.muteBtn.addEventListener('click', () => { sound.toggleMute(); syncHud(); });
els.mapBtn.addEventListener('click', () => openDistrictMap());
els.phoneMapBtn.addEventListener('click', () => openDistrictMap());

function updateLayoutMode() {
  const isPortraitPhone = forceStacked || (window.innerHeight > window.innerWidth && window.innerWidth < 760);
  els.app.classList.toggle('phone-mode', isPortraitPhone);
  renderer.resize(isPortraitPhone);
}

window.addEventListener('resize', () => {
  updateLayoutMode();
  renderer.render(engine, input.cursor);
});

// Expose read-only inspection hook for automated verification & shot readiness
window.__sunsplit = { engine, renderer, input, DISTRICTS, SCENES, TOTAL_DIFFERENCES };

// Boot sequence
buildDistrictStrip();
const { shot } = parseShotParams();
if (shot) {
  const result = stageShot(shot, engine);
  forceStacked = result.forceStacked;
}

updateLayoutMode();
syncHud();
renderer.render(engine, input.cursor);

if (shot) {
  // Re-measure after CSS phone-mode settles and guarantee deterministic ready flag
  requestAnimationFrame(() => {
    updateLayoutMode();
    syncHud();
    renderer.render(engine, input.cursor);
    window.__shotReady = true;
  });
} else {
  let prev = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
    prev = now;
    input.step(dt);
    engine.step(dt);
    syncHud();
    renderer.render(engine, input.cursor);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

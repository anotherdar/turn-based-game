/**
 * UI — renders state to the DOM. No game rules here.
 */

import { SPELLS, STATUS } from './constants.js';
import { hpPercent, manaPercent } from './entities.js';

const els = {};

const STATUS_STYLES = {
  [STATUS.POISON]: 'bg-green-800 text-green-200',
  [STATUS.SHIELD]: 'bg-blue-800 text-blue-200',
  [STATUS.EMPOWER]: 'bg-amber-800 text-amber-200',
  [STATUS.WEAKEN]: 'bg-purple-800 text-purple-200',
};

export function initUI() {
  els.heroName      = document.getElementById('hero-name');
  els.heroHpText    = document.getElementById('hero-hp-text');
  els.heroHpBar     = document.getElementById('hero-hp-bar');
  els.heroManaText  = document.getElementById('hero-mana-text');
  els.heroManaBar   = document.getElementById('hero-mana-bar');
  els.heroStatus    = document.getElementById('hero-status');
  els.enemyName     = document.getElementById('enemy-name');
  els.enemyHpText   = document.getElementById('enemy-hp-text');
  els.enemyHpBar    = document.getElementById('enemy-hp-bar');
  els.enemyStatus   = document.getElementById('enemy-status');
  els.turnIndicator = document.getElementById('turn-indicator');
  els.waveIndicator = document.getElementById('wave-indicator');
  els.battleLog     = document.getElementById('battle-log');
  els.actionBtns    = document.querySelectorAll('.action-btn');
  els.spellBtns     = document.querySelectorAll('.spell-btn');
  els.overlay       = document.getElementById('overlay');
  els.overlayTitle  = document.getElementById('overlay-title');
  els.overlayMsg    = document.getElementById('overlay-message');
  els.overlayBtn    = document.getElementById('overlay-btn');
  els.heroSprite    = document.getElementById('hero-sprite');
  els.enemySprite   = document.getElementById('enemy-sprite');
}

function renderStatuses(container, statuses, isDefending) {
  const badges = statuses.map(
    (s) => `<span class="pixel-badge ${STATUS_STYLES[s.type]}">${s.type} ${s.turns}</span>`
  );
  if (isDefending) badges.push('<span class="pixel-badge bg-slate-700 text-slate-300">DEF</span>');
  container.innerHTML = badges.join('');
}

function renderEntity(entity, nameEl, hpTextEl, hpBarEl, statusEl, spriteEl) {
  nameEl.textContent = entity.name;
  hpTextEl.textContent = `HP ${entity.hp} / ${entity.maxHp}`;
  hpBarEl.style.width = `${hpPercent(entity)}%`;
  renderStatuses(statusEl, entity.statuses, entity.isDefending);
  if (spriteEl && entity.sprite) spriteEl.src = entity.sprite;
}

function overlayContent(state) {
  if (state.outcome === 'won') {
    return { title: 'Victory!', msg: `${state.enemy.name} defeated.`, btn: 'Next enemy →', show: true };
  }
  if (state.outcome === 'campaign') {
    return { title: 'Campaign Complete!', msg: 'You cleared all enemies.', btn: 'Play again', show: true };
  }
  if (state.outcome === 'lost') {
    return { title: 'Defeated', msg: 'Your journey ends here.', btn: 'Try again', show: true };
  }
  return { show: false };
}

export function render(state) {
  renderEntity(state.hero, els.heroName, els.heroHpText, els.heroHpBar, els.heroStatus, els.heroSprite);
  renderEntity(state.enemy, els.enemyName, els.enemyHpText, els.enemyHpBar, els.enemyStatus, els.enemySprite);

  els.heroManaText.textContent = `MP ${state.hero.mana} / ${state.hero.maxMana}`;
  els.heroManaBar.style.width = `${manaPercent(state.hero)}%`;

  els.waveIndicator.textContent = `Battle ${state.enemyIndex + 1} / ${state.enemyTotal}`;

  if (state.battleOver) {
    els.turnIndicator.textContent = 'Battle ended';
  } else if (state.isProcessing) {
    els.turnIndicator.textContent = 'Resolving…';
  } else {
    els.turnIndicator.textContent = state.turn === 'player' ? 'Your turn' : 'Enemy turn';
  }

  els.battleLog.innerHTML = state.log
    .map((line) => `<li class="text-slate-300">&gt; ${line}</li>`)
    .join('');
  els.battleLog.scrollTop = els.battleLog.scrollHeight;

  const canAct = state.turn === 'player' && !state.battleOver && !state.isProcessing;
  els.actionBtns.forEach((btn) => {
    btn.disabled = !canAct;
    btn.classList.toggle('opacity-50', !canAct);
    btn.classList.toggle('cursor-not-allowed', !canAct);
  });

  els.spellBtns.forEach((btn) => {
    const cost = Number(btn.dataset.manaCost);
    const canCast = canAct && state.hero.mana >= cost;
    btn.disabled = !canCast;
    btn.classList.toggle('opacity-50', !canCast);
    btn.classList.toggle('cursor-not-allowed', !canCast);
  });

  const overlay = overlayContent(state);
  els.overlay.classList.toggle('hidden', !overlay.show);
  if (overlay.show) {
    els.overlayTitle.textContent = overlay.title;
    els.overlayMsg.textContent = overlay.msg;
    els.overlayBtn.textContent = overlay.btn;
  }
}

export function onOverlayClick(handler) {
  els.overlayBtn.addEventListener('click', handler);
}

/**
 * MAIN — bootstraps the app and connects modules.
 */

import { initAudio, toggleMute } from './audio.js';
import { continueCampaign, handlePlayerAction } from './combat.js';
import { EVENTS, on } from './events.js';
import { initScene } from './scene.js';
import { getState, resetCampaign, addLog } from './state.js';
import { initUI, onOverlayClick, render } from './ui.js';

function refresh() {
  render(getState());
}

function boot() {
  initScene();
  initAudio();
  initUI();
  addLog('⚔️ Battle started! Defeat all enemies to win.');
  refresh();

  document.getElementById('mute-btn').addEventListener('click', () => {
    const muted = toggleMute();
    document.getElementById('mute-btn').textContent = muted ? '🔇 OFF' : '🔊 SND';
  });

  document.getElementById('actions').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn) return;
    handlePlayerAction(btn.dataset.action);
  });

  document.getElementById('spells').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn) return;
    handlePlayerAction(btn.dataset.action);
  });

  onOverlayClick(() => {
    const { outcome } = getState();
    if (outcome === 'won') continueCampaign();
    else resetCampaign();
    addLog('⚔️ A new battle begins!');
    refresh();
  });

  on(EVENTS.STATE_CHANGED, refresh);
}

boot();

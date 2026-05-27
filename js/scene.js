/**
 * SCENE — static background + combat visual feedback.
 */

const els = {};

export function initScene() {
  els.heroPanel = document.getElementById('hero-panel');
  els.enemyPanel = document.getElementById('enemy-panel');
  els.heroSprite = document.getElementById('hero-sprite');
  els.enemySprite = document.getElementById('enemy-sprite');
}

function animate(el, className, ms = 400) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  setTimeout(() => el.classList.remove(className), ms);
}

export function shakePanel(target) {
  const panel = target === 'hero' ? els.heroPanel : els.enemyPanel;
  if (!panel) return;
  panel.classList.remove('panel-shake', 'panel-shake-hero', 'panel-shake-enemy');
  void panel.offsetWidth;
  panel.classList.add('panel-shake', target === 'hero' ? 'panel-shake-hero' : 'panel-shake-enemy');
  setTimeout(() => panel.classList.remove('panel-shake', 'panel-shake-hero', 'panel-shake-enemy'), 350);
}

export function lungeSprite(target) {
  const sprite = target === 'hero' ? els.heroSprite : els.enemySprite;
  animate(sprite, target === 'hero' ? 'sprite-lunge-hero' : 'sprite-lunge-enemy', 250);
}

export function flashSpell(target) {
  const sprite = target === 'hero' ? els.heroSprite : els.enemySprite;
  animate(sprite, 'sprite-spell', 400);
}

export function setEnemySprite(src) {
  if (els.enemySprite) els.enemySprite.src = src;
}

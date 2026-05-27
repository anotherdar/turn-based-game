/**
 * AUDIO — SFX + looping chiptune battle melody.
 * Browsers require a user gesture before audio; init() unlocks on first click.
 */

const SOUNDS = {
  hit: 'assets/sounds/hit.wav',
  heavyHit: 'assets/sounds/heavy-hit.wav',
  spell: 'assets/sounds/spell.wav',
  heal: 'assets/sounds/heal.wav',
  defend: 'assets/sounds/defend.wav',
  poison: 'assets/sounds/poison.wav',
  buff: 'assets/sounds/buff.wav',
  debuff: 'assets/sounds/debuff.wav',
  victory: 'assets/sounds/victory.wav',
  defeat: 'assets/sounds/defeat.wav',
  enemyTurn: 'assets/sounds/enemy-turn.wav',
  ambient: 'assets/sounds/ambient.wav',
};

const AMBIENT_VOLUME = 0.08;

const cache = {};
let muted = false;
let ambient = null;
let unlocked = false;

function loadSound(id) {
  if (cache[id]) return cache[id];
  const audio = new Audio(SOUNDS[id]);
  audio.preload = 'auto';
  cache[id] = audio;
  return audio;
}

function preloadAll() {
  Object.keys(SOUNDS).forEach(loadSound);
}

function playSfx(id, volume = 1) {
  if (muted || !unlocked) return;
  const clip = loadSound(id).cloneNode();
  clip.volume = Math.min(1, volume);
  clip.play().catch(() => {});
}

function startMelody() {
  if (ambient) return;
  ambient = loadSound('ambient');
  ambient.loop = true;
  ambient.volume = muted ? 0 : AMBIENT_VOLUME;
  ambient.play().catch(() => {});
}

export function initAudio() {
  preloadAll();

  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    startMelody();
    document.removeEventListener('click', unlock);
    document.removeEventListener('keydown', unlock);
  };

  document.addEventListener('click', unlock);
  document.addEventListener('keydown', unlock);
}

export function toggleMute() {
  muted = !muted;
  if (ambient) ambient.volume = muted ? 0 : AMBIENT_VOLUME;
  return muted;
}

export function isMuted() {
  return muted;
}

export function playSound(name) {
  const map = {
    hit: ['hit', 0.7],
    heavyHit: ['heavyHit', 0.85],
    spell: ['spell', 0.65],
    heal: ['heal', 0.7],
    defend: ['defend', 0.6],
    poison: ['poison', 0.55],
    buff: ['buff', 0.65],
    debuff: ['debuff', 0.6],
    victory: ['victory', 0.75],
    defeat: ['defeat', 0.7],
    enemyTurn: ['enemyTurn', 0.4],
  };

  const entry = map[name];
  if (!entry) return;
  playSfx(entry[0], entry[1]);
}

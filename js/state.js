/**
 * STATE — single source of truth.
 * Only this module mutates the raw state object.
 */

import { ENEMY_ROSTER } from './constants.js';
import { Enemy, Hero } from './entities.js';

const state = {
  turn: 'player',
  battleOver: false,
  outcome: null, // null | 'won' | 'lost' | 'campaign'
  enemyIndex: 0,
  hero: new Hero(),
  enemy: new Enemy(ENEMY_ROSTER[0]),
  log: [],
  isProcessing: false,
};

function cloneFighter(fighter) {
  const copy = Object.assign(Object.create(Object.getPrototypeOf(fighter)), fighter);
  copy.statuses = fighter.statuses.map((s) => ({ ...s }));
  return copy;
}

export function getState() {
  return {
    turn: state.turn,
    battleOver: state.battleOver,
    outcome: state.outcome,
    enemyIndex: state.enemyIndex,
    enemyTotal: ENEMY_ROSTER.length,
    hero: cloneFighter(state.hero),
    enemy: cloneFighter(state.enemy),
    log: [...state.log],
    isProcessing: state.isProcessing,
  };
}

export function getHero() { return state.hero; }
export function getEnemy() { return state.enemy; }
export function getTurn() { return state.turn; }
export function isBattleOver() { return state.battleOver; }
export function isProcessing() { return state.isProcessing; }

export function addLog(message) {
  state.log.push(message);
}

export function setTurn(turn) {
  state.turn = turn;
}

export function setProcessing(value) {
  state.isProcessing = value;
}

export function setBattleOver(outcome) {
  state.battleOver = true;
  state.outcome = outcome;
}

export function resetHeroForNextBattle() {
  state.hero.isDefending = false;
  state.hero.statuses = state.hero.statuses.filter((s) => s.type !== 'shield');
}

export function loadNextEnemy() {
  state.enemyIndex += 1;
  if (state.enemyIndex >= ENEMY_ROSTER.length) return false;

  state.enemy = new Enemy(ENEMY_ROSTER[state.enemyIndex]);
  state.battleOver = false;
  state.outcome = null;
  state.turn = 'player';
  resetHeroForNextBattle();
  return true;
}

export function resetCampaign() {
  state.turn = 'player';
  state.battleOver = false;
  state.outcome = null;
  state.enemyIndex = 0;
  state.hero = new Hero();
  state.enemy = new Enemy(ENEMY_ROSTER[0]);
  state.log = [];
  state.isProcessing = false;
}

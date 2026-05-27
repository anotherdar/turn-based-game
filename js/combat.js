/**
 * COMBAT — all game rules live here.
 * Reads/writes state; emits events when something big happens.
 */

import {
  ACTIONS, BUFF, DAMAGE, DEBUFF, MANA, SPELLS, STATUS, TURN_DELAY_MS,
} from './constants.js';
import { playSound } from './audio.js';
import { rollDamage } from './entities.js';
import { EVENTS, emit } from './events.js';
import { flashSpell, lungeSprite, shakePanel } from './scene.js';
import {
  addLog,
  getEnemy,
  getHero,
  getTurn,
  isBattleOver,
  isProcessing,
  loadNextEnemy,
  setBattleOver,
  setProcessing,
  setTurn,
} from './state.js';

function notify() {
  emit(EVENTS.STATE_CHANGED);
}

function delay(ms = TURN_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function applyHeroDamage(enemy, rawDamage) {
  const hero = getHero();
  let damage = rawDamage;

  if (hero.hasStatus(STATUS.EMPOWER)) {
    damage = Math.round(damage * (1 + BUFF.EMPOWER_BONUS));
    addLog('✨ Empowered strike!');
  }

  return applyDamage(enemy, damage);
}

function applyEnemyDamage(hero, rawDamage) {
  const enemy = getEnemy();
  let damage = rawDamage;

  if (enemy.hasStatus(STATUS.WEAKEN)) {
    damage = Math.round(damage * (1 - DEBUFF.WEAKEN_REDUCTION));
  }

  return applyDamage(hero, damage);
}

function applyDamage(target, rawDamage, { ignoreShield = false } = {}) {
  let damage = rawDamage;

  if (target.isDefending) {
    damage = Math.round(damage * (1 - DAMAGE.DEFEND_REDUCTION));
    target.isDefending = false;
  }

  if (!ignoreShield && target.hasStatus(STATUS.SHIELD)) {
    const blocked = Math.min(damage, DAMAGE.SHIELD_BLOCK);
    damage -= blocked;
    target.removeStatus(STATUS.SHIELD);
    addLog(`🛡️ Shield blocks ${blocked} damage!`);
  }

  const dealt = target.takeDamage(damage);
  return dealt;
}

function fxHit(target, type = 'hit') {
  shakePanel(target);
  playSound(type === 'heavy' ? 'heavyHit' : 'hit');
}

function fxSpell(caster) {
  flashSpell(caster);
  lungeSprite(caster);
}

function tickStatuses(fighter) {
  const lines = fighter.tickStatuses();
  lines.forEach(addLog);
}

function trySpendMana(hero, cost) {
  if (hero.spendMana(cost)) return true;
  addLog(`🔮 Not enough mana! Need ${cost}, have ${hero.mana}.`);
  notify();
  return false;
}

function regenMana(hero) {
  const before = hero.mana;
  hero.restoreMana(MANA.REGEN_PER_TURN);
  const gained = hero.mana - before;
  if (gained > 0) addLog(`💧 Regenerated ${gained} mana.`);
}

function checkKO() {
  const hero = getHero();
  const enemy = getEnemy();

  if (!enemy.isAlive) {
    addLog(`💀 ${enemy.name} is defeated!`);
    emit(EVENTS.ENEMY_DEFEATED, { enemy: enemy.name });
    setBattleOver('won');
    playSound('victory');
    notify();
    return true;
  }

  if (!hero.isAlive) {
    addLog('💔 You have been defeated…');
    setBattleOver('lost');
    emit(EVENTS.BATTLE_LOST);
    playSound('defeat');
    notify();
    return true;
  }

  return false;
}

async function runEnemyTurn() {
  setTurn('enemy');
  playSound('enemyTurn');
  notify();

  await delay();

  const hero = getHero();
  const enemy = getEnemy();

  tickStatuses(enemy);
  if (checkKO()) return;

  const action = enemy.pickAction(hero);

  if (action === 'heavy') {
    const raw = rollDamage(enemy.attackRange) + 6;
    lungeSprite('enemy');
    const dealt = applyEnemyDamage(hero, raw);
    fxHit('hero', 'heavy');
    addLog(`💥 ${enemy.name} lands a heavy blow for ${dealt}!`);
  } else if (action === 'poison') {
    hero.addStatus(STATUS.POISON, 3);
    fxSpell('enemy');
    playSound('poison');
    addLog(`🧪 ${enemy.name} poisons you!`);
  } else {
    const raw = rollDamage(enemy.attackRange);
    lungeSprite('enemy');
    const dealt = applyEnemyDamage(hero, raw);
    fxHit('hero');
    addLog(`👹 ${enemy.name} attacks for ${dealt} damage.`);
  }

  if (checkKO()) return;

  tickStatuses(hero);
  if (checkKO()) return;

  setTurn('player');
  regenMana(hero);
  setProcessing(false);
  notify();
}

export async function handlePlayerAction(action) {
  if (isBattleOver() || isProcessing()) return;
  if (getTurn() !== 'player') {
    addLog('Wait — it\'s not your turn!');
    notify();
    return;
  }

  setProcessing(true);

  const hero = getHero();
  const enemy = getEnemy();

  tickStatuses(hero);
  if (checkKO()) { setProcessing(false); return; }

  switch (action) {
    case ACTIONS.ATTACK: {
      lungeSprite('hero');
      const dealt = applyHeroDamage(enemy, rollDamage(DAMAGE.ATTACK));
      fxHit('enemy');
      addLog(`⚔️ You attack for ${dealt} damage.`);
      break;
    }
    case ACTIONS.DEFEND: {
      hero.isDefending = true;
      playSound('defend');
      addLog('🛡️ You brace for impact — next hit reduced 50%.');
      break;
    }
    case ACTIONS.POWER_STRIKE: {
      fxSpell('hero');
      playSound('spell');
      const dealt = applyHeroDamage(enemy, rollDamage(DAMAGE.POWER_STRIKE));
      fxHit('enemy', 'heavy');
      addLog(`✨ Power Strike hits for ${dealt}!`);
      break;
    }
    case ACTIONS.POISON: {
      fxSpell('hero');
      playSound('poison');
      enemy.addStatus(STATUS.POISON, 3);
      addLog(`☠️ You poison ${enemy.name} for 3 turns!`);
      break;
    }
    case ACTIONS.SPELL_HEAL: {
      if (!trySpendMana(hero, SPELLS.HEAL.cost)) {
        setProcessing(false);
        return;
      }
      fxSpell('hero');
      playSound('heal');
      const before = hero.hp;
      hero.heal(SPELLS.HEAL.heal);
      addLog(`💚 Heal restores ${hero.hp - before} HP. (−${SPELLS.HEAL.cost} mana)`);
      break;
    }
    case ACTIONS.SPELL_BUFF: {
      if (!trySpendMana(hero, SPELLS.BUFF.cost)) {
        setProcessing(false);
        return;
      }
      fxSpell('hero');
      playSound('buff');
      hero.addStatus(STATUS.EMPOWER, SPELLS.BUFF.empowerTurns);
      addLog(`⬆️ Empower — next attacks deal +40% damage! (−${SPELLS.BUFF.cost} mana)`);
      break;
    }
    case ACTIONS.SPELL_DEBUFF: {
      if (!trySpendMana(hero, SPELLS.DEBUFF.cost)) {
        setProcessing(false);
        return;
      }
      fxSpell('hero');
      playSound('debuff');
      enemy.addStatus(STATUS.WEAKEN, SPELLS.DEBUFF.weakenTurns);
      addLog(`⬇️ Weaken — ${enemy.name} deals 30% less damage! (−${SPELLS.DEBUFF.cost} mana)`);
      break;
    }
    default:
      addLog('Unknown action.');
      setProcessing(false);
      notify();
      return;
  }

  if (checkKO()) { setProcessing(false); return; }

  tickStatuses(enemy);
  if (checkKO()) { setProcessing(false); return; }

  await runEnemyTurn();
}

export function continueCampaign() {
  const loaded = loadNextEnemy();
  if (!loaded) {
    setBattleOver('campaign');
    playSound('victory');
    emit(EVENTS.CAMPAIGN_COMPLETE);
  } else {
    addLog(`—— New foe appears: ${getEnemy().name}! ——`);
    emit(EVENTS.BATTLE_WON);
  }
  setProcessing(false);
  notify();
}

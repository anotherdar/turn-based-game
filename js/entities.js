/**
 * ENTITIES — classes model game actors (Phase 4).
 * Methods live on the object so behavior stays with data.
 */

import { ASSETS, DAMAGE, MANA, STATUS } from './constants.js';

export class Fighter {
  constructor({ name, maxHp, emoji = '🛡️' }) {
    this.name = name;
    this.maxHp = maxHp;
    this.hp = maxHp;
    this.emoji = emoji;
    this.statuses = [];
    this.isDefending = false;
  }

  get isAlive() {
    return this.hp > 0;
  }

  takeDamage(raw) {
    const amount = Math.max(0, Math.round(raw));
    this.hp = Math.max(0, this.hp - amount);
    return amount;
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  addStatus(type, turns) {
    const existing = this.statuses.find((s) => s.type === type);
    if (existing) {
      existing.turns = Math.max(existing.turns, turns);
      return;
    }
    this.statuses.push({ type, turns });
  }

  hasStatus(type) {
    return this.statuses.some((s) => s.type === type);
  }

  removeStatus(type) {
    this.statuses = this.statuses.filter((s) => s.type !== type);
  }

  /** Called at the start of this fighter's turn */
  tickStatuses() {
    const messages = [];

    this.statuses.forEach((status) => {
      if (status.type === STATUS.POISON) {
        const dealt = this.takeDamage(DAMAGE.POISON_TICK);
        messages.push(`☠️ ${this.name} takes ${dealt} poison damage.`);
      }
    });

    this.statuses = this.statuses
      .map((s) => ({ ...s, turns: s.turns - 1 }))
      .filter((s) => s.turns > 0);

    return messages;
  }
}

export class Hero extends Fighter {
  constructor() {
    super({ name: 'Hero', maxHp: 100, emoji: '🛡️' });
    this.sprite = ASSETS.HERO;
    this.maxMana = MANA.MAX;
    this.mana = MANA.MAX;
  }

  spendMana(cost) {
    if (this.mana < cost) return false;
    this.mana -= cost;
    return true;
  }

  restoreMana(amount) {
    this.mana = Math.min(this.maxMana, this.mana + amount);
  }
}

export class Enemy extends Fighter {
  constructor({ name, maxHp, attack, emoji, sprite }) {
    super({ name, maxHp, emoji });
    this.attackRange = attack;
    this.sprite = sprite;
  }

  /** Simple AI — heavier hits when hero is low */
  pickAction(hero) {
    if (hero.hp < 30 && Math.random() < 0.4) return 'heavy';
    if (Math.random() < 0.15) return 'poison';
    return 'attack';
  }
}

export function hpPercent(entity) {
  return Math.max(0, Math.round((entity.hp / entity.maxHp) * 100));
}

export function manaPercent(hero) {
  return Math.max(0, Math.round((hero.mana / hero.maxMana) * 100));
}

export function rollDamage([min, max]) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * CONSTANTS — single place for config values.
 * Change numbers here, not scattered through combat logic.
 */

export const ACTIONS = {
  ATTACK: 'attack',
  DEFEND: 'defend',
  POWER_STRIKE: 'skill-1',
  POISON: 'skill-2',
  SPELL_HEAL: 'spell-heal',
  SPELL_BUFF: 'spell-buff',
  SPELL_DEBUFF: 'spell-debuff',
};

export const STATUS = {
  POISON: 'poison',
  SHIELD: 'shield',
  EMPOWER: 'empower',
  WEAKEN: 'weaken',
};

export const MANA = {
  MAX: 50,
  REGEN_PER_TURN: 8,
};

export const SPELLS = {
  HEAL: { cost: 15, heal: 25 },
  BUFF: { cost: 12, empowerTurns: 2 },
  DEBUFF: { cost: 10, weakenTurns: 3 },
};

export const BUFF = {
  EMPOWER_BONUS: 0.4,
};

export const DEBUFF = {
  WEAKEN_REDUCTION: 0.3,
};

export const DAMAGE = {
  ATTACK: [10, 18],
  POWER_STRIKE: [22, 32],
  POISON_TICK: 6,
  DEFEND_REDUCTION: 0.5,
  SHIELD_BLOCK: 10,
};

export const ASSETS = {
  HERO: 'assets/images/hero.svg',
};

export const ENEMY_ROSTER = [
  { id: 'goblin', name: 'Goblin', maxHp: 60, attack: [6, 12], emoji: '👹', sprite: 'assets/images/enemies/goblin.svg' },
  { id: 'orc', name: 'Orc', maxHp: 90, attack: [10, 16], emoji: '🧌', sprite: 'assets/images/enemies/orc.svg' },
  { id: 'mage', name: 'Dark Mage', maxHp: 75, attack: [12, 20], emoji: '🧙', sprite: 'assets/images/enemies/mage.svg' },
];

export const TURN_DELAY_MS = 700;

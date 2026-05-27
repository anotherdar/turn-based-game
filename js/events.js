/**
 * EVENT BUS — pub/sub pattern (Phase 4).
 * Modules talk through events instead of calling each other directly.
 */

const listeners = {};

export function on(event, handler) {
  if (!listeners[event]) listeners[event] = [];
  listeners[event].push(handler);
}

export function off(event, handler) {
  if (!listeners[event]) return;
  listeners[event] = listeners[event].filter((h) => h !== handler);
}

export function emit(event, payload) {
  (listeners[event] ?? []).forEach((handler) => handler(payload));
}

export const EVENTS = {
  STATE_CHANGED: 'state:changed',
  BATTLE_WON: 'battle:won',
  BATTLE_LOST: 'battle:lost',
  ENEMY_DEFEATED: 'enemy:defeated',
  CAMPAIGN_COMPLETE: 'campaign:complete',
};

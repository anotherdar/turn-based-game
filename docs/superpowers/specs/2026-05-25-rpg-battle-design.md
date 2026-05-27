# RPG Turn-Based Battle — Design Spec

## Goal
Educational turn-based RPG (player vs enemy) built with vanilla HTML, Tailwind CDN, and ES modules. Single app that grows through 4 phases, teaching JS from basics to architecture.

## Constraints
- Multi-file structure from day one (students know modules)
- No build step — open `index.html` via local server or file with module support
- Progressive complexity: basics → logic → state/effects → architecture

## Final Scope (Medium — Option B)
- Hero vs multiple enemies (sequential battles)
- Actions: Attack, Defend, 2–3 Skills
- Status effects: Poison, Shield
- Battle log, HP bars, win/lose screens

## File Structure
```
index.html
js/
  main.js       — entry point, bootstraps app, wires events
  state.js      — single source of truth for game state
  ui.js         — DOM reads/writes only (no game rules)
  combat.js     — turn logic, damage, status resolution
  entities.js   — Player/Enemy factories and helpers
  constants.js  — shared numbers, action IDs, enemy roster
```

## Phase Plan

| Phase | Deliverable | JS Concepts |
|-------|-------------|-------------|
| 1 | UI + clicks update log & state display | DOM, events, variables, objects, imports |
| 2 | Full turn loop, HP changes, win/lose | functions, conditionals, immutability patterns |
| 3 | Skills + poison/shield | arrays, methods, tick/update patterns |
| 4 | Enemy roster, classes, event bus | classes, modules, pub/sub, separation of concerns |

## Data Flow
```
User click → main.js → combat.js (rules) → state.js (mutate) → ui.js (render)
```

## UI Layout
- Header: battle title + turn indicator
- Left: hero card (name, HP bar, status badges)
- Right: enemy card
- Bottom: action buttons (Attack, Defend, Skills)
- Footer: scrolling battle log

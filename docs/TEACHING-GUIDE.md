# Battle Quest — Complete Teacher Guide (Zero to Hero)

This document walks you through **every file, every pattern, and every line of code** — from an empty folder to a finished turn-based RPG. Teach it in **4 lessons**. Students type along; you explain *what* each piece does and *why* it exists.

---

## Table of Contents

1. [Setup](#1-setup)
2. [Architecture we are building](#2-architecture-we-are-building)
3. [Lesson 1 — HTML, DOM, Events, Modules](#lesson-1--html-dom-events-modules)
4. [Lesson 2 — Turn loop, damage, win/lose](#lesson-2--turn-loop-damage-winlose)
5. [Lesson 3 — Skills and status effects](#lesson-3--skills-and-status-effects)
6. [Lesson 4 — Classes, roster, event bus](#lesson-4--classes-roster-event-bus)
7. [Patterns cheat sheet](#patterns-cheat-sheet)
8. [Student exercises](#student-exercises)

---

## 1. Setup

### Create the folder structure

```bash
mkdir battle-quest
cd battle-quest
mkdir js
```

Your tree should look like:

```
battle-quest/
├── index.html        ← we create this in Lesson 1
└── js/
    ├── main.js       ← entry point
    ├── state.js      ← data
    ├── ui.js         ← DOM
    ├── combat.js     ← rules
    ├── entities.js   ← hero/enemy
    ├── constants.js  ← config
    └── events.js     ← pub/sub (Lesson 4)
```

### Run a local server

ES modules **do not work** when you double-click `index.html`. Browsers block `import` over `file://`.

```bash
python3 -m http.server 8080
```

Open: `http://localhost:8080`

---

## 2. Architecture we are building

We use **Separation of Concerns** — each file has one job:

```
User clicks button
       ↓
   main.js        ← wires everything, no game logic
       ↓
  combat.js       ← rules: damage, turns, win/lose
       ↓
   state.js        ← reads/writes the one state object
       ↓
  events.js        ← emits "state changed" (Lesson 4)
       ↓
    ui.js          ← paints state onto the page
```

**Why?** If damage math lives inside a click handler that also updates HTML, the file becomes impossible to debug. Splitting by responsibility means:
- Change UI styling → only touch `ui.js`
- Change damage formula → only touch `combat.js`
- Change hero stats → only touch `entities.js` or `constants.js`

This is the same idea used in React, Vue, and game engines — just without a framework.

---

## Lesson 1 — HTML, DOM, Events, Modules

**Time:** ~60 min  
**Students learn:** HTML structure, `id` hooks, Tailwind utility classes, ES modules, DOM queries, event listeners, a state object.

---

### Step 1.1 — Create `index.html` (the skeleton)

Create `index.html` and paste the full structure. Build it in sections so students understand each part.

#### The document head

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Battle Quest — JS Tutorial</title>
  <script src="https://cdn.tailwindcss.com"></script>
```

| Line | What it does |
|------|--------------|
| `<!DOCTYPE html>` | Tells the browser this is HTML5 |
| `charset="UTF-8"` | Supports emoji in the battle log (⚔️ 👹) |
| `viewport` | Makes layout work on phones |
| Tailwind CDN | Loads CSS utility classes without a build step |

#### Custom colors (optional but nice)

```html
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: {
            arena: { DEFAULT: '#1a1a2e', light: '#16213e', accent: '#e94560' }
          }
        }
      }
    }
  </script>
</head>
```

**Why:** Instead of writing custom CSS files, we define 3 brand colors once and reuse them as `bg-arena`, `bg-arena-light`, `bg-arena-accent`.

---

#### The hero and enemy panels

Each fighter card follows the same pattern:

```html
<h2 id="hero-name" class="font-bold text-lg">Hero</h2>
<p id="hero-hp-text" class="text-sm text-slate-400">HP 100 / 100</p>
<div id="hero-hp-bar" class="bg-green-500 h-3 rounded-full" style="width: 100%"></div>
<div id="hero-status" class="flex flex-wrap gap-2 mt-2 min-h-[1.5rem]"></div>
```

**Pattern: `id` as a JS hook**

| `id` | Purpose |
|------|---------|
| `hero-name` | JS will set the name text |
| `hero-hp-text` | JS will set "HP 42 / 100" |
| `hero-hp-bar` | JS will change `style.width` for the bar |
| `hero-status` | JS will inject status badges (Lesson 3) |

The HTML shows **placeholder** values. JavaScript replaces them on every render. Same pattern for `enemy-*` elements.

**Why `min-h-[1.5rem]` on status?** Prevents the card from jumping when badges appear/disappear.

---

#### Action buttons — event delegation prep

```html
<section id="actions" class="grid grid-cols-2 md:grid-cols-4 gap-2">
  <button data-action="attack" class="action-btn ...">⚔️ Attack</button>
  <button data-action="defend" class="action-btn ...">🛡️ Defend</button>
  <button data-action="skill-1" class="action-btn ...">✨ Power Strike</button>
  <button data-action="skill-2" class="action-btn ...">☠️ Poison</button>
</section>
```

**Pattern: `data-*` attributes**

- `data-action="attack"` stores which action this button triggers.
- We read it in JS with `btn.dataset.action` → `"attack"`.
- **Why not separate IDs?** One click listener on the parent handles all buttons (event delegation — explained in Step 1.6).

**Pattern: shared class `action-btn`**

`querySelectorAll('.action-btn')` lets us enable/disable all buttons at once.

---

#### Battle log

```html
<ul id="battle-log" class="space-y-1 text-sm max-h-40 overflow-y-auto font-mono"></ul>
```

Starts **empty**. JS fills it with `<li>` items. `overflow-y-auto` + `max-h-40` keeps the log scrollable.

---

#### Load JavaScript as a module

```html
  <script type="module" src="js/main.js"></script>
</body>
</html>
```

| Part | Why |
|------|-----|
| `type="module"` | Enables `import` / `export` between files |
| `src="js/main.js"` | Browser loads `main.js`, which imports the rest |

**Checkpoint:** Open the page — you see static hero, enemy, buttons. Buttons do nothing yet.

---

### Step 1.2 — Create `js/constants.js`

Create the file. This holds values that **never change during gameplay**.

```js
export const ACTIONS = {
  ATTACK: 'attack',
  DEFEND: 'defend',
  POWER_STRIKE: 'skill-1',
  POISON: 'skill-2',
};

export const STATUS = {
  POISON: 'poison',
  SHIELD: 'shield',
};
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| `export const` | Makes this value importable in other files |
| `ACTIONS.ATTACK: 'attack'` | The **key** is for JS code; the **value** matches `data-action` on the button |
| `STATUS.POISON` | Avoids typing `'poison'` as a string in 10 places — one typo breaks silently |

**Pattern: constants object**

Instead of:
```js
if (action === 'attack') // magic string — easy to typo
```
We write:
```js
if (action === ACTIONS.ATTACK) // IDE autocomplete, single source of truth
```

Add damage and roster now (used in later lessons):

```js
export const DAMAGE = {
  ATTACK: [10, 18],
  POWER_STRIKE: [22, 32],
  POISON_TICK: 6,
  DEFEND_REDUCTION: 0.5,
  SHIELD_BLOCK: 10,
};

export const ENEMY_ROSTER = [
  { id: 'goblin', name: 'Goblin', maxHp: 60, attack: [6, 12], emoji: '👹' },
  { id: 'orc', name: 'Orc', maxHp: 90, attack: [10, 16], emoji: '🧌' },
  { id: 'mage', name: 'Dark Mage', maxHp: 75, attack: [12, 20], emoji: '🧙' },
];

export const TURN_DELAY_MS = 700;
```

`[10, 18]` means "damage between 10 and 18 inclusive" — we roll random in that range later.

---

### Step 1.3 — Create `js/entities.js` (simple version)

Start with **factory functions** (Lesson 1). We upgrade to **classes** in Lesson 4.

```js
export function createHero(name = 'Hero') {
  return {
    name,
    maxHp: 100,
    hp: 100,
    statuses: [],
    emoji: '🛡️',
    isDefending: false,
  };
}

export function createEnemy(name = 'Goblin', maxHp = 60) {
  return {
    name,
    maxHp,
    hp: maxHp,
    statuses: [],
    emoji: '👹',
    isDefending: false,
  };
}

export function hpPercent(entity) {
  return Math.max(0, Math.round((entity.hp / entity.maxHp) * 100));
}
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| `createHero(name = 'Hero')` | Function with a **default parameter** — call `createHero()` or `createHero('Aria')` |
| `return { name, maxHp: 100, ... }` | Returns a **plain object** — JS's simplest data structure |
| `hp: maxHp` | Shorthand for `hp: maxHp` when key and variable share a name |
| `statuses: []` | Empty **array** — we'll push poison/shield objects here in Lesson 3 |
| `hpPercent(entity)` | Pure function: input entity → output 0–100 number for the bar width |
| `Math.max(0, ...)` | Never show negative width if HP goes below 0 |

**Pattern: factory function**

A function that **creates and returns** a configured object. Same shape every time — no copy-paste.

**Why not create the object inline in state.js?** Reusable. Later we create 3 different enemies from one function.

---

### Step 1.4 — Create `js/state.js` (single source of truth)

```js
import { createHero, createEnemy } from './entities.js';

const state = {
  turn: 'player',
  battleOver: false,
  outcome: null,
  enemyIndex: 0,
  hero: createHero(),
  enemy: createEnemy(),
  log: [],
  isProcessing: false,
};

export function getState() {
  return {
    ...state,
    hero: { ...state.hero, statuses: [...state.hero.statuses] },
    enemy: { ...state.enemy, statuses: [...state.enemy.statuses] },
    log: [...state.log],
  };
}

export function addLog(message) {
  state.log.push(message);
}

export function getTurn() { return state.turn; }
export function isBattleOver() { return state.battleOver; }
export function isProcessing() { return state.isProcessing; }

export function setTurn(turn) { state.turn = turn; }
export function setProcessing(value) { state.isProcessing = value; }
export function setBattleOver(outcome) {
  state.battleOver = true;
  state.outcome = outcome;
}
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| `import { createHero } from './entities.js'` | Pulls exports from another module. `./` = same folder |
| `const state = { ... }` | **Private** — not exported. Only functions in this file touch it directly |
| `turn: 'player'` | Whose turn it is. String is fine for two options |
| `log: []` | Array of strings — every battle message |
| `isProcessing: false` | Prevents double-clicking while enemy turn runs |

**Pattern: spread copy (`...state`)**

```js
return { ...state, log: [...state.log] };
```

Creates a **shallow copy**. Callers get a snapshot they can't accidentally mutate.

**Why?** If `ui.js` did `state.log.push('hack')` on the returned object, it would corrupt game state. Copying prevents that.

**Pattern: getter functions instead of exporting `state`**

We export `getState()`, `addLog()`, `setTurn()` — not the raw object. This is **encapsulation**: controlled access.

Ask students: *"What happens if every file could change `state.hero.hp` directly?"*  
Answer: bugs everywhere, no way to trace who changed what.

---

### Step 1.5 — Create `js/ui.js` (DOM only)

```js
import { hpPercent } from './entities.js';

const els = {};

export function initUI() {
  els.heroName      = document.getElementById('hero-name');
  els.heroHpText    = document.getElementById('hero-hp-text');
  els.heroHpBar     = document.getElementById('hero-hp-bar');
  els.heroStatus    = document.getElementById('hero-status');
  els.enemyName     = document.getElementById('enemy-name');
  els.enemyHpText   = document.getElementById('enemy-hp-text');
  els.enemyHpBar    = document.getElementById('enemy-hp-bar');
  els.enemyStatus   = document.getElementById('enemy-status');
  els.turnIndicator = document.getElementById('turn-indicator');
  els.waveIndicator = document.getElementById('wave-indicator');
  els.battleLog     = document.getElementById('battle-log');
  els.actionBtns    = document.querySelectorAll('.action-btn');
  els.overlay       = document.getElementById('overlay');
  els.overlayTitle  = document.getElementById('overlay-title');
  els.overlayMsg    = document.getElementById('overlay-message');
  els.overlayBtn    = document.getElementById('overlay-btn');
}
```

**Pattern: cache DOM references**

| Without cache | With cache |
|---------------|------------|
| `document.getElementById('hero-name')` on every render | Query once in `initUI()`, reuse `els.heroName` |

DOM queries are slow. We call `initUI()` once at boot.

---

```js
function renderEntity(entity, nameEl, hpTextEl, hpBarEl, statusEl) {
  nameEl.textContent = `${entity.emoji} ${entity.name}`;
  hpTextEl.textContent = `HP ${entity.hp} / ${entity.maxHp}`;
  hpBarEl.style.width = `${hpPercent(entity)}%`;
  statusEl.innerHTML = ''; // badges added in Lesson 3
}

export function render(state) {
  renderEntity(state.hero, els.heroName, els.heroHpText, els.heroHpBar, els.heroStatus);
  renderEntity(state.enemy, els.enemyName, els.enemyHpText, els.enemyHpBar, els.enemyStatus);

  els.turnIndicator.textContent =
    state.turn === 'player' ? 'Your turn' : 'Enemy turn';

  els.battleLog.innerHTML = state.log
    .map((line) => `<li class="text-slate-300">${line}</li>`)
    .join('');

  els.battleLog.scrollTop = els.battleLog.scrollHeight;
}
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| `textContent = ...` | Sets plain text (safe — no HTML injection) |
| `` `${entity.emoji} ${entity.name}` `` | **Template literal** — embed variables in strings |
| `hpBarEl.style.width = '73%'` | Directly controls the green/red bar width |
| `.map((line) => \`<li>...\`)` | Transforms each log string into an HTML `<li>` |
| `.join('')` | Combines array into one string |
| `scrollTop = scrollHeight` | Auto-scroll log to newest message |

**Pattern: render function**

`render(state)` is **pure UI** — it receives data, paints the screen. It never decides damage or turns. This is the **View** in MVC.

---

### Step 1.6 — Create `js/combat.js` (stub for now)

```js
import { ACTIONS } from './constants.js';
import { addLog, getTurn, isBattleOver, setTurn } from './state.js';

export function handlePlayerAction(action) {
  if (isBattleOver()) return;

  if (getTurn() !== 'player') {
    addLog('Wait — it\'s not your turn!');
    return;
  }

  if (action === ACTIONS.ATTACK) {
    addLog('You swing your sword! (damage comes in Lesson 2)');
    setTurn('enemy');
    setTimeout(() => {
      addLog('Goblin waits… (enemy AI in Lesson 2)');
      setTurn('player');
      window.dispatchEvent(new CustomEvent('statechange'));
    }, 700);
  }
}
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| Early `return` guards | **Guard clauses** — exit fast if action is invalid |
| `setTurn('enemy')` | Flip turn immediately after player acts |
| `setTimeout(..., 700)` | Wait 700ms so students *see* the enemy turn |
| `CustomEvent('statechange')` | Temporary bridge until we add `events.js` in Lesson 4 |

**Pattern: guard clauses**

Check bad conditions first and `return`. Keeps the happy path un-indented.

---

### Step 1.7 — Create `js/main.js` (entry point)

```js
import { handlePlayerAction } from './combat.js';
import { addLog, getState } from './state.js';
import { initUI, render } from './ui.js';

function refresh() {
  render(getState());
}

function boot() {
  initUI();
  addLog('⚔️ Battle started! Choose an action.');
  refresh();

  document.getElementById('actions').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn) return;

    handlePlayerAction(btn.dataset.action);
    refresh();
  });

  window.addEventListener('statechange', refresh);
}

boot();
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| `function boot()` | Everything runs after DOM is ready (script is at bottom of body) |
| `initUI()` then `refresh()` | Cache elements, then paint initial state |
| `addEventListener('click', ...)` | Browser calls our function when user clicks |
| `event.target.closest('[data-action]')` | Finds nearest button even if they click the emoji text inside |
| `btn.dataset.action` | Reads `data-action="attack"` → `"attack"` |
| `handlePlayerAction(...)` then `refresh()` | Logic first, then re-paint UI |

**Pattern: event delegation**

One listener on `#actions` instead of four on each button. Works even if we add buttons dynamically later.

**Pattern: unidirectional flow**

```
click → combat (logic) → state (data) → ui (paint)
```

Data flows one direction. UI never computes damage.

**Lesson 1 checkpoint:** Click Attack → log updates → turn switches to enemy → after 700ms back to player.

---

## Lesson 2 — Turn loop, damage, win/lose

**Time:** ~60 min  
**Students learn:** functions, `switch`, random numbers, async/await, KO checks.

---

### Step 2.1 — Add `rollDamage` to `entities.js`

```js
export function rollDamage([min, max]) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| `[min, max]` | **Destructuring** — unpacks `DAMAGE.ATTACK` which is `[10, 18]` |
| `Math.random()` | Returns 0 to 0.999… |
| `* (max - min + 1)` | Scales to range size (9 values for 10–18) |
| `Math.floor(...)` | Drops decimals |
| `+ min` | Shifts to start at `min` |

Example: `rollDamage([10, 18])` → might return 14.

---

### Step 2.2 — Add `takeDamage` method (upgrade entities)

Replace plain objects with methods. For Lesson 2, add to the factory or start the class early:

```js
export function createHero(name = 'Hero') {
  const hero = {
    name,
    maxHp: 100,
    hp: 100,
    statuses: [],
    emoji: '🛡️',
    isDefending: false,

    takeDamage(raw) {
      const amount = Math.max(0, Math.round(raw));
      this.hp = Math.max(0, this.hp - amount);
      return amount;
    },

    get isAlive() {
      return this.hp > 0;
    },
  };
  return hero;
}
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| `takeDamage(raw)` | Method on the object — `this` refers to the hero |
| `Math.round(raw)` | 14.7 damage → 15 |
| `Math.max(0, this.hp - amount)` | HP never goes below 0 |
| `return amount` | Caller logs the **actual** damage dealt |
| `get isAlive()` | **Getter** — use as `hero.isAlive` not `hero.isAlive()` |

Copy the same `takeDamage` / `isAlive` onto `createEnemy`.

**Pattern: behavior with data**

Damage logic lives on the entity, not scattered in combat. `combat.js` calls `enemy.takeDamage(14)` — it doesn't manually do `enemy.hp -= 14`.

---

### Step 2.3 — Rewrite `combat.js` with real damage

Replace the stub with this structure (explain each function):

```js
import { ACTIONS, DAMAGE, TURN_DELAY_MS } from './constants.js';
import { rollDamage } from './entities.js';
import { addLog, getEnemy, getHero, getTurn, isBattleOver, isProcessing,
         setBattleOver, setProcessing, setTurn } from './state.js';

function delay(ms = TURN_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function applyDamage(target, rawDamage) {
  let damage = rawDamage;

  if (target.isDefending) {
    damage = Math.round(damage * (1 - DAMAGE.DEFEND_REDUCTION));
    target.isDefending = false;
  }

  return target.takeDamage(damage);
}

function checkKO() {
  const hero = getHero();
  const enemy = getEnemy();

  if (!enemy.isAlive) {
    addLog(`💀 ${enemy.name} is defeated!`);
    setBattleOver('won');
    return true;
  }
  if (!hero.isAlive) {
    addLog('💔 You have been defeated…');
    setBattleOver('lost');
    return true;
  }
  return false;
}
```

**`applyDamage` — why a separate function?**

All damage goes through one place. Later we add shield blocking here without touching every attack.

**`checkKO` — why return boolean?**

Call sites read naturally:
```js
if (checkKO()) return; // stop if someone died
```

---

```js
async function runEnemyTurn() {
  setTurn('enemy');
  await delay();

  const hero = getHero();
  const enemy = getEnemy();

  const raw = rollDamage(enemy.attackRange ?? [6, 12]);
  const dealt = applyDamage(hero, raw);
  addLog(`👹 ${enemy.name} attacks for ${dealt} damage.`);

  if (checkKO()) return;

  setTurn('player');
  setProcessing(false);
}

export async function handlePlayerAction(action) {
  if (isBattleOver() || isProcessing()) return;
  if (getTurn() !== 'player') {
    addLog('Wait — it\'s not your turn!');
    return;
  }

  setProcessing(true);

  const hero = getHero();
  const enemy = getEnemy();

  switch (action) {
    case ACTIONS.ATTACK: {
      const dealt = applyDamage(enemy, rollDamage(DAMAGE.ATTACK));
      addLog(`⚔️ You attack for ${dealt} damage.`);
      break;
    }
    case ACTIONS.DEFEND: {
      hero.isDefending = true;
      addLog('🛡️ You brace — next hit reduced 50%.');
      break;
    }
    default:
      addLog('Unknown action.');
      setProcessing(false);
      return;
  }

  if (checkKO()) { setProcessing(false); return; }

  await runEnemyTurn();
}
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| `async function` | Can use `await` inside |
| `await delay()` | Pauses without freezing the browser |
| `switch (action)` | Cleaner than 4 `if/else` for known actions |
| `case ACTIONS.ATTACK: { ... break; }` | Block scope with `{ }` so `const dealt` doesn't leak |
| `isProcessing` | Blocks clicks during enemy turn |
| `await runEnemyTurn()` | Player action finishes, then enemy responds |

**Pattern: async turn loop**

```
Player acts → check KO → enemy acts (await) → check KO → player again
```

**Why `async/await` instead of nested callbacks?** Reads top-to-bottom like synchronous code. Easier to teach and debug.

---

### Step 2.4 — Update `ui.js` — disable buttons during processing

Add to `render()`:

```js
const canAct = state.turn === 'player' && !state.battleOver && !state.isProcessing;

els.actionBtns.forEach((btn) => {
  btn.disabled = !canAct;
  btn.classList.toggle('opacity-50', !canAct);
  btn.classList.toggle('cursor-not-allowed', !canAct);
});
```

**Why disable buttons?** Without this, students spam-click and break the turn order.

---

### Step 2.5 — Update `main.js` — refresh after async turns

Combat now finishes asynchronously. Replace `window.dispatchEvent` with a direct call pattern until Lesson 4:

In `combat.js`, after every state change inside `runEnemyTurn`, call a notify function. For now, import and call render trigger from main — or add events early.

Temporary fix in `combat.js`:
```js
// at end of runEnemyTurn and after checkKO:
import { emit } from './events.js'; // or use callback — see Lesson 4
```

For Lesson 2, add at end of `runEnemyTurn`:
```js
// Import a refresh callback — simplest teaching path:
let onStateChange = () => {};
export function setOnStateChange(fn) { onStateChange = fn; }
function notify() { onStateChange(); }
```

In `main.js`:
```js
import { handlePlayerAction, setOnStateChange } from './combat.js';

setOnStateChange(refresh);

// In click handler — still call refresh() after handlePlayerAction
// because player turn updates synchronously
```

**Lesson 2 checkpoint:** Fight until Goblin dies or you die. Defend reduces next hit. Buttons lock during enemy turn.

---

## Lesson 3 — Skills and status effects

**Time:** ~60 min  
**Students learn:** arrays, `find`, `filter`, `map`, `some`, turn-based ticks.

---

### Step 3.1 — Add status methods to entities

```js
addStatus(type, turns) {
  const existing = this.statuses.find((s) => s.type === type);
  if (existing) {
    existing.turns = Math.max(existing.turns, turns);
    return;
  }
  this.statuses.push({ type, turns });
},

hasStatus(type) {
  return this.statuses.some((s) => s.type === type);
},

removeStatus(type) {
  this.statuses = this.statuses.filter((s) => s.type !== type);
},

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
},
```

**Array methods taught:**

| Method | Used for |
|--------|----------|
| `.find()` | Locate existing poison — refresh duration instead of duplicating |
| `.some()` | Boolean check: "does this fighter have poison?" |
| `.filter()` | Remove expired statuses |
| `.map()` | Decrement turns immutably (new objects, not mutating in map) |
| `.forEach()` | Apply poison damage to each active status |

**Pattern: tick at turn start**

At the **start** of each fighter's turn, call `tickStatuses()`. Poison deals damage, then durations count down.

---

### Step 3.2 — Add skills to `combat.js`

Inside `handlePlayerAction` switch:

```js
case ACTIONS.POWER_STRIKE: {
  const dealt = applyDamage(enemy, rollDamage(DAMAGE.POWER_STRIKE));
  addLog(`✨ Power Strike hits for ${dealt}!`);
  break;
}
case ACTIONS.POISON: {
  enemy.addStatus(STATUS.POISON, 3);
  addLog(`☠️ You poison ${enemy.name} for 3 turns!`);
  break;
}
```

Before player action and at start of enemy turn, add:

```js
function tickStatuses(fighter) {
  fighter.tickStatuses().forEach(addLog);
}

// In handlePlayerAction, before switch:
tickStatuses(hero);
if (checkKO()) { setProcessing(false); return; }

// After player action, before enemy turn:
tickStatuses(enemy);
if (checkKO()) { setProcessing(false); return; }
```

---

### Step 3.3 — Shield in `applyDamage`

Update `applyDamage`:

```js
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

  return target.takeDamage(damage);
}
```

**Pattern: default parameter object `{ ignoreShield = false } = {}`**

Optional config without a long argument list. Some future skill might ignore shields.

---

### Step 3.4 — Render status badges in `ui.js`

```js
import { STATUS } from './constants.js';

const STATUS_STYLES = {
  [STATUS.POISON]: 'bg-green-900 text-green-300 border-green-700',
  [STATUS.SHIELD]: 'bg-blue-900 text-blue-300 border-blue-700',
};

function renderStatuses(container, statuses, isDefending) {
  const badges = statuses.map(
    (s) => `<span class="text-xs px-2 py-0.5 rounded border ${STATUS_STYLES[s.type]}">${s.type} (${s.turns})</span>`
  );
  if (isDefending) {
    badges.push('<span class="text-xs px-2 py-0.5 rounded border bg-slate-700 text-slate-300">defending</span>');
  }
  container.innerHTML = badges.join('');
}
```

Call inside `renderEntity`:
```js
renderStatuses(statusEl, entity.statuses, entity.isDefending);
```

**Lesson 3 checkpoint:** Poison ticks each turn. Power Strike hits harder. Badges show on cards.

---

## Lesson 4 — Classes, roster, event bus

**Time:** ~60 min  
**Students learn:** classes, inheritance, pub/sub, campaign flow.

---

### Step 4.1 — Refactor `entities.js` to classes

```js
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

  takeDamage(raw) { /* same as before */ }
  addStatus(type, turns) { /* same as before */ }
  hasStatus(type) { /* same as before */ }
  removeStatus(type) { /* same as before */ }
  tickStatuses() { /* same as before */ }
}

export class Hero extends Fighter {
  constructor() {
    super({ name: 'Hero', maxHp: 100, emoji: '🛡️' });
  }
}

export class Enemy extends Fighter {
  constructor({ name, maxHp, attack, emoji }) {
    super({ name, maxHp, emoji });
    this.attackRange = attack;
  }

  pickAction(hero) {
    if (hero.hp < 30 && Math.random() < 0.4) return 'heavy';
    if (Math.random() < 0.15) return 'poison';
    return 'attack';
  }
}
```

**Line by line:**

| Code | Explanation |
|------|-------------|
| `class Fighter` | Blueprint for all fighters |
| `constructor({ name, maxHp })` | Runs when you `new Fighter(...)` |
| `this.name = name` | Instance property |
| `get isAlive()` | Computed property |
| `class Hero extends Fighter` | **Inheritance** — Hero IS-A Fighter |
| `super({ ... })` | Calls parent constructor — required before using `this` |
| `pickAction(hero)` | Enemy-only behavior — not on Hero |

**Why classes over factory functions?**

Same project, two lessons: students see the **evolution**. Factories are simpler to start; classes scale when you have shared behavior + specialized types.

---

### Step 4.2 — Update `state.js` for enemy roster

```js
import { ENEMY_ROSTER } from './constants.js';
import { Enemy, Hero } from './entities.js';

const state = {
  // ...
  enemyIndex: 0,
  hero: new Hero(),
  enemy: new Enemy(ENEMY_ROSTER[0]),
};

export function loadNextEnemy() {
  state.enemyIndex += 1;
  if (state.enemyIndex >= ENEMY_ROSTER.length) return false;

  state.enemy = new Enemy(ENEMY_ROSTER[state.enemyIndex]);
  state.battleOver = false;
  state.outcome = null;
  state.turn = 'player';
  return true;
}

export function resetCampaign() {
  state.enemyIndex = 0;
  state.hero = new Hero();
  state.enemy = new Enemy(ENEMY_ROSTER[0]);
  state.log = [];
  state.battleOver = false;
  state.outcome = null;
  state.isProcessing = false;
}
```

**Pattern: roster as data**

Enemies are **data** in `constants.js`, not hard-coded in combat. Add a 4th enemy by adding one object to the array.

---

### Step 4.3 — Create `js/events.js` (pub/sub)

```js
const listeners = {};

export function on(event, handler) {
  if (!listeners[event]) listeners[event] = [];
  listeners[event].push(handler);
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
```

**How pub/sub works:**

```
combat.js  ──emit('state:changed')──►  events.js  ──calls──►  main.js → refresh()
```

**Why not `import { refresh } from './main.js'` in combat?**

That creates a **circular dependency** (main imports combat, combat imports main). Events break the cycle.

**Pattern: observer / pub/sub**

- **Publisher** (`combat.js`) emits events — doesn't know who's listening
- **Subscriber** (`main.js`) listens — doesn't know what caused the change

---

### Step 4.4 — Wire events in `combat.js`

```js
import { EVENTS, emit } from './events.js';

function notify() {
  emit(EVENTS.STATE_CHANGED);
}

// Call notify() after every state change:
// - after setTurn
// - after checkKO
// - after runEnemyTurn completes
```

Replace all `window.dispatchEvent` and callback hacks with `notify()`.

---

### Step 4.5 — Enemy AI in `runEnemyTurn`

```js
const action = enemy.pickAction(hero);

if (action === 'heavy') {
  const raw = rollDamage(enemy.attackRange) + 6;
  const dealt = applyDamage(hero, raw);
  addLog(`💥 ${enemy.name} lands a heavy blow for ${dealt}!`);
} else if (action === 'poison') {
  hero.addStatus(STATUS.POISON, 3);
  addLog(`🧪 ${enemy.name} poisons you!`);
} else {
  const raw = rollDamage(enemy.attackRange);
  const dealt = applyDamage(hero, raw);
  addLog(`👹 ${enemy.name} attacks for ${dealt} damage.`);
}
```

**Teaching moment:** AI is just `Math.random()` thresholds — no magic.

---

### Step 4.6 — Campaign flow + overlay

Add overlay HTML (already in `index.html`):

```html
<div id="overlay" class="hidden absolute inset-0 bg-black/70 ...">
  <h2 id="overlay-title">Victory!</h2>
  <p id="overlay-message"></p>
  <button id="overlay-btn">Continue</button>
</div>
```

In `ui.js`:

```js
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
```

In `combat.js`:

```js
export function continueCampaign() {
  const loaded = loadNextEnemy();
  if (!loaded) {
    setBattleOver('campaign');
    emit(EVENTS.CAMPAIGN_COMPLETE);
  } else {
    addLog(`—— New foe appears: ${getEnemy().name}! ——`);
  }
  setProcessing(false);
  notify();
}
```

Final `main.js`:

```js
import { continueCampaign, handlePlayerAction } from './combat.js';
import { EVENTS, on } from './events.js';
import { getState, resetCampaign, addLog } from './state.js';
import { initUI, onOverlayClick, render } from './ui.js';

function refresh() {
  render(getState());
}

function boot() {
  initUI();
  addLog('⚔️ Battle started! Defeat all enemies to win.');
  refresh();

  document.getElementById('actions').addEventListener('click', (event) => {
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
```

**Overlay click logic:**

| `outcome` | Button action |
|-----------|---------------|
| `'won'` | Load next enemy |
| `'lost'` | Full reset |
| `'campaign'` | Full reset (play again) |

**Lesson 4 checkpoint:** Beat 3 enemies in a row. Overlay between fights. Event bus drives all UI updates.

---

## Patterns cheat sheet

| Pattern | Where | Why |
|---------|-------|-----|
| Separation of concerns | All files | One job per file — easier to find bugs |
| Single source of truth | `state.js` | One object, controlled accessors |
| Factory / Class | `entities.js` | Consistent hero/enemy shape |
| Constants | `constants.js` | No magic strings/numbers |
| Render function | `ui.js` | State in → DOM out, no logic |
| Guard clauses | `combat.js` | Exit early on invalid input |
| Event delegation | `main.js` | One listener for many buttons |
| async/await | `combat.js` | Readable turn delays |
| Pub/sub | `events.js` | Decouple combat from UI |
| Inheritance | `Hero extends Fighter` | Shared behavior, specialized types |

---

## Student exercises

1. **Lesson 1:** Add a 5th log message when the page loads with the student's name.
2. **Lesson 2:** Change `DAMAGE.ATTACK` to `[5, 25]` — discuss balance vs fun.
3. **Lesson 3:** Add a "Heal" skill that restores 20 HP (clamp to `maxHp`).
4. **Lesson 4:** Add a 4th enemy to `ENEMY_ROSTER` with unique emoji and a "heavy only" AI.

---

## Troubleshooting for students

| Problem | Cause | Fix |
|---------|-------|-----|
| Blank page, console CORS error | Opened file directly | Use `python3 -m http.server` |
| `import` fails | Missing `type="module"` | Check script tag |
| Buttons do nothing | JS error earlier in boot | Check DevTools Console |
| Double damage on click | Missing `isProcessing` | Add guard in `handlePlayerAction` |
| HP bar stuck | Forgot to call `refresh()` | Emit `STATE_CHANGED` after every change |

---

## Final file reference

When complete, your project matches the code in the repo root. Use DevTools → Sources to live-debug during class.

**Recommended demo flow for class:**
1. Lesson 1 live: type `main.js` + `state.js`, click Attack, show log.
2. Lesson 2 live: add `takeDamage`, watch HP drop.
3. Lesson 3 live: poison a goblin, watch ticks.
4. Lesson 4 live: beat goblin, overlay, orc appears.

---

## Bonus Lesson — Mana System & Hero Spells

**Time:** ~45 min  
**Goal:** Hero-only resource (mana) with Heal, Empower (buff), Weaken (debuff).

### Step B.1 — Add mana constants (`constants.js`)

```js
export const MANA = { MAX: 50, REGEN_PER_TURN: 8 };

export const SPELLS = {
  HEAL:   { cost: 15, heal: 25 },
  BUFF:   { cost: 12, empowerTurns: 2 },
  DEBUFF: { cost: 10, weakenTurns: 3 },
};

export const STATUS = {
  // ...existing
  EMPOWER: 'empower',
  WEAKEN: 'weaken',
};
```

**Why a `SPELLS` object?** Same pattern as `DAMAGE` — tune balance in one place.

### Step B.2 — Hero mana methods (`entities.js`)

```js
export class Hero extends Fighter {
  constructor() {
    super({ name: 'Hero', maxHp: 100, emoji: '🛡️' });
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
```

**Pattern: resource guard** — `spendMana` returns `false` if unaffordable. Combat checks before casting.

### Step B.3 — Mana bar in HTML (hero panel only)

```html
<p id="hero-mana-text">MP 50 / 50</p>
<div class="w-full bg-slate-700 rounded-full h-2">
  <div id="hero-mana-bar" class="bg-cyan-500 h-2 rounded-full" style="width: 100%"></div>
</div>
```

Spell buttons with cost data:
```html
<button data-action="spell-heal" data-mana-cost="15" class="spell-btn">💚 Heal</button>
```

**Why `data-mana-cost`?** UI disables spells without importing combat rules — reads cost from the button.

### Step B.4 — Cast spells in `combat.js`

```js
function trySpendMana(hero, cost) {
  if (hero.spendMana(cost)) return true;
  addLog(`🔮 Not enough mana! Need ${cost}, have ${hero.mana}.`);
  return false;
}

case ACTIONS.SPELL_HEAL: {
  if (!trySpendMana(hero, SPELLS.HEAL.cost)) { setProcessing(false); return; }
  hero.heal(SPELLS.HEAL.heal);
  addLog(`💚 Heal restores HP. (−${SPELLS.HEAL.cost} mana)`);
  break;
}
case ACTIONS.SPELL_BUFF: {
  if (!trySpendMana(hero, SPELLS.BUFF.cost)) { setProcessing(false); return; }
  hero.addStatus(STATUS.EMPOWER, 2);
  break;
}
case ACTIONS.SPELL_DEBUFF: {
  if (!trySpendMana(hero, SPELLS.DEBUFF.cost)) { setProcessing(false); return; }
  enemy.addStatus(STATUS.WEAKEN, 3);
  break;
}
```

### Step B.5 — Buff/debuff in damage pipeline

```js
function applyHeroDamage(enemy, raw) {
  let damage = raw;
  if (hero.hasStatus(STATUS.EMPOWER)) {
    damage = Math.round(damage * 1.4);
  }
  return applyDamage(enemy, damage);
}

function applyEnemyDamage(hero, raw) {
  let damage = raw;
  if (enemy.hasStatus(STATUS.WEAKEN)) {
    damage = Math.round(damage * 0.7);
  }
  return applyDamage(hero, damage);
}
```

**Pattern: pipeline functions** — wrap `applyDamage` instead of duplicating logic in every action.

### Step B.6 — Mana regen each player turn

At end of `runEnemyTurn()`:
```js
regenMana(hero); // +8 mana, logged to battle log
```

### Step B.7 — UI disables unaffordable spells

```js
const canCast = canAct && state.hero.mana >= Number(btn.dataset.manaCost);
btn.disabled = !canCast;
```

**Checkpoint:** Cast Heal when low HP. Empower then Attack for bonus damage. Weaken Orc before its turn. Spells grey out when mana is too low.

**Exercise:** Add a 4th spell "Arcane Shield" (15 MP) that applies `STATUS.SHIELD` for 2 turns.

---

## Bonus Lesson 2 — Assets, Parallax & Sound

**Goal:** Visual scene + SFX without a game engine.

### Asset structure

```
assets/
  images/
    hero.svg
    enemies/goblin.svg, orc.svg, mage.svg
    parallax/sky.svg, mountains.svg, foreground.svg
  sounds/
    hit.wav, spell.wav, heal.wav, ...
css/scene.css
js/audio.js
js/scene.js
```

### Parallax (3 layers + mouse depth)

HTML: fixed `#parallax-scene` behind `#game-root`.  
CSS: each layer drifts at a different speed (`drift-slow`, `drift-mid`, `drift-fast`).  
JS (`scene.js`): `mousemove` shifts layers by different amounts — near layers move more.

### Character sprites

Replace emoji circles with `<img id="hero-sprite">`.  
`ui.js` sets `spriteEl.src = entity.sprite` on render.  
Enemy sprite path lives in `ENEMY_ROSTER` data.

### Sound system (`audio.js`)

```js
const audio = new Audio('assets/sounds/hit.wav');
audio.cloneNode().play(); // clone so rapid hits overlap
```

**Browser rule:** audio unlocks on first user click — call `initAudio()` and listen for click.

`combat.js` calls `playSound('hit')` + `shakePanel('enemy')` — feedback separate from rules.

### Mute toggle

`toggleMute()` in header — students learn UX for autoplay policies.

**Exercise:** Swap `hero.svg` with your own art. Add a new sound for Power Strike.



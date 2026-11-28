import { FACTIONS, NEUTRAL, PLAYER, PROVINCES } from './config.mjs';
import { attack, defenseAt } from './combat.mjs';
import { pactRemaining } from './diplomacy.mjs';
import { getStats, isOver, log, near } from './state.mjs';

export function togglePause(state) {
  if (state.status === 'running') state.status = 'paused';
  else if (state.status === 'ready' || state.status === 'paused') state.status = 'running';
}

function takeBotTurn(state, id) {
  const faction = state.factions[id];
  faction.nextMove = state.time + 6 + Math.floor(state.random() * 5);
  const candidates = [];
  for (const { id: land } of PROVINCES) {
    const { owner } = state.lands[land];
    if (owner === id || !near(state, land, id)) continue;
    if (owner !== NEUTRAL && (state.time < 26 || pactRemaining(state, id, owner))) continue;
    if (owner === PLAYER && (state.time < 38 || state.random() < 0.48)) continue;
    const defense = defenseAt(state, land);
    const ratio = owner === NEUTRAL ? 0.52 : 0.46;
    if (defense >= Math.floor(faction.troops * ratio)) continue;
    const priority = (owner === NEUTRAL ? 16 : 0) - defense + state.random() * 8;
    candidates.push({ land, priority, percent: ratio * 100 });
  }
  candidates.sort((a, b) => b.priority - a.priority);
  if (candidates.length) {
    const { land, percent } = candidates[0];
    attack(state, id, land, percent);
  }
}

export function tick(state) {
  if (state.status !== 'running') return;
  state.time++;
  for (const [key, expiry] of state.pacts) {
    if (state.time < expiry) continue;
    state.pacts.delete(key);
    const other = Number(key.split(':')[1]);
    log(state, 'Wygasł pakt z frakcją „' + FACTIONS[other].name + '”.');
  }
  for (const [id, faction] of state.factions.entries()) {
    const { land, capacity, troopIncome, goldIncome } = getStats(state, id);
    if (!land) continue;
    faction.troops = Math.min(capacity, faction.troops + troopIncome);
    faction.gold += goldIncome;
  }
  for (const [id, faction] of state.factions.entries()) {
    if (isOver(state)) break;
    if (id === PLAYER || getStats(state, id).land === 0 || state.time < faction.nextMove) continue;
    takeBotTurn(state, id);
  }
}

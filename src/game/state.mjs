import { FACTIONS, NEUTRAL, PLAYER, PROVINCES } from './config.mjs';

export function randomFrom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function near(state, id, owner) {
  return PROVINCES[id].neighbors.some(neighbor => state.lands[neighbor].owner === owner);
}

function homeProvinces(state, faction, start, [x, y]) {
  const available = [...PROVINCES].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  const capital = available.find(province => state.lands[province.id].owner === NEUTRAL).id;
  state.lands[capital].owner = faction;
  for (let count = 1; count < start; count++) {
    const province = available.find(({ id }) => state.lands[id].owner === NEUTRAL && near(state, id, faction));
    state.lands[province.id].owner = faction;
  }
  return capital;
}

export function createGame() {
  const state = {
    time: 0,
    status: 'ready',
    random: randomFrom(74351),
    lands: PROVINCES.map(() => ({ owner: NEUTRAL, building: null })),
    factions: [],
    pacts: new Map(),
    events: []
  };
  state.factions = FACTIONS.map(({ home, start, troops }, id) => ({
    capital: homeProvinces(state, id, start, home),
    troops,
    gold: id === PLAYER ? 72 : 25,
    nextMove: 11 + 2 * id,
    nextPact: 0
  }));
  log(state, 'Marchia Myślenicka jest gotowa. Rozpocznij od sąsiednich ziem neutralnych.');
  return state;
}

export function getStats(state, id) {
  let land = 0;
  let farms = 0;
  let cities = 0;
  for (const province of state.lands) {
    if (province.owner !== id) continue;
    land++;
    if (province.building === 'farm') farms++;
    if (province.building === 'city') cities++;
  }
  return { land, farms, cities, capacity: 60 + land * 24 + cities * 65, troopIncome: Math.round(land * 1.5) + cities * 5, goldIncome: land + farms * 4 };
}

export function log(state, message, tone = '') {
  state.events.unshift({ time: state.time, message, tone });
  state.events = state.events.slice(0, 20);
}

export const good = message => ({ ok: true, message, tone: 'good' });
export const fail = message => ({ ok: false, message, tone: 'risk' });

export function isOver(state) {
  return state.status === 'won' || state.status === 'lost';
}

export function canCommand(state) {
  if (isOver(state)) return 'Kampania dobiegła końca.';
  if (state.status === 'paused') return 'Wznów kampanię, aby wydać rozkaz.';
  return '';
}

export function startIfReady(state) {
  if (state.status === 'ready') state.status = 'running';
}

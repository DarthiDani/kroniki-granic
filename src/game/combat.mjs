import { FACTIONS, NEUTRAL, PLAYER, PROVINCES, TERRAIN, WIN_SHARE } from './config.mjs';
import { pactRemaining } from './diplomacy.mjs';
import { canCommand, fail, getStats, log, near, startIfReady } from './state.mjs';

export function startingTarget(state) {
  const target = PROVINCES.find(({ id }) =>
    state.lands[id].owner === NEUTRAL && near(state, id, PLAYER) && defenseAt(state, id) < 18
  );
  return target?.id ?? state.factions[PLAYER].capital;
}

export function defenseAt(state, id) {
  const province = PROVINCES[id];
  const { owner, building } = state.lands[id];
  const ground = TERRAIN[province.terrain].guard;
  if (owner === NEUTRAL) return ground + 6 + (id * 7 % 8);
  const distributed = state.factions[owner].troops / getStats(state, owner).land;
  return ground + Math.floor(distributed * 0.62) + (building === 'city' ? 12 : 0);
}

export function attackInfo(state, attacker, target, percent) {
  const army = state.factions[attacker].troops;
  const sent = Math.floor(army * Math.max(10, Math.min(80, percent)) / 100);
  const { owner } = state.lands[target];
  const defense = defenseAt(state, target);
  const reason = canCommand(state)
    || (owner === attacker && 'To twoja prowincja.')
    || (!near(state, target, attacker) && 'Prowincja nie graniczy z twoimi ziemiami.')
    || (owner !== NEUTRAL && pactRemaining(state, attacker, owner) > 0 && 'Obowiązuje pakt o nieagresji.')
    || (sent < 1 && 'Brakuje wojska do wyprawy.')
    || '';
  return { sent, defense, reason };
}

function checkOutcome(state) {
  const land = getStats(state, PLAYER).land;
  if (land === 0) {
    state.status = 'lost';
    log(state, 'Marchia Myślenicka utraciła wszystkie prowincje.', 'risk');
  } else if (land / PROVINCES.length >= WIN_SHARE || FACTIONS.every((_, id) => id === PLAYER || getStats(state, id).land === 0)) {
    state.status = 'won';
    log(state, 'Marchia Myślenicka wygrała kampanię o powiat myślenicki!', 'good');
  }
}

export function attack(state, attacker, target, percent) {
  const { sent, defense, reason } = attackInfo(state, attacker, target, percent);
  if (reason) return fail(reason);
  startIfReady(state);
  const faction = state.factions[attacker];
  const holding = state.lands[target];
  const defendingId = holding.owner;
  const defender = state.factions[defendingId];
  const name = PROVINCES[target].name;
  if (sent <= defense) {
    faction.troops -= sent;
    if (defender) defender.troops = Math.max(0, defender.troops - Math.floor(sent / 2));
    const message = attacker === PLAYER
      ? 'Wyprawa na prowincję „' + name + '” odparta. Straty: ' + sent + '.'
      : FACTIONS[attacker].name + ' nie zdobywa prowincji „' + name + '”.';
    log(state, message, attacker === PLAYER ? 'risk' : '');
    return fail(message);
  }

  const losses = Math.ceil(defense * 0.8);
  faction.troops -= losses;
  holding.owner = attacker;
  if (defender) {
    const stats = getStats(state, defendingId);
    defender.troops = stats.land ? Math.max(0, Math.min(stats.capacity, defender.troops - defense)) : 0;
  }
  const playerAffected = attacker === PLAYER || defendingId === PLAYER;
  const tone = attacker === PLAYER ? 'good' : playerAffected ? 'risk' : '';
  const message = attacker === PLAYER
    ? 'Zajęto prowincję „' + name + '”. Straty: ' + losses + '.'
    : FACTIONS[attacker].name + ' zajmuje prowincję „' + name + '”.';
  if (playerAffected || !(defendingId === NEUTRAL && state.time % 2 === 0)) log(state, message, tone);
  if (defender && getStats(state, defendingId).land === 0) {
    log(state, FACTIONS[defendingId].name + ' wypada z kampanii.', defendingId === PLAYER ? 'risk' : 'good');
    for (const key of state.pacts.keys()) {
      if (key.split(':').map(Number).includes(defendingId)) state.pacts.delete(key);
    }
  }
  checkOutcome(state);
  return { ok: true, message, tone };
}

import { FACTIONS, PACT_TIME, PLAYER } from './config.mjs';
import { canCommand, fail, getStats, good, log, startIfReady } from './state.mjs';

const pactKey = (a, b) => a < b ? a + ':' + b : b + ':' + a;

export function pactRemaining(state, a, b) {
  return Math.max(0, (state.pacts.get(pactKey(a, b)) ?? 0) - state.time);
}

export function pactReason(state, other) {
  const faction = state.factions[other];
  return canCommand(state)
    || ((!faction || other === PLAYER || getStats(state, other).land === 0) && 'Wybierz aktywną frakcję rywala.')
    || (pactRemaining(state, PLAYER, other) && 'Pakt jest aktywny.')
    || (state.time < faction.nextPact && 'Następna propozycja za ' + (faction.nextPact - state.time) + ' s.')
    || '';
}

export function proposePact(state, other) {
  const reason = pactReason(state, other);
  if (reason) return fail(reason);
  startIfReady(state);
  const faction = state.factions[other];
  const name = FACTIONS[other].name;
  if (faction.troops > state.factions[PLAYER].troops * 1.5 && getStats(state, other).land >= getStats(state, PLAYER).land) {
    faction.nextPact = state.time + 20;
    const message = name + ' odrzuca propozycję paktu.';
    log(state, message, 'risk');
    return fail(message);
  }
  state.pacts.set(pactKey(PLAYER, other), state.time + PACT_TIME);
  faction.nextPact = state.time + PACT_TIME + 20;
  const message = 'Zawarto pakt o nieagresji z frakcją „' + name + '” na 45 s.';
  log(state, message, 'good');
  return good(message);
}

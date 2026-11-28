import { BUILDINGS, PROVINCES } from './config.mjs';
import { canCommand, fail, good, log, startIfReady } from './state.mjs';

export function buildReason(state, faction, target, building) {
  const holding = state.lands[target];
  return canCommand(state)
    || (holding.owner !== faction && 'Wybierz własną prowincję.')
    || (holding.building && 'W tej prowincji stoi już budynek.')
    || (state.factions[faction].gold < BUILDINGS[building].cost && 'Za mało złota.')
    || '';
}

export function build(state, faction, target, building) {
  const reason = buildReason(state, faction, target, building);
  if (reason) return fail(reason);
  startIfReady(state);
  state.factions[faction].gold -= BUILDINGS[building].cost;
  state.lands[target].building = building;
  const message = 'Ukończono budowę w prowincji „' + PROVINCES[target].name + '”. ' + BUILDINGS[building].name + ' jest gotowa.';
  log(state, message, 'good');
  return good(message);
}

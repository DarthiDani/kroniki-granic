import { BUILDINGS, FACTIONS, PLAYER, PROVINCES, TERRAIN } from '../game/config.mjs';
import { createGame, getStats, isOver } from '../game/state.mjs';
import { attack, attackInfo, defenseAt, startingTarget } from '../game/combat.mjs';
import { build, buildReason } from '../game/economy.mjs';
import { pactReason, pactRemaining, proposePact } from '../game/diplomacy.mjs';
import { tick, togglePause } from '../game/clock.mjs';
import { createAtlas } from '../map/atlas.mjs';
import { bindMapControls } from '../map/controls.mjs';
import { addStaticIcons, icon } from './icons.mjs';
import { setupTutorial } from './tutorial.mjs';

const byId = id => document.getElementById(id);
addStaticIcons();
const canvas = byId('map');
const atlas = createAtlas(canvas);
const strength = byId('strength');
const attackButton = byId('attack');
const pauseButton = byId('pause');
const dialogs = Array.from(document.querySelectorAll('dialog'));
const number = new Intl.NumberFormat('pl-PL');
const formatTime = seconds => String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
const statusLabels = { ready: 'Gotowa', running: 'W toku', paused: 'Pauza', won: 'Wygrana', lost: 'Przegrana' };
const set = (id, text) => {
  const element = byId(id);
  if (element.textContent !== String(text)) element.textContent = text;
};

let state = createGame();
let selected = startingTarget(state);

let toastTimer;
let previousEvents;
let renderedStatus;

const pactButton = document.createElement('button');
pactButton.className = 'outline-button';
pactButton.addEventListener('click', () => handle(proposePact(state, state.lands[selected].owner)));
byId('selection-actions').append(pactButton);

const detailBoxes = Array.from({ length: 2 }, () => {
  const box = document.createElement('div');
  const label = document.createElement('span');
  const value = document.createElement('strong');
  box.className = 'detail-box';
  box.append(label, value);
  byId('province-detail').append(box);
  return [label, value];
});

const factionRows = FACTIONS.map((faction, id) => {
  const row = document.createElement('button');
  row.className = 'faction-row';
  row.style.setProperty('--faction', faction.color);
  row.innerHTML = '<span class="faction-mark">' + icon(faction.mark) + '</span><span class="faction-name"></span><span class="faction-lands">' + icon('flag') + '<span></span></span>';
  const name = row.querySelector('.faction-name');
  name.append(document.createTextNode(faction.name));
  const pact = document.createElement('small');
  name.append(pact);
  const lands = row.querySelector('.faction-lands span');
  row.addEventListener('click', () => selectFaction(id));
  byId('factions').append(row);
  return { row, pact, lands };
});

function selectFaction(id) {
  const faction = state.factions[id];
  const holds = PROVINCES.filter(province => state.lands[province.id].owner === id);
  const border = holds.find(province => !attackInfo(state, PLAYER, province.id, Number(strength.value)).reason);
  const home = holds.find(province => province.id === faction.capital);
  const province = border || home || holds[0];
  if (province) pick(province.id);
}

function writeDetails(pairs) {
  for (const [index, [name, data]] of pairs.entries()) {
    const [label, value] = detailBoxes[index];
    label.textContent = name;
    value.textContent = data;
  }
}

function renderSelection() {
  const province = PROVINCES[selected];
  const { owner, building } = state.lands[selected];
  const faction = FACTIONS[owner];
  const preview = attackInfo(state, PLAYER, selected, Number(strength.value));
  const own = owner === PLAYER;
  const pact = owner > PLAYER ? pactRemaining(state, PLAYER, owner) : 0;
  const pactError = owner > PLAYER ? pactReason(state, owner) : '';

  set('owner', own ? 'Marchia Myślenicka · Ty' : (faction?.name ?? 'Ziemia neutralna'));
  byId('owner-dot').style.backgroundColor = faction?.color ?? '#a1ae8c';
  set('province-name', province.name);
  writeDetails([
    ['Teren', TERRAIN[province.terrain].name],
    own ? ['Zabudowa', building ? BUILDINGS[building].name : 'Wolne miejsce'] : ['Obrona', preview.defense + ' żołn.']
  ]);

  const actions = byId('selection-actions');
  actions.hidden = owner <= PLAYER;
  if (owner > PLAYER) {
    const label = pact ? 'Pakt aktywny · ' + pact + ' s' : 'Zaproponuj pakt';
    if (pactButton.dataset.label !== label) {
      pactButton.innerHTML = icon('handshake') + label;
      pactButton.dataset.label = label;
    }
    pactButton.disabled = Boolean(pactError);
    pactButton.title = pactError;
  }

  const note = byId('province-note');
  note.className = 'selection-note';
  if (own) {
    note.textContent = 'Obrona · ' + defenseAt(state, selected) + ' żołn.';
  } else if (pact) {
    note.textContent = 'Obie strony mogą znów atakować za ' + pact + ' s.';
  } else if (pactError.startsWith('Następna')) {
    note.textContent = pactError;
  } else if (preview.reason) {
    note.textContent = preview.reason;
  } else if (preview.sent > preview.defense) {
    note.textContent = 'Przewidywane straty · ' + Math.ceil(preview.defense * 0.8) + ' żołn.';
    note.classList.add('good');
  } else {
    note.textContent = 'Za mało wojska na tę wyprawę.';
    note.classList.add('risk');
  }

  const percent = Number(strength.value);
  set('percent', percent + '%');
  set('send', number.format(preview.sent) + ' żołn.');
  strength.style.setProperty('--fill', (percent - 10) / 70 * 100 + '%');
  attackButton.disabled = Boolean(preview.reason);
  attackButton.title = preview.reason || (preview.sent <= preview.defense ? 'Wyprawa zostanie odparta przy tej sile.' : '');
  const attackLabel = owner > PLAYER ? 'Zaatakuj prowincję' : 'Zajmij prowincję';
  if (attackButton.dataset.label !== attackLabel) {
    attackButton.innerHTML = icon('swords') + attackLabel;
    attackButton.dataset.label = attackLabel;
  }
}

function renderEconomy() {
  for (const building of Object.keys(BUILDINGS)) {
    const reason = buildReason(state, PLAYER, selected, building);
    const button = byId(building);
    button.disabled = Boolean(reason);
    button.title = reason;
  }
  const land = state.lands[selected];
  let hint = 'Jeden budynek na prowincję.';
  if (land.owner !== PLAYER) hint = 'Wybierz własną prowincję.';
  else if (land.building) hint = 'Tutaj stoi już budynek.';
  else if (state.factions[PLAYER].gold < BUILDINGS.farm.cost) hint = 'Za mało złota na budowę.';
  set('build-note', hint);
}

function renderFactions() {
  let active = 0;
  for (const [id, { row, pact, lands }] of factionRows.entries()) {
    const land = getStats(state, id).land;
    const truce = id > PLAYER && pactRemaining(state, PLAYER, id);
    if (land) active++;
    lands.textContent = land;
    pact.textContent = id === PLAYER ? 'TY' : truce ? 'PAKT' : '';
    row.disabled = !land;
    row.classList.toggle('eliminated', !land);
    row.setAttribute('aria-pressed', String(state.lands[selected].owner === id));
    row.setAttribute('aria-label', FACTIONS[id].name + ', prowincje: ' + land + (truce ? ', pakt aktywny' : ''));
  }
  set('faction-count', active + ' / ' + FACTIONS.length + ' aktywnych');
}

function renderLog() {
  if (previousEvents === state.events) return;
  previousEvents = state.events;
  const fragment = document.createDocumentFragment();
  for (const event of state.events) {
    const item = document.createElement('li');
    const time = document.createElement('time');
    const message = document.createElement('span');
    item.className = event.tone;
    time.textContent = formatTime(event.time);
    message.textContent = event.message;
    item.append(time, message);
    fragment.append(item);
  }
  byId('log').replaceChildren(fragment);
}

function render() {
  const { troops, gold } = state.factions[PLAYER];
  const { land, capacity, troopIncome, goldIncome } = getStats(state, PLAYER);
  set('troops', number.format(troops));
  set('cap', '/ ' + number.format(capacity));
  set('troop-income', !land ? '0 / s' : troops >= capacity ? 'Limit osiągnięty' : '+' + troopIncome + ' / s');
  set('gold', number.format(gold));
  set('gold-income', '+' + goldIncome + ' / s');
  set('land', land);
  set('total', '/ ' + PROVINCES.length);
  set('share', number.format(Math.round(land / PROVINCES.length * 100)) + '% mapy');
  set('time', formatTime(state.time));
  set('clock-label', statusLabels[state.status]);
  byId('state-dot').classList.toggle('running', state.status === 'running');

  const pauseLabel = { ready: 'Start', running: 'Pauza', paused: 'Wznów' }[state.status];
  if (renderedStatus !== state.status) {
    pauseButton.innerHTML = icon(state.status === 'running' ? 'pause' : 'play') + (pauseLabel ?? 'Start');
    pauseButton.disabled = isOver(state);
    renderedStatus = state.status;
    if (isOver(state)) {
      set('end-title', state.status === 'won' ? 'Powiat zdobyty!' : 'Marchia upadła');
      set('end-copy', state.status === 'won'
        ? 'Marchia Myślenicka wygrała po ' + formatTime(state.time) + '. Prowincje pod twoją kontrolą: ' + land + ' z ' + PROVINCES.length + '.'
        : 'Marchia Myślenicka utraciła ostatnią prowincję.');
      byId('end').returnValue = '';
      byId('end').showModal();
    }
  }

  renderSelection();
  renderEconomy();
  renderFactions();
  renderLog();
  atlas.draw(state, selected, mapControls.hoveredSector());
}

function showToast(message) {
  const toast = byId('toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2900);
}

function handle(result) {
  render();
  if (!isOver(state)) showToast(result.message);
}

function pick(id) {
  selected = id;
  mapControls.hideTooltip();
  render();
}


function restart() {
  state = createGame();
  selected = startingTarget(state);
  previousEvents = undefined;
  mapControls.resetCamera();
  strength.value = '35';
  clearTimeout(toastTimer);
  byId('toast').hidden = true;
  render();
}

strength.addEventListener('input', renderSelection);
attackButton.addEventListener('click', () => handle(attack(state, PLAYER, selected, Number(strength.value))));
pauseButton.addEventListener('click', () => { togglePause(state); render(); });
byId('farm').addEventListener('click', () => handle(build(state, PLAYER, selected, 'farm')));
byId('city').addEventListener('click', () => handle(build(state, PLAYER, selected, 'city')));

byId('reset').addEventListener('click', () => {
  byId('confirm-reset').returnValue = '';
  byId('confirm-reset').showModal();
});
for (const id of ['confirm-reset', 'end']) {
  const dialog = byId(id);
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'restart') restart();
  });
}

const mapControls = bindMapControls({
  canvas, atlas, getSelected: () => selected, pick,
  redraw: hover => atlas.draw(state, selected, hover)
});
const tutorial = setupTutorial({ dialog: byId('tutorial'), trigger: byId('rules'), map: canvas });

setInterval(() => {
  if (state.status !== 'running' || document.hidden || dialogs.some(dialog => dialog.open)) return;
  tick(state);
  render();
}, 1000);

render();
tutorial.openOnFirstVisit();

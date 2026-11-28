import { PLAYER, PROVINCES } from '../game/config.mjs';
import { attack, attackInfo, startingTarget } from '../game/combat.mjs';
import { createGame, getStats } from '../game/state.mjs';

const STORAGE_KEY = 'kroniki-granic-tutorial-v1';

export function setupTutorial({ dialog, trigger, map }) {
  const steps = [...dialog.querySelectorAll('.tutorial-step')];
  const stepCount = dialog.querySelector('#tutorial-progress');
  const previous = dialog.querySelector('#tutorial-back');
  const next = dialog.querySelector('#tutorial-next');
  const slider = dialog.querySelector('#tutorial-strength');
  const numbers = dialog.querySelector('#tutorial-numbers');
  const result = dialog.querySelector('#tutorial-result');

  let activeStep = 0;
  let returnFocus = map;

  function updatePreview() {
    const demo = createGame();
    const target = startingTarget(demo);
    const percent = Number(slider.value);
    const { sent, defense } = attackInfo(demo, PLAYER, target, percent);
    numbers.textContent = percent + '% · Wysyłasz ' + sent + ' · Obrona ' + defense;
  }

  function showStep(index) {
    activeStep = index;
    for (const [stepIndex, step] of steps.entries()) {
      step.hidden = stepIndex !== activeStep;
    }
    stepCount.textContent = 'Krok ' + (activeStep + 1) + ' z ' + steps.length;
    previous.hidden = activeStep === 0;
    next.textContent = activeStep === steps.length - 1 ? 'Do kampanii' : 'Dalej';
  }

  function open(focusAfter) {
    if (dialog.open) return;
    returnFocus = focusAfter;
    slider.value = '35';
    result.textContent = '';
    updatePreview();
    showStep(0);
    dialog.showModal();
    dialog.querySelector('#tutorial-title').focus();
  }

  dialog.querySelector('#tutorial-try').addEventListener('click', () => {
    const demo = createGame();
    const target = startingTarget(demo);
    const before = demo.factions[PLAYER].troops;
    const outcome = attack(demo, PLAYER, target, Number(slider.value));
    const losses = before - demo.factions[PLAYER].troops;
    const sectors = getStats(demo, PLAYER).land;
    result.textContent = outcome.ok
      ? 'Zdobywasz „' + PROVINCES[target].name + '”. Straty: ' + losses + '. Masz ' + sectors + ' sektory.'
      : 'Wyprawa odparta. Straty: ' + losses + '. Nadal masz ' + sectors + ' sektory.';
  });

  slider.addEventListener('input', () => {
    updatePreview();
    result.textContent = '';
  });
  previous.addEventListener('click', () => {
    showStep(activeStep - 1);
    steps[activeStep].focus();
  });
  next.addEventListener('click', () => {
    if (activeStep === steps.length - 1) {
      dialog.close();
      return;
    }
    showStep(activeStep + 1);
    steps[activeStep].focus();
  });

  trigger.addEventListener('click', () => open(trigger));
  dialog.addEventListener('close', () => {
    try {
      localStorage.setItem(STORAGE_KEY, 'seen');
    } catch {
      // Some browsers block storage for downloaded HTML files.
    }
    returnFocus.focus({ preventScroll: true });
  });

  return {
    openOnFirstVisit() {
      try {
        if (localStorage.getItem(STORAGE_KEY) === 'seen') return;
      } catch {
        // The tutorial remains available even when storage is unavailable.
      }
      open(map);
    }
  };
}

import { PROVINCES } from '../game/config.mjs';

export function bindMapControls({ canvas, atlas, getSelected, pick, redraw }) {
  const byId = id => document.getElementById(id);
  const tooltip = byId('map-tooltip');
  let hover;
  let drag;

  function updateZoomControls() {
    byId('zoom-in').disabled = atlas.zoomLevel() >= 2.7;
    byId('zoom-out').disabled = atlas.zoomLevel() <= 1;
    byId('zoom-reset').disabled = atlas.zoomLevel() <= 1;
  }

  function zoom(step, x, y) {
    hideTooltip();
    atlas.zoom(step, x, y);
    updateZoomControls();
  }

  function hideTooltip() {
    hover = undefined;
    tooltip.hidden = true;
  }

  canvas.addEventListener('pointerdown', event => {
    if (drag || (event.button !== 0 && event.button !== 1)) return;
    drag = { x: event.clientX, y: event.clientY, moved: false, pointer: event.pointerId, button: event.button };
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', event => {
    const { clientX, clientY, pointerType } = event;
    if (drag && drag.pointer !== event.pointerId) return;
    if (drag && (drag.moved || Math.hypot(clientX - drag.x, clientY - drag.y) > 5)) {
      drag.moved = true;
      hideTooltip();
      if (atlas.zoomLevel() > 1) atlas.pan(clientX - drag.x, clientY - drag.y);
      drag.x = clientX;
      drag.y = clientY;
      return;
    }
    if (pointerType !== 'mouse' || drag) return;
    const province = atlas.hit(clientX, clientY);
    const before = hover;
    if (province) {
      hover = province.id;
      tooltip.textContent = province.name;
      tooltip.hidden = hover === getSelected();
      const rect = canvas.getBoundingClientRect();
      tooltip.style.left = Math.max(6, Math.min(clientX - rect.left + 13, rect.width - tooltip.offsetWidth - 7)) + 'px';
      tooltip.style.top = Math.max(5, Math.min(clientY - rect.top - 35, rect.height - 27)) + 'px';
    } else hideTooltip();
    if (before !== hover) redraw(hover);
  });

  canvas.addEventListener('pointerup', event => {
    if (!drag || drag.pointer !== event.pointerId) return;
    const { moved, button } = drag;
    drag = undefined;
    if (moved || button !== 0) return;
    const province = atlas.hit(event.clientX, event.clientY);
    if (province) pick(province.id);
  });
  canvas.addEventListener('pointercancel', event => {
    if (drag?.pointer === event.pointerId) drag = undefined;
  });
  canvas.addEventListener('pointerleave', () => {
    if (hover === undefined) return;
    hideTooltip();
    redraw(hover);
  });
  canvas.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    zoom(event.deltaY < 0 ? 0.35 : -0.35, event.clientX, event.clientY);
  }, { passive: false });

  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  canvas.addEventListener('keydown', event => {
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const start = PROVINCES[getSelected()];
    const [x, y] = direction;
    let best;
    let score = Infinity;
    for (const next of PROVINCES) {
      const dx = next.x - start.x;
      const dy = next.y - start.y;
      const forward = dx * x + dy * y;
      if (forward <= 0 || !start.neighbors.includes(next.id)) continue;
      const offset = Math.abs(dx * y - dy * x);
      const candidate = forward + offset * 2.25;
      if (candidate >= score) continue;
      best = next;
      score = candidate;
    }
    if (best) pick(best.id);
  });

  byId('zoom-in').addEventListener('click', () => zoom(0.35));
  byId('zoom-out').addEventListener('click', () => zoom(-0.35));
  byId('zoom-reset').addEventListener('click', () => {
    resetCamera();
  });
  byId('map-view').addEventListener('click', () => {
    const isGminaView = atlas.toggleGminas();
    byId('map-view').setAttribute('aria-pressed', String(isGminaView));
    byId('ownership-key').hidden = isGminaView;
    byId('gmina-key').hidden = !isGminaView;
  });

  function resetCamera() {
    hideTooltip();
    atlas.reset();
    updateZoomControls();
  }

  updateZoomControls();
  return { resetCamera, hideTooltip, hoveredSector: () => hover };
}

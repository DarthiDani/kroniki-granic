import { FACTIONS, GMINAS, HEIGHT, NEUTRAL, PLAYER, PROVINCES, TERRAIN, WIDTH } from '../game/config.mjs';
import { buildBackground, buildRelief, countyPath, drawCompass, drawGminaLabel, marker, pathFor } from './artwork.mjs';
import { provinceAt } from './geometry.mjs';

const districtPaths = GMINAS.map(({ shapes }) => pathFor(shapes));
const sectorPaths = PROVINCES.map(({ shapes }) => pathFor(shapes));
const mapColors = ['#659e95', '#8a9eaf', '#b2a073', '#987da2', '#ae885e', '#789c74', '#658981', '#a2a76b', '#8e7776'];

export function createAtlas(canvas) {
  const ctx = canvas.getContext('2d');
  const background = buildBackground();
  const relief = buildRelief();
  const camera = { zoom: 1, x: 0, y: 0, scale: 1, offsetX: 0, offsetY: 0 };
  let current;
  let gminaView = false;

  function draw(state, selected, hover) {
    current = [state, selected, hover];
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const { zoom, x, y } = camera;
    const visibleWidth = rect.width < 520 ? WIDTH - 255 : WIDTH;
    const baseScale = Math.min(rect.width / visibleWidth, rect.height / HEIGHT);
    camera.scale = baseScale * zoom;
    camera.offsetX = (rect.width - WIDTH * camera.scale) / 2 + x;
    camera.offsetY = (rect.height - HEIGHT * camera.scale) / 2 + y;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#23302b';
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.translate(camera.offsetX, camera.offsetY);
    ctx.scale(camera.scale, camera.scale);
    ctx.drawImage(background, 0, 0, WIDTH, HEIGHT);
    drawCompass(ctx);

    ctx.save();
    ctx.clip(countyPath, 'evenodd');
    ctx.fillStyle = '#71816c';
    ctx.fill(countyPath, 'evenodd');
    for (const province of PROVINCES) {
      const { owner } = state.lands[province.id];
      ctx.fillStyle = gminaView ? mapColors[province.region]
        : owner === NEUTRAL ? TERRAIN[province.terrain].tint : FACTIONS[owner].fill;
      ctx.fill(sectorPaths[province.id], 'evenodd');
    }
    ctx.drawImage(relief, 0, 0, WIDTH, HEIGHT);
    ctx.lineJoin = 'round';
    if (!gminaView) {
      ctx.strokeStyle = '#26372fbe';
      ctx.lineWidth = 1.05;
      for (const path of sectorPaths) ctx.stroke(path);
    }
    ctx.strokeStyle = '#2b3327dd';
    ctx.lineWidth = 3.3;
    for (const path of districtPaths) ctx.stroke(path);
    ctx.strokeStyle = '#eee1bdbc';
    ctx.lineWidth = 1.55;
    for (const path of districtPaths) ctx.stroke(path);

    if (hover !== undefined && hover !== selected) {
      ctx.fillStyle = '#ead8a836';
      ctx.fill(sectorPaths[hover], 'evenodd');
      ctx.strokeStyle = '#f7dfaaa0';
      ctx.lineWidth = 1.7;
      ctx.stroke(sectorPaths[hover]);
    }
    if (selected !== undefined) {
      ctx.fillStyle = '#f0d99b4a';
      ctx.fill(sectorPaths[selected], 'evenodd');
      ctx.strokeStyle = '#473a22';
      ctx.lineWidth = 4.4;
      ctx.stroke(sectorPaths[selected]);
      ctx.strokeStyle = '#f3d698';
      ctx.lineWidth = 2.05;
      ctx.stroke(sectorPaths[selected]);
    }
    ctx.restore();

    ctx.strokeStyle = '#293c33';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.stroke(countyPath);
    ctx.strokeStyle = '#c5c8a8';
    ctx.lineWidth = 1.2;
    ctx.stroke(countyPath);
    if (selected !== undefined) {
      ctx.save();
      ctx.clip(countyPath, 'evenodd');
      ctx.strokeStyle = '#f3d698';
      ctx.lineWidth = 2.05;
      ctx.stroke(sectorPaths[selected]);
      ctx.restore();
    }

    state.factions.forEach((faction, id) => {
      const held = PROVINCES.filter(p => state.lands[p.id].owner === id);
      if (!held.length) return;
      const home = state.lands[faction.capital].owner === id ? PROVINCES[faction.capital] : held[0];
      const { color, mark } = FACTIONS[id];
      if (!gminaView) marker(ctx, home.x, home.y, mark, color, id === PLAYER ? 1.20 : 1.0);
    });

    for (const province of PROVINCES) {
      if (gminaView) break;
      const { owner, building } = state.lands[province.id];
      if (building) marker(ctx, province.x + 18, province.y - 20, building === 'farm' ? 'wheat' : 'castle', '#efd18d', 0.78);
      if (owner !== NEUTRAL || selected === province.id) continue;
      ctx.fillStyle = '#e6e6c85e';
      ctx.beginPath();
      ctx.arc(province.x, province.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const { name, anchor: [x, y] } of GMINAS) drawGminaLabel(ctx, name, x, y);
  }

  function hit(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return provinceAt(
      (clientX - rect.left - camera.offsetX) / camera.scale,
      (clientY - rect.top - camera.offsetY) / camera.scale
    );
  }

  function pan(dx, dy) {
    const limitX = WIDTH * camera.scale * 0.45;
    const limitY = HEIGHT * camera.scale * 0.45;
    camera.x = Math.min(limitX, Math.max(-limitX, camera.x + dx));
    camera.y = Math.min(limitY, Math.max(-limitY, camera.y + dy));
    if (current) draw(...current);
  }

  function zoomTo(value, clientX, clientY) {
    const next = Math.max(1, Math.min(2.7, value));
    if (next === camera.zoom && next !== 1) return;
    const rect = canvas.getBoundingClientRect();
    const anchorX = clientX === undefined ? 0 : clientX - rect.left - rect.width / 2;
    const anchorY = clientY === undefined ? 0 : clientY - rect.top - rect.height / 2;
    const ratio = next / camera.zoom;
    camera.x = next === 1 ? 0 : (camera.x - anchorX) * ratio + anchorX;
    camera.y = next === 1 ? 0 : (camera.y - anchorY) * ratio + anchorY;
    camera.zoom = next;
    canvas.style.touchAction = next === 1 ? 'pan-y' : 'none';
    if (current) draw(...current);
  }

  canvas.style.touchAction = 'pan-y';
  new ResizeObserver(() => { if (current) draw(...current); }).observe(canvas);
  function toggleGminas() {
    gminaView = !gminaView;
    if (current) draw(...current);
    return gminaView;
  }

  return { draw, hit, pan, toggleGminas, zoom: (step, x, y) => zoomTo(camera.zoom + step, x, y), reset: () => zoomTo(1), zoomLevel: () => camera.zoom };
}

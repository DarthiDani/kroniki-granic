import { PROVINCES } from '../game/config.mjs';

export function contains(polygon, x, y) {
  let inside = false;
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const [ax, ay] = polygon[index];
    const [bx, by] = polygon[previous];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

export function withinShapes(shapes, x, y) {
  return shapes.some(([outline, ...holes]) =>
    contains(outline, x, y) && holes.every(hole => !contains(hole, x, y))
  );
}

export function provinceAt(x, y) {
  return PROVINCES.find(province => withinShapes(province.shapes, x, y));
}

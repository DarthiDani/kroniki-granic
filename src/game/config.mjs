import { MAP_DATA } from '../map/map-data.mjs';

export const WIDTH = 1100;
export const HEIGHT = 760;
export const NEUTRAL = -1;
export const PLAYER = 0;
export const PACT_TIME = 45;
export const WIN_SHARE = 0.75;

export const FACTIONS = [
  { name: 'Marchia Myślenicka', mark: 'flag', color: '#78d7bc', fill: '#438c79', home: [469, 241], start: 3, troops: 96 },
  { name: 'Żelazna Korona', mark: 'crown', color: '#efa298', fill: '#934f4e', home: [715, 144], start: 4, troops: 52 },
  { name: 'Złote Księstwo', mark: 'sun', color: '#e8c181', fill: '#947746', home: [791, 227], start: 3, troops: 42 },
  { name: 'Straż Północy', mark: 'mountain', color: '#a1bde7', fill: '#496884', home: [510, 78], start: 4, troops: 44 },
  { name: 'Liga Wrzosów', mark: 'banner', color: '#ccb0dd', fill: '#765c85', home: [529, 502], start: 3, troops: 38 },
  { name: 'Leśny Związek', mark: 'pine', color: '#b6ce91', fill: '#667b4b', home: [266, 232], start: 3, troops: 34 }
];

export const TERRAIN = {
  meadow: { name: 'Równiny', tint: '#79836a', guard: 5 },
  forest: { name: 'Lasy', tint: '#65785e', guard: 8 },
  hills: { name: 'Wzgórza', tint: '#888368', guard: 10 },
  ridge: { name: 'Góry', tint: '#83877a', guard: 13 },
  marsh: { name: 'Mokradła', tint: '#697e73', guard: 7 }
};

export const BUILDINGS = {
  farm: { name: 'Farma', cost: 35 },
  city: { name: 'Miasto', cost: 65 }
};

export const GMINAS = MAP_DATA.gminas;
export const COUNTY = MAP_DATA.county;
export const PROVINCES = MAP_DATA.provinces;

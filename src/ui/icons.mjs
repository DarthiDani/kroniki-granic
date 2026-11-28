const icons = {
  compass: '<circle cx="12" cy="12" r="8"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M15.5 8.5l-2 5-5 2 2-5z"/>',
  book: '<path d="M12 6v14m0-14C9 3.5 6 3.5 3 5v13c3-1.5 6-1.5 9 1 3-2.5 6-2.5 9-1V5c-3-1.5-6-1.5-9 1z"/>',
  map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15"/>',
  play: '<path d="m9 5 11 7-11 7z" fill="currentColor" stroke-width="1"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="2.25"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 6m-2-13v7h7"/>',
  army: '<path d="M3 21h18m-16 0v-9l2-1m12 10v-9l-2-1M8 9V7a4 4 0 0 1 8 0v2m-1 12v-5a3 3 0 0 0-6 0v5m-2-9V9h10v3"/>',
  coin: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="5.35"/><path d="m12 9 2 3-2 3-2-3z"/>',
  flag: '<path d="M5 21V4c3-2 6 2 10 1l4-1v10l-4 1c-4 1-7-3-10-1"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  focus: '<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="2"/>',
  cursor: '<path d="m4 3 15 8-7 2-2 7z"/>',
  swords: '<path d="M4 4h5l9 9m2-9h-5l-3 3m-3 3-3 3m-2-9v5l9 9M20 4v5l-3 3M4 12l5 5m-2-2-4 4m9 1 5-5m-2 2 4 4m-7-3 7-7"/>',
  activity: '<path d="M3 5h18M3 12h18M3 19h18m-12-14h0m7 7h0m-10 7h0"/>',
  crosshair: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  banner: '<path d="M5 4h14M7 4v16l5-4 5 4V4"/>',
  castle: '<path d="M3 20V6h4v4h3V6h4v4h3V6h4v14h-7v-4h-4v4z"/>',
  wheat: '<path d="M12 22V6m0 0c-4-2-2-4 0-5 2 1 4 3 0 5zm0 7C6 13 4 9 4 7c5 0 8 2 8 6zm0 5c6 0 8-4 8-6-5 0-8 2-8 6zm0-5c6 0 8-4 8-6-5 0-8 2-8 6zm0 5c-6 0-8-4-8-6 5 0 8 2 8 6z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  crown: '<path d="m3 7 5 3 4-5 4 5 5-3-2 10H5Zm3 13h12"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
  mountain: '<path d="M2 20 12 4l10 16zm6-10 4 2 4-2"/>',
  pine: '<path d="m12 2 5 7h-2l5 7H4l5-7H7Zm0 14v5"/>',
  handshake: '<path d="m2 13 4-7 4 1m12 6-4-7-4 1-3-1-4 4 2 2 3-2 5 5-5 5-6-5m11 0 3-2"/>'
};

export const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';

export function addStaticIcons() {
  for (const element of document.querySelectorAll('[data-icon]')) element.innerHTML = icon(element.dataset.icon);
  for (const element of document.querySelectorAll('[data-with]')) element.insertAdjacentHTML('afterbegin', icon(element.dataset.with));
}

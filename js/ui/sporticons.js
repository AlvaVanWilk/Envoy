// Emblems of the sports in the Talentbaum, 24 x 24, in the manner of
// icons.js: filled silhouettes in currentColor with engraved details.

const emblem = (body) => `<svg viewBox="0 0 24 24" fill="currentColor">${body}</svg>`;
const eng = (d, width = 1.1) => `<path class="eng" d="${d}" fill="none" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const engFill = (d) => `<path class="eng-fill" d="${d}"/>`;
const stroke = (d, width = 1.8) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const SPORT_ICONS = {
  // a ball of iron with a handle
  kettlebell: emblem(`${stroke('M8.5 9.6V6.9a3.5 3.5 0 0 1 7 0v2.7', 2.2)}<path d="M12 8a7 7 0 0 1 4.4 12.45H7.6A7 7 0 0 1 12 8Z"/>${eng('M8.3 13.4a4.2 4.2 0 0 1 2.9-2.6', 1.1)}${eng('M9.2 20.3h5.6', 0.9)}`),
};

// A leaf for a sport that has no emblem yet.
const LEAF = emblem(`<path d="M12 2.6c4.6 3.2 6.6 7 6.6 10.6c0 3.9-2.9 6.6-6.6 6.6s-6.6-2.7-6.6-6.6C5.4 9.6 7.4 5.8 12 2.6Z"/><path d="M11.3 19.4h1.4v2.4h-1.4Z"/>${eng('M12 6.4v12.6M12 11l-2.8-2M12 14.2l3-2.2M12 17l-2.4-1.6', 0.9)}`);

export const sportIcon = (id) => SPORT_ICONS[id] || LEAF;

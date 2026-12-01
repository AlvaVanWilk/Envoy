// Emblems of the sports in the Talentbaum, 24 x 24, in the manner of
// icons.js: filled silhouettes in currentColor with engraved details.

const emblem = (body) => `<svg viewBox="0 0 24 24" fill="currentColor">${body}</svg>`;
const eng = (d, width = 1.1) => `<path class="eng" d="${d}" fill="none" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const engFill = (d) => `<path class="eng-fill" d="${d}"/>`;
const stroke = (d, width = 1.8) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ring = (cx, cy, r, width = 1.8) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${width}"/>`;

export const SPORT_ICONS = {
  // a dumbbell
  geraete: emblem(`<rect x="1.6" y="8" width="3.3" height="8" rx="1"/><rect x="5.4" y="5.4" width="3.5" height="13.2" rx="1.1"/><rect x="15.1" y="5.4" width="3.5" height="13.2" rx="1.1"/><rect x="19.1" y="8" width="3.3" height="8" rx="1"/><rect x="8.9" y="10.7" width="6.2" height="2.6"/>${eng('M7.1 7.8v8.4M16.9 7.8v8.4', 1)}`),
  // a ball of iron with a handle
  kettlebell: emblem(`${stroke('M8.5 9.6V6.9a3.5 3.5 0 0 1 7 0v2.7', 2.2)}<path d="M12 8a7 7 0 0 1 4.4 12.45H7.6A7 7 0 0 1 12 8Z"/>${eng('M8.3 13.4a4.2 4.2 0 0 1 2.9-2.6', 1.1)}${eng('M9.2 20.3h5.6', 0.9)}`),
  // someone running
  joggen: emblem(`<circle cx="15.6" cy="4.2" r="2.2"/>${stroke('M14.2 7.8L11 13.2M13.8 8.6L9.6 9.6L8.2 12.2M14 8.8l3.2 2.2l2.8-.9M11 13.2l3.8 2.2l-.7 5M11 13.2l-2.6 3.6l-4.2.8', 2.2)}`),
  // a bicycle with a spark
  ebike: emblem(`${ring(5.8, 16.6, 3.9)}${ring(18.2, 16.6, 3.9)}${stroke('M5.8 16.6L9.8 9.8h5.8l2.6 6.8M9.8 9.8l3.4 6.8H5.8M15.6 9.8l-.9-2.6h2.3M8.8 7.6h2.6', 1.6)}<path d="M13.3 1.2l-2.7 3.7h2l-.8 2.9l3.2-4h-2.2Z"/>`),
  // a lotus
  yoga: emblem(`<path d="M12 3.6c2.1 2.7 3.1 5.2 3.1 7.7s-1.2 4.6-3.1 5.7c-1.9-1.1-3.1-3.2-3.1-5.7S9.9 6.3 12 3.6Z"/><path d="M6 7.4c2.5.8 4.2 2.7 4.8 5.4c.4 1.9-.2 3.5-1.5 4.6c-2.5-.4-4.2-2.1-4.8-4.4c-.5-1.9.1-3.7 1.5-5.6Z"/><path d="M18 7.4c1.4 1.9 2 3.7 1.5 5.6c-.6 2.3-2.3 4-4.8 4.4c-1.3-1.1-1.9-2.7-1.5-4.6c.6-2.7 2.3-4.6 4.8-5.4Z"/><path d="M1.8 13.2c2.8-.2 4.9.9 6.4 3c-.4 1.7-1.9 2.8-3.8 2.8c-1.7-1.5-2.6-3.4-2.6-5.8Z"/><path d="M22.2 13.2c0 2.4-.9 4.3-2.6 5.8c-1.9 0-3.4-1.1-3.8-2.8c1.5-2.1 3.6-3.2 6.4-3Z"/><rect x="5.2" y="19.8" width="13.6" height="1.7" rx="0.8" opacity="0.75"/>${eng('M12 7.6v8.2', 0.9)}`),
  // a rope with two handles
  ropeskipping: emblem(`${stroke('M7.4 7.2C3.8 12.4 4.8 20.6 12 20.6s8.2-8.2 4.6-13.4', 1.7)}<rect x="5.7" y="1.8" width="2.8" height="6.4" rx="1.3" transform="rotate(-18 7.1 5)"/><rect x="15.5" y="1.8" width="2.8" height="6.4" rx="1.3" transform="rotate(18 16.9 5)"/>${eng('M6.4 3.6l2 .7M15.6 4.3l2-.7', 0.8)}`),
  // a pair of rings
  calisthenics: emblem(`${stroke('M7 1.6v8M17 1.6v8', 1.7)}${ring(7, 14.6, 4.4, 2.1)}${ring(17, 14.6, 4.4, 2.1)}<rect x="5.6" y="8.6" width="2.8" height="2.2" rx="0.6"/><rect x="15.6" y="8.6" width="2.8" height="2.2" rx="0.6"/>`),
  // a ball with its seam
  tennis: emblem(`<circle cx="12" cy="12" r="9.6"/>${eng('M5 5.6c3.6 3 3.6 9.8 0 12.8M19 5.6c-3.6 3-3.6 9.8 0 12.8', 1.3)}`),
  // a board on its wheels
  skateboard: emblem(`<path d="M1.2 9.4l1.3-.9c1 1.6 2.1 2.3 3.7 2.3h11.6c1.6 0 2.7-.7 3.7-2.3l1.3.9c-1.3 2.6-2.9 3.8-5 3.8H6.2c-2.1 0-3.7-1.2-5-3.8Z"/><circle cx="7" cy="17" r="2.5"/><circle cx="17" cy="17" r="2.5"/><rect x="6.3" y="13" width="1.4" height="2.2"/><rect x="16.3" y="13" width="1.4" height="2.2"/>${engFill('M6.2 17a.8.8 0 1 0 1.6 0a.8.8 0 1 0-1.6 0ZM16.2 17a.8.8 0 1 0 1.6 0a.8.8 0 1 0-1.6 0Z')}`),
  // a swimmer in the waves
  schwimmen: emblem(`<circle cx="16.6" cy="7" r="2.3"/>${stroke('M5.4 11.8l4.6-4.4l4.2 2.8', 2.2)}${stroke('M1.8 15.4c1.9-1.6 3.6-1.6 5.5 0s3.6 1.6 5.5 0s3.6-1.6 5.5 0c1.3 1.1 2.6 1.3 3.9.6M1.8 20c1.9-1.6 3.6-1.6 5.5 0s3.6 1.6 5.5 0s3.6-1.6 5.5 0c1.3 1.1 2.6 1.3 3.9.6', 1.9)}`),
  // mountains under the sun
  wandern: emblem(`<path d="M1.4 20.6L8.6 7.6l3.5 6l2.7-3.9l7.8 10.9Z"/><circle cx="18.4" cy="4.8" r="2.3"/>${eng('M7 10.6l1.7 1.3l1.6-1.5', 1)}${eng('M8.2 20.2c1-2.4 2.9-2.3 3.5-4.7', 1)}`),
  // someone sitting still inside an open circle
  meditation: emblem(`${stroke('M18.6 5.4A9.4 9.4 0 1 0 21.2 13', 1.6)}<circle cx="12" cy="7.6" r="2"/><path d="M12 10.2c1.9 0 3 1.2 3.2 3.2l.3 2.4l2.3.9c.8.3.7 1.5-.2 1.5H6.4c-.9 0-1-1.2-.2-1.5l2.3-.9l.3-2.4c.2-2 1.3-3.2 3.2-3.2Z"/>${eng('M9.6 16.2c1.6.6 3.2.6 4.8 0', 0.9)}`),
  // a boulder with holds, a mat below
  bouldern: emblem(`<path d="M4 19.8L5.2 8.8l5.2-5.6l6.6 1.2l3.4 6.4l-1.2 9Z"/><rect x="2.6" y="20.5" width="18.8" height="1.9" rx="0.7" opacity="0.75"/>${engFill('M8.2 9.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0ZM13 12.6a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0ZM9.2 16a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0Z')}${eng('M12.4 4.4l1.8 4.2M16 8.6l3 1.8', 0.8)}`),
};

// A leaf for a sport that has no emblem yet.
const LEAF = emblem(`<path d="M12 2.6c4.6 3.2 6.6 7 6.6 10.6c0 3.9-2.9 6.6-6.6 6.6s-6.6-2.7-6.6-6.6C5.4 9.6 7.4 5.8 12 2.6Z"/><path d="M11.3 19.4h1.4v2.4h-1.4Z"/>${eng('M12 6.4v12.6M12 11l-2.8-2M12 14.2l3-2.2M12 17l-2.4-1.6', 0.9)}`);

export const sportIcon = (id) => SPORT_ICONS[id] || LEAF;

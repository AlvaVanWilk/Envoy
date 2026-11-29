// Emblems of the sports in the Talentbaum, 24 x 24, in the manner of
// icons.js: filled silhouettes in currentColor with engraved details.

const emblem = (body) => `<svg viewBox="0 0 24 24" fill="currentColor">${body}</svg>`;
const eng = (d, width = 1.1) => `<path class="eng" d="${d}" fill="none" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const engFill = (d) => `<path class="eng-fill" d="${d}"/>`;
const stroke = (d, width = 1.8) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ring = (cx, cy, r, width = 1.8) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${width}"/>`;

export const SPORT_ICONS = {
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
  // a paddle and a ball
  tischtennis: emblem(`<circle cx="10.2" cy="9.6" r="7.3"/><rect x="13.6" y="14" width="3.5" height="8.2" rx="1.5" transform="rotate(-42 15.3 18.1)"/><circle cx="19.8" cy="5" r="2.1"/>${eng('M11.6 16.6l4.6-4.2', 1)}${eng('M5.6 7.6a5.2 5.2 0 0 1 3-2.8', 0.9)}`),
  // a board on its wheels
  skateboard: emblem(`<path d="M1.2 9.4l1.3-.9c1 1.6 2.1 2.3 3.7 2.3h11.6c1.6 0 2.7-.7 3.7-2.3l1.3.9c-1.3 2.6-2.9 3.8-5 3.8H6.2c-2.1 0-3.7-1.2-5-3.8Z"/><circle cx="7" cy="17" r="2.5"/><circle cx="17" cy="17" r="2.5"/><rect x="6.3" y="13" width="1.4" height="2.2"/><rect x="16.3" y="13" width="1.4" height="2.2"/>${engFill('M6.2 17a.8.8 0 1 0 1.6 0a.8.8 0 1 0-1.6 0ZM16.2 17a.8.8 0 1 0 1.6 0a.8.8 0 1 0-1.6 0Z')}`),
  // a skate with four wheels in a row
  inline: emblem(`<path d="M7.2 2h5.4v6.4l4.8 2.4c1.5.7 2.3 1.8 2.3 3.2v1H5.4v-4.1c0-1 .7-1.6 1.8-1.8Z"/><rect x="4.6" y="15.6" width="15.8" height="1.7" rx="0.6"/><circle cx="6.3" cy="20" r="1.9"/><circle cx="10.4" cy="20" r="1.9"/><circle cx="14.5" cy="20" r="1.9"/><circle cx="18.6" cy="20" r="1.9"/>${eng('M7.8 4.8h4.2M7.8 7.4h4.2', 0.9)}`),
  // a swimmer in the waves
  schwimmen: emblem(`<circle cx="16.6" cy="7" r="2.3"/>${stroke('M5.4 11.8l4.6-4.4l4.2 2.8', 2.2)}${stroke('M1.8 15.4c1.9-1.6 3.6-1.6 5.5 0s3.6 1.6 5.5 0s3.6-1.6 5.5 0c1.3 1.1 2.6 1.3 3.9.6M1.8 20c1.9-1.6 3.6-1.6 5.5 0s3.6 1.6 5.5 0s3.6-1.6 5.5 0c1.3 1.1 2.6 1.3 3.9.6', 1.9)}`),
  // mountains under the sun
  wandern: emblem(`<path d="M1.4 20.6L8.6 7.6l3.5 6l2.7-3.9l7.8 10.9Z"/><circle cx="18.4" cy="4.8" r="2.3"/>${eng('M7 10.6l1.7 1.3l1.6-1.5', 1)}${eng('M8.2 20.2c1-2.4 2.9-2.3 3.5-4.7', 1)}`),
  // a boulder with holds, a mat below
  bouldern: emblem(`<path d="M4 19.8L5.2 8.8l5.2-5.6l6.6 1.2l3.4 6.4l-1.2 9Z"/><rect x="2.6" y="20.5" width="18.8" height="1.9" rx="0.7" opacity="0.75"/>${engFill('M8.2 9.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0ZM13 12.6a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0-2.8 0ZM9.2 16a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0-2.4 0Z')}${eng('M12.4 4.4l1.8 4.2M16 8.6l3 1.8', 0.8)}`),
  // a boxing glove
  boxen: emblem(`<path d="M6.4 11.2C6.4 6.6 9.2 3.2 13 3.2c3.4 0 5.6 2.6 5.6 6.2v3.4c0 2.8-1.4 4.6-3.6 5.2v1.2H8.6v-2.4c-1.4-1-2.2-2.9-2.2-5.6Z"/><path d="M3.8 11.4c0-1.5.9-2.5 2.1-2.5S8 9.9 8 11.4v2.5c0 1.2-.9 2.1-2.1 2.1s-2.1-.9-2.1-2.1Z"/><rect x="8.2" y="19.8" width="7.2" height="2.7" rx="0.9" opacity="0.75"/>${eng('M9.8 12.8c2.6.9 5.2.9 7.8 0', 1)}${eng('M8.2 9.6v5.6', 0.9)}`),
  // yin and yang
  taichi: emblem(`<circle cx="12" cy="12" r="10"/>${engFill('M12 2a10 10 0 0 1 0 20a5 5 0 0 1 0-10a5 5 0 0 0 0-10Z')}<circle cx="12" cy="17" r="1.6"/>${engFill('M12 5.4a1.6 1.6 0 1 0 0 3.2a1.6 1.6 0 1 0 0-3.2Z')}`),
  // a shuttlecock
  badminton: emblem(`<path d="M8.5 16.4L5 4.4c2-1.2 4.3-1.8 7-1.8s5 .6 7 1.8l-3.5 12Z"/><path d="M8.2 17.2h7.6a3.8 3.8 0 0 1-7.6 0Z"/>${eng('M9.4 4l1.5 12M14.6 4l-1.5 12M12 3.4v12.8M6.4 9.2c3.7 1 7.5 1 11.2 0', 0.9)}`),
  // a skate on its blade
  eislaufen: emblem(`<path d="M6.8 2.2h5.6v6.2l4.6 2.2c1.6.8 2.4 1.9 2.4 3.4v1.2H5.2v-4.4c0-1.1.6-1.8 1.6-2Z"/><rect x="7.2" y="15" width="1.5" height="3"/><rect x="15.4" y="15" width="1.5" height="3"/><path d="M3 17.8h16.2c1.5 0 2.6.7 3 1.9H5.4c-1.3 0-2.2-.7-2.4-1.9Z"/>${eng('M7.6 4.8h4.2M7.6 7.4h4.2', 0.9)}`),
  // a line between two posts, someone on it
  slackline: emblem(`<rect x="1.8" y="7.6" width="2.4" height="14.6" rx="0.8"/><rect x="19.8" y="7.6" width="2.4" height="14.6" rx="0.8"/>${stroke('M4 13.4Q12 18.4 20 13.4', 1.4)}<circle cx="12" cy="4.2" r="1.9"/>${stroke('M12 6.6v5.2M7.4 7.8l4.6.9l4.6-.9M12 11.8l-1.3 3.4M12 11.8l1.4 3.3', 1.7)}`),
  // a leap over a wall
  parkour: emblem(`<path d="M1.6 14.6h8.6V22H1.6Z"/><path d="M10.2 18h6V22h-6Z" opacity="0.75"/><circle cx="16" cy="4.2" r="2.1"/>${stroke('M14.6 7l-3.4 3.4l-3.6.2M11.2 10.4l4.2 1.4l4-2.4M11.2 10.4l3.4 3.8l4.4.4', 2.1)}`),
};

// A leaf for a sport that has no emblem yet.
const LEAF = emblem(`<path d="M12 2.6c4.6 3.2 6.6 7 6.6 10.6c0 3.9-2.9 6.6-6.6 6.6s-6.6-2.7-6.6-6.6C5.4 9.6 7.4 5.8 12 2.6Z"/><path d="M11.3 19.4h1.4v2.4h-1.4Z"/>${eng('M12 6.4v12.6M12 11l-2.8-2M12 14.2l3-2.2M12 17l-2.4-1.6', 0.9)}`);

export const sportIcon = (id) => SPORT_ICONS[id] || LEAF;

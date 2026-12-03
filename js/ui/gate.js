// What comes over the whole screen once at the start, before anything else:
// the news of a new version (see news.js). (Until 5.35 an Envoy without an
// age was asked for it here, for the exercises of the Tageswerk.)

import { newsSince, openNews } from './news.js';
import { APP_VERSION } from '../config.js';
import { store } from '../store.js';

let open = false;
// While something lies over the whole screen, no tour begins (see app.js).
export const gateOpen = () => open;

// The news this device has not seen yet: all since the version it saw last
// (ui.news; before 5.22.2 the id of the news it saw, a version as well).
const unseenNews = () => newsSince(store.loadUi().news);
export function markNewsSeen() {
  store.saveUi({ ...store.loadUi(), news: APP_VERSION });
}

// Called after every drawing of the app; shows what is due, one after the other.
export function showGates(game) {
  if (open || !game.state.world.envoy) return;
  // a device that never saw any news (a new one) starts from this version
  if (!store.loadUi().news) markNewsSeen();
  const news = unseenNews();
  if (news.length > 0) {
    open = true;
    openNews(news, () => {
      markNewsSeen();
      open = false;
      game.refresh();   // what waited for it (a tour) comes now
    });
  }
}

// Which player the Watch page uses.
// "adfree": an Invidious server fetches the video from YouTube without the ads and plays it in its own player.
// "youtube": YouTube's own privacy-enhanced player (may show ads, but always works).
export type PlayerMode = 'adfree' | 'youtube';

// Public Invidious servers that allow being shown inside other websites. Checked 2026-12-25.
// If this one stops working, find another at https://api.invidious.io and add it here
// (and to frame-src in vite.config.ts).
export const ADFREE_SERVER = 'https://yt.chocolatemoo53.com';

const KEY = 'ytadblock:player';
export function savedPlayer(): PlayerMode { return localStorage.getItem(KEY) === 'youtube' ? 'youtube' : 'adfree'; }
export function savePlayer(m: PlayerMode) { localStorage.setItem(KEY, m); }

export function playerSrc(mode: PlayerMode, id: string): string {
  return mode === 'adfree'
    ? `${ADFREE_SERVER}/embed/${id}?autoplay=1&related_videos=false&comments=false`
    : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`;
}

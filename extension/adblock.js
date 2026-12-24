// Skips YouTube video ads. Video ads come from the same servers as the videos,
// so they can't simply be blocked: when the player is showing an ad, this mutes it,
// jumps to its end and presses "Skip". Also runs inside the player on the app's Watch page.
(() => {
  let enabled = true;
  let mutedByUs = false;

  const api = globalThis.browser ?? globalThis.chrome;
  api?.storage?.sync.get('block').then(({ block = true }) => { enabled = block; }).catch(() => {});
  api?.storage?.onChanged.addListener(c => { if (c.block) enabled = c.block.newValue !== false; });

  const SKIP = '.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button-slot button, .ytp-ad-overlay-close-button, .ytm-skip-ad-button';

  function tick() {
    if (!enabled) return;
    const player = document.querySelector('.html5-video-player');
    const video = player?.querySelector('video');
    if (!player || !video) return;
    const ad = player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting');
    if (ad) {
      if (!video.muted) { video.muted = true; mutedByUs = true; }
      if (Number.isFinite(video.duration) && video.duration > 0 && video.currentTime < video.duration - 0.2) {
        video.currentTime = video.duration - 0.1;
      }
      if (video.playbackRate < 16) video.playbackRate = 16;
      document.querySelectorAll(SKIP).forEach(b => b.click());
    } else {
      if (mutedByUs) { video.muted = false; mutedByUs = false; }
      if (video.playbackRate === 16) video.playbackRate = 1;
    }
  }

  setInterval(tick, 250);
})();

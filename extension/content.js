// Runs on youtube.com. When a video page opens, it sends that video to the
// YouTube Ad Block App: automatically (default), or with the floating button.
const APP = 'https://amanchaudhary21.github.io/youtube-add-block-app/';

function currentVideoId() {
  const u = new URL(location.href);
  const v = u.searchParams.get('v');
  if (u.pathname === '/watch' && v && /^[\w-]{11}$/.test(v)) return v;
  const m = u.pathname.match(/^\/(?:shorts|live)\/([\w-]{11})/);
  return m ? m[1] : null;
}

function openInApp(id) {
  document.querySelectorAll('video').forEach(v => v.pause());
  location.href = `${APP}#/watch?v=${id}`; // same tab: you land back in the app
}

function button(id) {
  let b = document.getElementById('ytab-send');
  if (!id) { b?.remove(); return; }
  if (!b) {
    b = document.createElement('button');
    b.id = 'ytab-send';
    b.textContent = '▶ Watch in Ad Block App';
    Object.assign(b.style, {
      position: 'fixed', right: '20px', bottom: '24px', zIndex: 99999, padding: '12px 18px', border: '0', borderRadius: '24px',
      background: 'linear-gradient(145deg,#7189ff,#3e5fe3)', color: '#fff', font: '600 14px system-ui,sans-serif',
      boxShadow: '0 6px 18px rgba(0,0,0,.35)', cursor: 'pointer'
    });
    document.body.appendChild(b);
  }
  b.onclick = () => openInApp(id);
}

let last = '';
async function check() {
  const id = currentVideoId();
  button(id);
  if (!id || id === last) return;
  last = id;
  const { auto = true } = await (globalThis.browser ?? chrome).storage.sync.get('auto');
  // "Back" from the app returns here: don't bounce straight back to the app again
  const back = sessionStorage.getItem('ytab-sent') === id;
  if (auto && !back) { sessionStorage.setItem('ytab-sent', id); openInApp(id); }
}

// YouTube changes pages without reloading, so watch for its navigation event and URL changes
document.addEventListener('yt-navigate-finish', check);
let href = location.href;
setInterval(() => { if (location.href !== href) { href = location.href; check(); } }, 700);
check();

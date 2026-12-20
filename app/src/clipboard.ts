import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { looksLikeYouTubeLink, parseYouTubeId } from './validation';

// Copy a link in YouTube, come back here, and the video starts playing:
// each time this tab comes back into view we look at the clipboard once.
const LAST_KEY = 'ytadblock:last-clipboard';

/** The video id in a copied YouTube link, or null (bare words are ignored). */
export function videoFromText(text: string | null | undefined): string | null {
  const t = (text ?? '').trim();
  if (!t || t.length > 2000 || !looksLikeYouTubeLink(t)) return null;
  return parseYouTubeId(t);
}

export async function readClipboardVideo(): Promise<{ id: string | null; text: string } | null> {
  if (!navigator.clipboard?.readText) return null;
  try { const text = await navigator.clipboard.readText(); return { id: videoFromText(text), text }; }
  catch { return null; } // permission refused or not allowed without a tap: the Paste & play button covers it
}

export function useClipboardAutoplay() {
  const nav = useNavigate();
  useEffect(() => {
    let busy = false;
    const check = async () => {
      if (busy || document.visibilityState !== 'visible') return;
      busy = true;
      try {
        const r = await readClipboardVideo();
        // open each copied link only once, so coming back later doesn't restart it
        if (r?.id && r.text !== sessionStorage.getItem(LAST_KEY)) {
          sessionStorage.setItem(LAST_KEY, r.text);
          nav(`/watch?v=${r.id}`);
        }
      } finally { busy = false; }
    };
    const onVisible = () => { void check(); };
    void check(); // also when the site is opened fresh after copying a link
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => { document.removeEventListener('visibilitychange', onVisible); window.removeEventListener('focus', onVisible); };
  }, [nav]);
}

export const rememberHandled = (text: string) => sessionStorage.setItem(LAST_KEY, text);

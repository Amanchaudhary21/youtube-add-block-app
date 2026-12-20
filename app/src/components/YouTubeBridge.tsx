import { useEffect, useRef } from 'react';
import { APP_NAME, bookmarkletHref } from '../bookmarklet';

// Two-way link between this app and youtube.com:
//  - "Go to YouTube" opens youtube.com in a new tab
//  - the bookmark button, clicked on any YouTube video, brings that video back here
export default function YouTubeBridge() {
  const link = useRef<HTMLAnchorElement>(null);
  // set the javascript: link outside React, which refuses to render such hrefs
  useEffect(() => { link.current?.setAttribute('href', bookmarkletHref()); }, []);

  return (
    <section className="bridge">
      <div className="bridge-copy">
        <p className="eyebrow">YouTube ↔ {APP_NAME}</p>
        <h2>Jump to YouTube, bring videos back here</h2>
        <ol className="desktop-only">
          <li>Drag the <b>▶ Watch in Ad Block App</b> button to your browser's bookmarks bar (once).</li>
          <li>On any YouTube video, click that bookmark: the video opens here in the cleaner player.</li>
          <li>Or copy a YouTube link and paste it in the search box above.</li>
        </ol>
        <ol className="mobile-only">
          <li>Tap <b>Go to YouTube</b> and find a video.</li>
          <li>Tap <b>Share → Copy link</b> under the video.</li>
          <li>Come back here, paste the link in the search box above and tap Explore: it plays here.</li>
        </ol>
      </div>
      <div className="bridge-actions">
        <a ref={link} className="bookmarklet desktop-only" onClick={e => { e.preventDefault(); alert('Drag this button to your bookmarks bar, then click it while watching a YouTube video.'); }}
          title="Drag me to your bookmarks bar">▶ Watch in Ad Block App</a>
        <a className="youtube-jump" href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer">Go to YouTube ↗</a>
      </div>
    </section>
  );
}

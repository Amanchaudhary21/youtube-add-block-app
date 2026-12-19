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
        <ol>
          <li>Drag the <b>▶ Watch in Ad Block App</b> button to your browser's bookmarks bar (once).</li>
          <li>On any YouTube video, click that bookmark: the video opens here in the cleaner player.</li>
          <li>Or copy a YouTube link and paste it in the search box above.</li>
        </ol>
      </div>
      <div className="bridge-actions">
        <a ref={link} className="bookmarklet" onClick={e => { e.preventDefault(); alert('Drag this button to your bookmarks bar, then click it while watching a YouTube video.'); }}
          title="Drag me to your bookmarks bar">▶ Watch in Ad Block App</a>
        <a className="youtube-jump" href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer">Go to YouTube ↗</a>
      </div>
    </section>
  );
}

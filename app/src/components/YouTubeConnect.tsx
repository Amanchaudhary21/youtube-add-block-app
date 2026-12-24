import { useEffect, useState } from 'react';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// Settings section: blocking ads, and getting videos from YouTube into this app without copying links.
export default function YouTubeConnect() {
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const installed = window.matchMedia('(display-mode: standalone)').matches;

  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    window.addEventListener('beforeinstallprompt', on);
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);

  const doInstall = async () => { if (!install) return; await install.prompt(); await install.userChoice; setInstall(null); };

  return (
    <section className="panel connect-yt"><h2>Block ads &amp; open YouTube videos here</h2>
      <p className="sub">A website can't remove ads inside YouTube's player by itself. The free extension below does it in your browser: it hides ad slots,
        blocks ad servers and skips video ads, on youtube.com and in this app's player.</p>

      <h3>💻 Computer (Chrome or Edge)</h3>
      <ol>
        <li><a className="inline-btn" href="./youtube-ad-block-extension.zip" download>Download the extension</a> and unzip it.</li>
        <li>Open <code>chrome://extensions</code> (Edge: <code>edge://extensions</code>) and turn on <b>Developer mode</b>.</li>
        <li>Click <b>Load unpacked</b> and pick the unzipped folder.</li>
        <li>Done. Click the extension icon to switch <b>Block YouTube ads</b> and <b>Open videos in the app</b> on or off.</li>
      </ol>

      <h3>📱 Android phone</h3>
      <ol>
        <li>{installed ? <b>✓ This app is installed.</b> : install
          ? <>Tap <button className="inline-btn" onClick={doInstall}>Install app</button> (once).</>
          : <>In Chrome, tap <b>⋮ → Add to Home screen → Install</b> (once).</>}</li>
        <li>In the YouTube app, tap <b>Share</b> on a video and choose <b>Ad Block App</b>. It plays here.</li>
        <li>For fewer ads while browsing YouTube itself, use the <b>Brave</b> browser, or <b>Firefox</b> with the <b>uBlock Origin</b> add-on.</li>
      </ol>
      <p className="sub">iPhone: copy the link in YouTube, then open this app and it plays by itself (or tap Paste &amp; play). Brave also works on iPhone.
        No app or website can remove ads inside the YouTube app itself.</p>
    </section>
  );
}

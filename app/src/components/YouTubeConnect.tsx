import { useEffect, useState } from 'react';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// Settings section: how to get videos from YouTube into this app without copying links.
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
    <section className="panel connect-yt"><h2>Open YouTube videos here automatically</h2>
      <h3>📱 Phone (Android)</h3>
      <ol>
        <li>{installed ? <b>✓ This app is installed.</b> : install
          ? <>Tap <button className="inline-btn" onClick={doInstall}>Install app</button> (once).</>
          : <>In Chrome, tap <b>⋮ → Add to Home screen → Install</b> (once).</>}</li>
        <li>In the YouTube app, on any video tap <b>Share</b>.</li>
        <li>Choose <b>Ad Block App</b> from the list. The video opens here by itself.</li>
      </ol>
      <p className="sub">iPhone: Safari doesn't let websites appear in the Share menu. Copy the link in YouTube, then open this app: the video starts by itself (or tap Paste &amp; play).</p>

      <h3>💻 Laptop (Chrome or Edge)</h3>
      <ol>
        <li><a className="inline-btn" href="./youtube-ad-block-extension.zip" download>Download the extension</a> and unzip it.</li>
        <li>Open <code>chrome://extensions</code> (Edge: <code>edge://extensions</code>) and turn on <b>Developer mode</b>.</li>
        <li>Click <b>Load unpacked</b> and pick the unzipped folder.</li>
        <li>Now open any video on youtube.com: it jumps straight here. To choose each time instead, click the extension icon and turn off "automatically"; a <b>Watch in Ad Block App</b> button then shows on YouTube.</li>
      </ol>
    </section>
  );
}

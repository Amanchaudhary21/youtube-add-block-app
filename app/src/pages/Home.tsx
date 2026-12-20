import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { pv, unwrap } from '../api';
import type { Video } from '../types';
import VideoCard, { Empty, Grid } from '../components/VideoCard';
import { useUI } from '../store';
import Search from './Search';

// Home: one search box, shortcuts to Favorites and Playlists, and recently watched videos.
export default function Home() {
  const nav = useNavigate();
  const show = useUI(s => s.show);
  const [params] = useSearchParams();
  const searching = !!params.get('q');
  const [recent, setRecent] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    unwrap(pv().history.list())
      .then(history => { if (active) setRecent(history); })
      .catch(e => show((e as Error).message, 'err'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [show]);

  return (
    <div className="home-page simple-home">
      <Search embedded />
      {!searching && <>
        <div className="home-shortcuts">
          <button className="shortcut" onClick={() => nav('/favorites')}><span aria-hidden="true">♡</span> Favorites</button>
          <button className="shortcut" onClick={() => nav('/playlists')}><span aria-hidden="true">☰</span> Playlists</button>
        </div>
        <section className="home-section">
          <div className="section-heading"><h2>Recently watched</h2><button className="text-button" onClick={() => nav('/history')}>History <span aria-hidden="true">→</span></button></div>
          {loading ? <div className="loading-row"><span /> Loading…</div>
            : recent.length ? <Grid>{recent.slice(0, 12).map(v => <VideoCard key={v.hid} v={v} />)}</Grid>
              : <Empty text="Videos you watch will show up here." />}
        </section>
      </>}
    </div>
  );
}

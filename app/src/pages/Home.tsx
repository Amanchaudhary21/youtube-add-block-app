import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { pv, unwrap } from '../api';
import type { Playlist, Video } from '../types';
import VideoCard, { Empty, Grid } from '../components/VideoCard';
import { useUI } from '../store';
import Search from './Search';

// Home: one search box, then the library (recently watched, favorites, playlists).
export default function Home() {
  const nav = useNavigate();
  const show = useUI(s => s.show);
  const [params] = useSearchParams();
  const searching = !!params.get('q');
  const [recent, setRecent] = useState<Video[]>([]);
  const [favs, setFavs] = useState<Video[]>([]);
  const [pls, setPls] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([unwrap(pv().history.list()), unwrap(pv().fav.list()), unwrap(pv().pl.list())])
      .then(([history, favorites, playlists]) => { if (active) { setRecent(history); setFavs(favorites); setPls(playlists); } })
      .catch(e => show((e as Error).message, 'err'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [show]);

  const section = (title: string, more: string, to: string, body: React.ReactNode) => (
    <section className="home-section">
      <div className="section-heading"><h2>{title}</h2><button className="text-button" onClick={() => nav(to)}>{more} <span aria-hidden="true">→</span></button></div>
      {loading ? <div className="loading-row"><span /> Loading…</div> : body}
    </section>
  );

  return (
    <div className="home-page simple-home">
      <Search embedded />
      {!searching && <>
        {section('Recently watched', 'History', '/history',
          recent.length ? <Grid>{recent.slice(0, 8).map(v => <VideoCard key={v.hid} v={v} />)}</Grid>
            : <Empty text="Videos you watch will show up here." />)}
        {section('Saved favorites', 'See all', '/favorites',
          favs.length ? <Grid>{favs.slice(0, 8).map(v => <VideoCard key={v.id} v={v} />)}</Grid>
            : <Empty text="Tap ☆ Favorite on a video to save it here." />)}
        {section('Your playlists', 'Manage', '/playlists',
          pls.length ? <div className="chips">{pls.map(p => <button key={p.id} className="chip" onClick={() => nav('/playlists')}>{p.name} <span>· {p.count}</span></button>)}</div>
            : <Empty text="No playlists yet. Make one in Playlists." />)}
      </>}
    </div>
  );
}

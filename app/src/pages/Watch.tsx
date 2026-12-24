import { FormEvent, useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { pv, unwrap } from '../api';
import type { Playlist, Video } from '../types';
import { useUI } from '../store';
import { PlayerMode, playerSrc, savePlayer, savedPlayer } from '../players';

const bare = (id: string): Video => ({
  platform: 'youtube', video_id: id, title: null, channel_name: null, duration: null,
  thumbnail_url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, video_url: `https://www.youtube.com/watch?v=${id}`
});

export default function Watch() {
  const [params] = useSearchParams();
  const loc = useLocation();
  const show = useUI(s => s.show);
  const id = params.get('v') ?? '';
  const stateVideo = (loc.state as { video?: Video } | null)?.video;
  const [video, setVideo] = useState<Video>(stateVideo && stateVideo.video_id === id ? stateVideo : bare(id));
  const valid = /^[A-Za-z0-9_-]{11}$/.test(id);
  const [fav, setFav] = useState(false);
  const [pls, setPls] = useState<Playlist[]>([]);
  const [picker, setPicker] = useState(false);
  const [added, setAdded] = useState<number[]>([]);
  const [newName, setNewName] = useState('');
  const logged = useRef('');
  const [mode, setMode] = useState<PlayerMode>(savedPlayer);
  const choose = (m: PlayerMode) => { setMode(m); savePlayer(m); };

  useEffect(() => {
    if (!valid || logged.current === id) return;
    logged.current = id; // StrictMode guard: record history once per video
    setPicker(false); setAdded([]);
    const start = async () => {
      let v = stateVideo && stateVideo.video_id === id ? stateVideo : bare(id);
      if (!v.title) { // opened from a copied link: look up the title so history and favorites show it
        try {
          const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(v.video_url)}`);
          if (r.ok) { const o = await r.json(); v = { ...v, title: o.title ?? null, channel_name: o.author_name ?? null }; }
        } catch { /* keep the bare video */ }
      }
      setVideo(v);
      await unwrap(pv().play(v)).catch(e => show((e as Error).message, 'err'));
    };
    void start();
    unwrap(pv().fav.has('youtube', id)).then(setFav).catch(() => {});
    unwrap(pv().pl.list()).then(setPls).catch(() => {});
    // eslint-disable-next-line
  }, [id]);

  if (!valid) return <p className="error">Invalid video link.</p>;

  const toggleFav = async () => {
    try {
      const now = await unwrap(pv().fav.toggle(video));
      setFav(now); show(now ? 'Added to Favorites' : 'Removed from Favorites');
    } catch (e) { show((e as Error).message, 'err'); }
  };
  const addTo = async (p: Playlist) => {
    try {
      const ok = await unwrap(pv().pl.add(p.id, video));
      setAdded(a => [...a, p.id]);
      show(ok ? `Saved to "${p.name}"` : `Already in "${p.name}"`);
    } catch (e) { show((e as Error).message, 'err'); }
  };
  const createAndAdd = async (e: FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    try {
      const plId = await unwrap(pv().pl.create({ name }));
      await unwrap(pv().pl.add(plId, video));
      setPls(await unwrap(pv().pl.list()));
      setAdded(a => [...a, plId]); setNewName('');
      show(`Saved to new playlist "${name}"`);
    } catch (x) { show((x as Error).message, 'err'); }
  };

  return (
    <>
      <div className="player">
        <iframe key={mode} title="Video player" src={playerSrc(mode, id)}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
      <div className="player-switch" role="group" aria-label="Player">
        <button className={mode === 'adfree' ? 'on' : ''} aria-pressed={mode === 'adfree'} onClick={() => choose('adfree')}>🛡 Ad-free</button>
        <button className={mode === 'youtube' ? 'on' : ''} aria-pressed={mode === 'youtube'} onClick={() => choose('youtube')}>▶ YouTube player</button>
      </div>
      <p className="player-hint">{mode === 'adfree'
        ? 'No ads. If the video doesn’t load, tap “YouTube player”.'
        : 'YouTube’s own player: always works, but may show ads.'}</p>
      <h1 className="wtitle">{video.title ?? 'Now playing'}</h1>
      {video.channel_name && <p className="sub">{video.channel_name}</p>}

      <div className="watch-actions">
        <button className={`watch-btn${fav ? ' on' : ''}`} onClick={toggleFav} aria-pressed={fav}>
          <span aria-hidden="true">{fav ? '♥' : '♡'}</span>{fav ? 'In Favorites' : 'Add to Favorites'}
        </button>
        <button className={`watch-btn${picker ? ' on' : ''}`} onClick={() => setPicker(p => !p)} aria-expanded={picker}>
          <span aria-hidden="true">＋</span>Save to Playlist
        </button>
      </div>

      {picker && (
        <div className="playlist-picker">
          <p className="picker-title">Choose a playlist</p>
          {pls.length ? pls.map(p => (
            <button key={p.id} className={`picker-item${added.includes(p.id) ? ' done' : ''}`} onClick={() => addTo(p)}>
              <span>{p.name}</span><small>{added.includes(p.id) ? '✓ Saved' : `${p.count} videos`}</small>
            </button>
          )) : <p className="sub">No playlists yet. Make one below.</p>}
          <form className="picker-new" onSubmit={createAndAdd}>
            <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="New playlist name" maxLength={100} aria-label="New playlist name" />
            <button disabled={!newName.trim()}>Create &amp; save</button>
          </form>
        </div>
      )}

      <button className="ghost open-yt" onClick={() => unwrap(pv().openExternal(video.video_url)).catch(e => show((e as Error).message, 'err'))}>Open on YouTube</button>
    </>
  );
}

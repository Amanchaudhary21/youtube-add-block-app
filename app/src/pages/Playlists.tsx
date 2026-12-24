import { FormEvent, useEffect, useState } from 'react';
import { pv, unwrap } from '../api';
import type { Playlist, Video } from '../types';
import VideoCard, { Empty, Grid } from '../components/VideoCard';
import { useUI } from '../store';

export default function Playlists() {
  const show = useUI(s => s.show);
  const [pls, setPls] = useState<Playlist[]>([]);
  const [sel, setSel] = useState<Playlist | null>(null);
  const [items, setItems] = useState<Video[]>([]);
  const [name, setName] = useState('');

  const err = (e: unknown) => show((e as Error).message, 'err');
  const load = () => unwrap(pv().pl.list()).then(setPls).catch(err);
  const loadItems = (p: Playlist) => unwrap(pv().pl.items(p.id)).then(setItems).catch(err);
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    try { await unwrap(pv().pl.create({ name })); setName(''); load(); } catch (x) { err(x); }
  };
  const del = async (p: Playlist) => {
    if (!window.confirm(`Delete playlist "${p.name}"?`)) return;
    try { await unwrap(pv().pl.delete(p.id)); if (sel?.id === p.id) { setSel(null); setItems([]); } load(); } catch (x) { err(x); }
  };
  const open = (p: Playlist) => { setSel(p); loadItems(p); };
  const remove = async (v: Video) => { try { await unwrap(pv().pl.remove(v.item_id!)); if (sel) { loadItems(sel); load(); } } catch (x) { err(x); } };

  // one playlist open: its videos, with a back button
  if (sel) return (
    <>
      <div className="page-head">
        <div className="grow">
          <button className="back-btn" onClick={() => { setSel(null); setItems([]); }} aria-label="Back to playlists">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
          </button>
          <h1>{sel.name}</h1>
          <span className="count-pill">{items.length}</span>
        </div>
      </div>
      {items.length ? <Grid>{items.map(v => <VideoCard key={v.item_id} v={v} actions={<button className="ghost" onClick={() => remove(v)}>Remove</button>} />)}</Grid>
        : <Empty text="This playlist is empty. Open a video and tap ＋ Save to Playlist." />}
    </>
  );

  return (
    <>
      <h1>Playlists</h1>
      <form className="searchbar" onSubmit={create}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="New playlist name" maxLength={100} aria-label="Playlist name" />
        <button disabled={!name.trim()}>Create</button>
      </form>
      {pls.length ? (
        <ul className="list">{pls.map(p => (
          <li key={p.id} className="list-row">
            <button className="list-main" onClick={() => open(p)}>
              <span className="list-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 11h16M4 16h9M17 15l4 2.5-4 2.5z" /></svg></span>
              <span><strong>{p.name}</strong><small>{p.count} {p.count === 1 ? 'video' : 'videos'}</small></span>
              <span className="chev" aria-hidden="true">›</span>
            </button>
            <button className="icon-btn" aria-label={`Delete ${p.name}`} title="Delete playlist" onClick={() => del(p)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
            </button>
          </li>))}
        </ul>) : <Empty text="No playlists yet. Make one above, or save a video from the player." />}
    </>
  );
}

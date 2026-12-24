import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { pv, unwrap } from '../api';
import type { Video } from '../types';
import { parsePlaylistId, parseYouTubeId } from '../validation';
import VideoCard, { Empty, Grid, watchLink } from '../components/VideoCard';
import { useUI } from '../store';
import { readClipboardVideo, rememberHandled } from '../clipboard';

/** The search box with its results. `embedded` puts it on Home: no page heading, results only after a search. */
export default function Search({ embedded = false }: { embedded?: boolean }) {
  const nav = useNavigate();
  const show = useUI(s => s.show);
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') ?? '';
  const [q, setQ] = useState(initial);
  const [res, setRes] = useState<Video[] | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const run = useCallback(async (term: string) => {
    setErr(''); 
    if (!term.trim()) { setErr('Type something to search.'); return; }
    setLoading(true);
    try {
      const found = await unwrap(pv().search(term));
      // a pasted video link: go straight to the player
      if (found.length === 1 && parseYouTubeId(term)) { nav(watchLink(found[0]), { replace: true, state: { video: found[0] } }); return; }
      setRes(found);
    }
    catch (e) { setRes(null); setErr((e as Error).message); }
    finally { setLoading(false); }
  }, [nav]);
  useEffect(() => {
    setQ(initial);
    if (initial) void run(initial);
    else { setRes(null); setErr(''); }
  }, [initial, run]);

  const isList = !!parsePlaylistId(initial);
  const [saving, setSaving] = useState(false);
  const saveAll = async () => {
    const name = window.prompt('Name for the new playlist:', 'YouTube playlist')?.trim();
    if (!name || !res) return;
    setSaving(true);
    try {
      const plId = await unwrap(pv().pl.create({ name }));
      for (const v of res) await unwrap(pv().pl.add(plId, v));
      show(`Saved ${res.length} videos to "${name}"`);
    } catch (e) { show((e as Error).message, 'err'); }
    finally { setSaving(false); }
  };

  const pastePlay = async () => {
    const r = await readClipboardVideo();
    if (r?.id) { rememberHandled(r.text); nav(`/watch?v=${r.id}`); return; }
    if (r?.text.trim()) { setQ(r.text.trim()); setErr('The copied text is not a YouTube video link. Press Search to search for it.'); return; }
    setErr('Nothing to paste. In YouTube tap Share → Copy link, then come back here.');
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) { setErr('Type something to search.'); return; }
    if (term === initial) void run(term);
    else setParams({ q: term });
  };

  return (
    <>
      {!embedded && <h1>Search</h1>}
      <form className="searchbar big" onSubmit={submit}>
        <div className="search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
          <input id="main-search" type="search" enterKeyHint="search" autoFocus={!embedded} value={q} onChange={e => setQ(e.target.value)} placeholder="Search YouTube or paste a link" aria-label="Search" />
        </div>
        <div className="search-buttons">
          <button disabled={loading}>{loading ? 'Searching…' : 'Search'}</button>
          {embedded && <button type="button" className="ghost" onClick={pastePlay}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="4" width="10" height="4" rx="1.5" /><path d="M8 6H6.5A1.5 1.5 0 0 0 5 7.5v12A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-12A1.5 1.5 0 0 0 17.5 6H16M10.5 11.5l4 2.5-4 2.5z" /></svg>
            Paste &amp; play</button>}
        </div>
      </form>
      {err && <p className="error" role="alert">{err}</p>}
      {res && isList && res.length > 0 && (
        <div className="row between"><h2>YouTube playlist · {res.length} videos</h2>
          <button disabled={saving} onClick={saveAll}>{saving ? 'Saving…' : 'Save as playlist'}</button></div>)}
      {res && (res.length ? <Grid>{res.map(v => <VideoCard key={v.video_id} v={v} />)}</Grid> : <Empty text="No results." />)}
    </>
  );
}

import type { Data } from './backup';

// Combine two copies of the library (for example this phone's and the copy saved
// in the cloud) into one. Ids differ between devices, so rows are matched by
// what they mean: a video by platform + video id, a playlist by its name.
export function mergeData(a: Data, b: Data): Data {
  const out: Data = { seq: 0, videos: [], history: [], favorites: [], playlists: [], playlist_items: [], settings: { ...b.settings, ...a.settings }, logs: a.logs };
  const next = () => ++out.seq;
  const vkey = (v: { platform: string; video_id: string }) => `${v.platform}:${v.video_id}`;
  const vids = new Map<string, number>();

  // videos: keep every one, prefer details that are filled in
  for (const src of [a, b]) for (const v of src.videos) {
    const k = vkey(v), have = vids.get(k);
    if (have) {
      const e = out.videos.find(x => x.id === have)!;
      e.title ??= v.title; e.thumbnail_url ??= v.thumbnail_url; e.channel_name ??= v.channel_name; e.duration ??= v.duration;
    } else {
      const id = next(); vids.set(k, id); out.videos.push({ ...v, id });
    }
  }
  const mapVideo = (src: Data, oldId: number) => {
    const v = src.videos.find(x => x.id === oldId);
    return v ? vids.get(vkey(v)) : undefined;
  };

  // history: one entry per video, the most recent watch wins
  const latest = new Map<number, string>();
  for (const src of [a, b]) for (const h of src.history) {
    const id = mapVideo(src, h.video_id); if (!id) continue;
    const t = latest.get(id);
    if (!t || h.watched_at > t) latest.set(id, h.watched_at);
  }
  out.history = [...latest].sort((x, y) => y[1].localeCompare(x[1])).map(([video_id, watched_at]) => ({ id: next(), video_id, watched_at }));

  // favorites: union, keep the earliest time it was saved
  const favs = new Map<number, string>();
  for (const src of [a, b]) for (const f of src.favorites) {
    const id = mapVideo(src, f.video_id); if (!id) continue;
    const t = favs.get(id);
    if (!t || f.created_at < t) favs.set(id, f.created_at);
  }
  out.favorites = [...favs].map(([video_id, created_at]) => ({ video_id, created_at }));

  // playlists: same name (ignoring case) means the same playlist; items are combined
  const pls = new Map<string, number>();
  for (const src of [a, b]) for (const p of src.playlists) {
    const k = p.name.trim().toLowerCase();
    let pid = pls.get(k);
    if (!pid) { pid = next(); pls.set(k, pid); out.playlists.push({ ...p, id: pid }); }
    const items = src.playlist_items.filter(i => i.playlist_id === p.id).sort((x, y) => x.position - y.position);
    for (const i of items) {
      const vid = mapVideo(src, i.video_id);
      if (!vid || out.playlist_items.some(x => x.playlist_id === pid && x.video_id === vid)) continue;
      const position = Math.max(0, ...out.playlist_items.filter(x => x.playlist_id === pid).map(x => x.position)) + 1;
      out.playlist_items.push({ id: next(), playlist_id: pid, video_id: vid, position });
    }
  }
  return out;
}

import { describe, expect, it } from 'vitest';
import type { Data } from '../../src/backup';
import { mergeData } from '../../src/merge';

const vid = (id: number, video_id: string, title: string | null = null) => ({
  id, platform: 'youtube', video_id, title, thumbnail_url: null, channel_name: null, duration: null, video_url: `https://www.youtube.com/watch?v=${video_id}`
});
const base = (): Data => ({ seq: 10, videos: [], history: [], favorites: [], playlists: [], playlist_items: [], settings: {}, logs: [] });

describe('mergeData (sync between devices)', () => {
  it('combines history from two devices, newest first, one entry per video', () => {
    const phone = base(), laptop = base();
    phone.videos = [vid(1, 'aaaaaaaaaaa', 'A'), vid(2, 'bbbbbbbbbbb')];
    phone.history = [{ id: 3, video_id: 2, watched_at: '2026-12-01' }, { id: 4, video_id: 1, watched_at: '2026-11-01' }];
    laptop.videos = [vid(1, 'bbbbbbbbbbb', 'B'), vid(2, 'ccccccccccc')];
    laptop.history = [{ id: 5, video_id: 2, watched_at: '2026-12-05' }, { id: 6, video_id: 1, watched_at: '2026-10-01' }];
    const m = mergeData(phone, laptop);
    const order = m.history.map(h => m.videos.find(v => v.id === h.video_id)!.video_id);
    expect(order).toEqual(['ccccccccccc', 'bbbbbbbbbbb', 'aaaaaaaaaaa']);
    expect(m.videos.find(v => v.video_id === 'bbbbbbbbbbb')!.title).toBe('B'); // missing title filled from the other copy
    expect(new Set(m.history.map(h => h.id)).size).toBe(3);
  });

  it('joins playlists with the same name and favorites without duplicates', () => {
    const a = base(), b = base();
    a.videos = [vid(1, 'aaaaaaaaaaa')]; b.videos = [vid(7, 'aaaaaaaaaaa'), vid(8, 'ddddddddddd')];
    a.favorites = [{ video_id: 1, created_at: '2026-01-02' }]; b.favorites = [{ video_id: 7, created_at: '2026-01-01' }];
    a.playlists = [{ id: 2, name: 'Music', description: null, created_at: 'x' }];
    b.playlists = [{ id: 3, name: 'music', description: null, created_at: 'y' }];
    a.playlist_items = [{ id: 4, playlist_id: 2, video_id: 1, position: 1 }];
    b.playlist_items = [{ id: 5, playlist_id: 3, video_id: 7, position: 1 }, { id: 6, playlist_id: 3, video_id: 8, position: 2 }];
    const m = mergeData(a, b);
    expect(m.favorites).toHaveLength(1);
    expect(m.favorites[0].created_at).toBe('2026-01-01');
    expect(m.playlists).toHaveLength(1);
    expect(m.playlist_items).toHaveLength(2);
  });
});

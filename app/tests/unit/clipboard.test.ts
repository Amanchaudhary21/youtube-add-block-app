import { describe, expect, it } from 'vitest';
import { videoFromText } from '../../src/clipboard';

describe('videoFromText (copied YouTube links)', () => {
  it('finds the video in links copied from the YouTube app or site', () => {
    expect(videoFromText('https://youtu.be/dQw4w9WgXcQ?si=abc123')).toBe('dQw4w9WgXcQ');
    expect(videoFromText('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s')).toBe('dQw4w9WgXcQ');
    expect(videoFromText('https://youtube.com/shorts/abcdefghijk?feature=share')).toBe('abcdefghijk');
    expect(videoFromText('Watch this! https://m.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });
  it('ignores text that is not a YouTube link', () => {
    expect(videoFromText('dQw4w9WgXcQ')).toBeNull(); // a bare 11-letter word must not start a video
    expect(videoFromText('hello world')).toBeNull();
    expect(videoFromText('')).toBeNull();
    expect(videoFromText(null)).toBeNull();
  });
});

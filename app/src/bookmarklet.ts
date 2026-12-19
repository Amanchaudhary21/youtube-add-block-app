// "Send to app" bookmarklet: on a YouTube video page it opens that video in this app.
// The user drags it to the bookmarks bar once; it runs on youtube.com, never on this site.

export const APP_NAME = 'YouTube Ad Block App';

export function appUrl(): string {
  return location.origin + location.pathname; // works on GitHub Pages sub-paths and localhost
}

export function bookmarkletHref(): string {
  const target = JSON.stringify(appUrl() + '#/watch?v=');
  const code = `(()=>{var u=new URL(location.href),id=u.searchParams.get('v');`
    + `if(!id){var m=location.pathname.match(/\\/(?:shorts|live|embed)\\/([\\w-]{11})/);if(m)id=m[1];}`
    + `if(!id&&/youtu\\.be$/.test(location.hostname))id=location.pathname.slice(1,12);`
    + `if(id&&/^[\\w-]{11}$/.test(id))window.open(${target}+id,'_blank');`
    + `else alert('Open a YouTube video first, then click this bookmark.');})()`;
  return 'javascript:' + encodeURIComponent(code);
}

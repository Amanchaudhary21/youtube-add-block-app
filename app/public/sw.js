// Minimal service worker: lets phones install the site as an app, so it shows up
// in YouTube's Share menu. It does not cache anything; every request goes to the network.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => { /* network as usual */ });

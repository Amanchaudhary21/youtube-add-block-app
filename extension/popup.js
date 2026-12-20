const box = document.getElementById('auto');
chrome.storage.sync.get('auto').then(({ auto = true }) => { box.checked = auto; });
box.addEventListener('change', () => chrome.storage.sync.set({ auto: box.checked }));

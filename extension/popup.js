const api = globalThis.browser ?? globalThis.chrome;
const block = document.getElementById('block');
const auto = document.getElementById('auto');

api.storage.sync.get(['block', 'auto']).then(s => {
  block.checked = s.block !== false;
  auto.checked = s.auto !== false;
});

block.addEventListener('change', async () => {
  await api.storage.sync.set({ block: block.checked });
  // network blocking (ad servers) follows the same switch
  await api.declarativeNetRequest.updateEnabledRulesets(block.checked ? { enableRulesetIds: ['ads'] } : { disableRulesetIds: ['ads'] });
});
auto.addEventListener('change', () => api.storage.sync.set({ auto: auto.checked }));

import { getSettings, Baalda } from './baalda.js';

const $ = id => document.getElementById(id);
const status = (msg, cls = '') => { const s = $('status'); s.textContent = msg; s.className = 'status ' + cls; };

function asList(r, key) {
  if (Array.isArray(r)) return r;
  if (r && Array.isArray(r[key])) return r[key];
  if (r && Array.isArray(r.results)) return r.results;
  return [];
}

async function ensureHostPermission(server) {
  const origin = new URL(server).origin + '/*';
  if (origin === 'https://api.baalda.com/*') return true;
  return chrome.permissions.request({ origins: [origin] });
}

async function loadVaults(selected) {
  const server = $('server').value.trim() || 'https://api.baalda.com';
  const token = $('token').value.trim();
  if (!token) { status('Paste your MCP token first.', 'err'); return; }
  if (!(await ensureHostPermission(server))) { status('The clipper needs permission to reach that server.', 'err'); return; }
  status('Connecting…');
  try {
    const vaults = asList(await new Baalda({ server, token }).call('list_vaults', {}), 'vaults');
    const sel = $('vault');
    sel.innerHTML = '';
    vaults.forEach(v => {
      const o = document.createElement('option');
      o.value = v.vaultId || v.id;
      o.textContent = v.name || v.title || o.value;
      sel.appendChild(o);
    });
    if (!vaults.length) sel.innerHTML = '<option value="">No vaults found</option>';
    if (selected) sel.value = selected;
    status(`Connected. ${vaults.length} vault${vaults.length === 1 ? '' : 's'} found.`, 'ok');
  } catch (e) {
    status(e.message, 'err');
  }
}

(async () => {
  const s = await getSettings();
  $('token').value = s.token;
  $('server').value = s.server;
  $('folder').value = s.folder;
  $('tags').value = s.tags;
  if (s.vaultId) {
    $('vault').innerHTML = `<option value="${s.vaultId}"></option>`;
    $('vault').options[0].textContent = s.vaultName || s.vaultId;
    if (s.token) loadVaults(s.vaultId);
  }
})();

$('connect').onclick = () => loadVaults($('vault').value);

$('save').onclick = async () => {
  const sel = $('vault');
  const vaultId = sel.value;
  if (!$('token').value.trim() || !vaultId) { status('Add a token and choose a vault before saving.', 'err'); return; }
  await chrome.storage.local.set({
    token: $('token').value.trim(),
    server: $('server').value.trim() || 'https://api.baalda.com',
    vaultId,
    vaultName: sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : '',
    folder: $('folder').value.trim().replace(/^\/+|\/+$/g, '') || 'HUMAN/Clippings',
    tags: $('tags').value.trim() || 'clippings'
  });
  status('Saved. Click the clipper icon on any page to clip it.', 'ok');
};

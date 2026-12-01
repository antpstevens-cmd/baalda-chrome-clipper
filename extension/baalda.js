// Minimal Baalda MCP client (Streamable HTTP, JSON-RPC 2.0) and clip-note helpers.
export const DEFAULTS = {
  server: 'https://api.baalda.com',
  token: '',
  vaultId: '',
  vaultName: '',
  folder: 'HUMAN/Clippings',
  tags: 'clippings'
};

export async function getSettings() {
  const s = await chrome.storage.local.get(DEFAULTS);
  return { ...DEFAULTS, ...s };
}

let rpcId = 1;

async function parseResponse(res) {
  const type = res.headers.get('content-type') || '';
  const text = await res.text();
  if (type.includes('text/event-stream')) {
    const msgs = text.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).filter(Boolean);
    for (const m of msgs.reverse()) { try { const j = JSON.parse(m); if (j.result || j.error) return j; } catch (e) {} }
    throw new Error('Unexpected stream response from Baalda');
  }
  try { return JSON.parse(text); } catch (e) { throw new Error(`Baalda returned ${res.status}: ${text.slice(0, 200)}`); }
}

export class Baalda {
  constructor({ server, token }) {
    this.url = server.replace(/\/+$/, '') + '/api/mcp';
    this.token = token.trim();
    this.session = null;
  }

  async post(body) {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream',
      'Authorization': `Bearer ${this.token}`
    };
    if (this.session) headers['Mcp-Session-Id'] = this.session;
    const res = await fetch(this.url, { method: 'POST', headers, body: JSON.stringify(body) });
    if (res.status === 401 || res.status === 403) throw new Error('Baalda rejected the token. Check it in the clipper settings.');
    const sid = res.headers.get('mcp-session-id');
    if (sid) this.session = sid;
    if (res.status === 202 || res.status === 204) return null;
    if (!res.ok && !(res.headers.get('content-type') || '').includes('json')) {
      throw new Error(`Baalda returned HTTP ${res.status}`);
    }
    return parseResponse(res);
  }

  async init() {
    if (this.ready) return;
    const r = await this.post({
      jsonrpc: '2.0', id: rpcId++, method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'baalda-clipper', version: '1.0.0' } }
    });
    if (r && r.error) throw new Error(r.error.message || 'Could not connect to Baalda');
    try { await this.post({ jsonrpc: '2.0', method: 'notifications/initialized' }); } catch (e) {}
    this.ready = true;
  }

  async call(name, args) {
    await this.init();
    const r = await this.post({ jsonrpc: '2.0', id: rpcId++, method: 'tools/call', params: { name, arguments: args } });
    if (!r) throw new Error('Empty response from Baalda');
    if (r.error) throw new Error(r.error.message || 'Baalda error');
    const res = r.result || {};
    const text = (res.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n');
    if (res.isError) throw new Error(text || 'Baalda reported an error');
    if (res.structuredContent) return res.structuredContent;
    try { return JSON.parse(text); } catch (e) { return text; }
  }
}

// ---------- Note building ----------

const q = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ') + '"';

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function parseTags(str) {
  return [...new Set(String(str || '').split(/[,\s]+/).map(t => t.replace(/^#/, '').trim()).filter(Boolean))];
}

// Same frontmatter shape as Obsidian Web Clipper notes already in HUMAN/Clippings.
export function buildNote({ title, source, authors, published, description, tags, markdown }) {
  const lines = ['---', `title: ${q(title)}`, `source: ${q(source)}`];
  if (authors && authors.length) { lines.push('author:'); authors.forEach(a => lines.push(`  - ${q('[[' + a + ']]')}`)); }
  else lines.push('author:');
  lines.push(`published:${published ? ' ' + published : ''}`);
  lines.push(`created: ${today()}`);
  lines.push(`description:${description ? ' ' + q(description) : ''}`);
  lines.push('tags:');
  (tags.length ? tags : ['clippings']).forEach(t => lines.push(`  - ${q(t)}`));
  lines.push('---');
  return lines.join('\n') + '\n' + (markdown || '').trim() + '\n';
}

export function safeFileName(title) {
  let n = String(title || 'Untitled')
    .replace(/[\\/:*?"<>|#^\[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (n.length > 120) n = n.slice(0, 120).trim();
  return n.replace(/[. ]+$/, '') || 'Untitled';
}

export async function saveClip(settings, clip) {
  if (!settings.token) throw new Error('Add your Baalda MCP token in the clipper settings first.');
  if (!settings.vaultId) throw new Error('Pick a vault in the clipper settings first.');
  const client = new Baalda(settings);
  const folder = (clip.folder || settings.folder || '').replace(/^\/+|\/+$/g, '');
  const base = safeFileName(clip.title);
  const content = buildNote(clip);
  let lastErr;
  for (let i = 0; i < 8; i++) {
    const name = i === 0 ? base : `${base} ${i}`;
    const relPath = (folder ? folder + '/' : '') + name + '.md';
    try {
      const r = await client.call('create_note', { vaultId: settings.vaultId, relPath, title: clip.title, content });
      return { relPath, result: r };
    } catch (e) {
      lastErr = e;
      if (!/exist|conflict|taken|duplicate|already/i.test(e.message)) throw e;
    }
  }
  throw lastErr;
}

// ---------- Page extraction ----------

export async function extractFromTab(tabId) {
  const [res] = await chrome.scripting.executeScript({
    target: { tabId },
    files: ['lib/Readability.js', 'lib/turndown.js', 'lib/turndown-plugin-gfm.js', 'extract.js']
  });
  if (!res || !res.result) throw new Error('Could not read this page.');
  return res.result;
}

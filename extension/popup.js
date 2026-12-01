import { getSettings, extractFromTab, saveClip, parseTags } from './baalda.js';

const $ = id => document.getElementById(id);
const status = (msg, cls = '') => { const s = $('status'); s.textContent = msg; s.className = 'status ' + cls; };
let clip = null;

$('openOptions').onclick = () => chrome.runtime.openOptionsPage();

(async () => {
  const settings = await getSettings();
  if (!settings.token || !settings.vaultId) { $('setup').hidden = false; return; }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  status('Reading page…');
  try {
    clip = await extractFromTab(tab.id);
  } catch (e) {
    status("Chrome doesn't let extensions read this page (for example chrome:// pages or the Web Store).", 'err');
    return;
  }
  status('');
  $('form').hidden = false;
  $('title').value = clip.title;
  $('folder').value = settings.folder;
  $('tags').value = parseTags(settings.tags).join(', ');
  $('body').value = clip.markdown;
  $('count').textContent = `(${clip.markdown.split(/\s+/).filter(Boolean).length} words)`;
  if (clip.isSelection) { $('mode').textContent = 'Selection'; $('mode').hidden = false; }
  $('title').focus();

  $('save').onclick = async () => {
    $('save').disabled = true;
    status('Saving…');
    try {
      const { relPath } = await saveClip(settings, {
        ...clip,
        title: $('title').value.trim() || clip.title,
        folder: $('folder').value.trim(),
        tags: parseTags($('tags').value),
        markdown: $('body').value
      });
      status(`Saved to ${relPath}`, 'ok');
      setTimeout(() => window.close(), 1400);
    } catch (e) {
      status(e.message, 'err');
      $('save').disabled = false;
    }
  };
})();

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !$('save').disabled && !$('form').hidden) $('save').click();
});

import { getSettings, extractFromTab, saveClip, parseTags } from './baalda.js';

chrome.runtime.onInstalled.addListener(details => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: 'clip-selection', title: 'Clip selection to Baalda', contexts: ['selection'] });
    chrome.contextMenus.create({ id: 'clip-page', title: 'Clip page to Baalda', contexts: ['page'] });
  });
  if (details.reason === 'install') chrome.runtime.openOptionsPage();
});

function notify(title, message) {
  chrome.notifications.create({ type: 'basic', iconUrl: 'icons/icon128.png', title, message });
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || !tab.id) return;
  try {
    const settings = await getSettings();
    const clip = await extractFromTab(tab.id);
    const { relPath } = await saveClip(settings, { ...clip, tags: parseTags(settings.tags) });
    chrome.action.setBadgeBackgroundColor({ color: '#1f9d55', tabId: tab.id });
    chrome.action.setBadgeText({ text: '✓', tabId: tab.id });
    setTimeout(() => chrome.action.setBadgeText({ text: '', tabId: tab.id }), 3000);
    notify('Clipped to Baalda', relPath);
  } catch (e) {
    notify('Baalda clip failed', e.message);
  }
});

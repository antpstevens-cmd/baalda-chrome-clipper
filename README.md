<p align="center">
  <img src="extension/icons/icon128.png" width="96" alt="Clipper for Baalda icon">
</p>

<h1 align="center">Clipper for Baalda</h1>

<p align="center">
  <strong>A Chrome web clipper for <a href="https://baalda.com">Baalda</a>.</strong><br>
  Save any web page or highlight to your Baalda vault as clean, tagged Markdown in one click.
</p>

<p align="center">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green">
  <img alt="No tracking" src="https://img.shields.io/badge/tracking-none-brightgreen">
  <img alt="Unofficial" src="https://img.shields.io/badge/Baalda-unofficial-lightgrey">
</p>

<p align="center">
  <img src="store/images/promo-marquee-1400x560.png" alt="Clip the web into Baalda" width="820">
</p>

If you've moved from Obsidian to Baalda and miss the Obsidian Web Clipper, this extension fills that gap. It turns articles, posts and research into Markdown notes in your vault, with title, source, author, dates and tags in the frontmatter. It uses the same frontmatter layout as the Obsidian Web Clipper, so your existing clippings and new ones look the same.

> **Unofficial.** This is an independent community project. It is not made or endorsed by Baalda.

---

## Features

- **One-click clipping.** Click the toolbar icon or press <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd>. You get a preview where you can edit the title, folder, tags and content before you save.
- **Clip just the highlight.** Select text first and only that part is saved.
- **Instant right-click saves.** Use *Clip page to Baalda* or *Clip selection to Baalda* to save with no preview.
- **Reader-quality Markdown.** It uses Mozilla Readability and Turndown. Headings, lists, tables, links, images and code blocks are kept, and menus and ads are left out.
- **Rich frontmatter.** The title, source URL, author (as `[[wikilinks]]`), published date, created date, description and tags are taken from meta tags and JSON-LD.
- **Never overwrites.** If a note with the same name exists, the clip is saved as `Title 1`, `Title 2` and so on.
- **Works with your setup.** It works with Baalda's hosted service or a self-hosted server, saves to any vault and folder, and lets you set default tags.

## Screenshots

| Clip with preview | Clean Markdown in your vault |
| --- | --- |
| ![Clip preview on an article](store/images/screenshot-1-clip.png) | ![The Markdown note it creates](store/images/screenshot-2-saved.png) |

<details>
<summary>Settings page</summary>

![Connecting a Baalda vault](store/images/screenshot-3-settings.png)
</details>

### What a clip looks like

```markdown
---
title: "Why AI governance is the new competitive edge"
source: "https://example.com/ai-governance-edge"
author:
  - "[[Alex Morgan]]"
published: 2026-11-28
created: 2026-12-01
description: "Boards are moving from AI experimentation to AI accountability."
tags:
  - "clippings"
---
Every board I speak with has moved past the question of *whether* to adopt AI…
```

## Install

### From the Chrome Web Store
Coming soon. The listing is under review, and the link will appear here once it's live.

### Unpacked (available now)
1. Download this repo (**Code → Download ZIP**) and unzip it, or `git clone` it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the **`extension/`** folder.
4. Pin *Clipper for Baalda* from the puzzle-piece menu.

It also works in other Chromium browsers, such as Edge, Brave and Arc.

## Set up (one time)

1. In the **Baalda desktop app**, go to **Vault Settings → MCP → Create token** and copy the token. It starts with `mcp_`.
2. The clipper's settings page opens when you install it. You can also right-click the icon and choose **Options**.
3. Paste the token. Leave the server as `https://api.baalda.com`, or enter your self-hosted URL.
4. Click **Connect and load vaults**, pick your vault, and set a default folder and tags.
   - The default folder is `HUMAN/Clippings`, and the folder must already exist in your vault.
   - The default tag is `clippings`.
5. Click **Save settings**. You're ready to clip.

## Privacy

- Your token is stored only in your browser (`chrome.storage.local`).
- Clips go **only** to the Baalda server you configure, over HTTPS. Nothing is sent to the developer or any third party.
- There are no analytics, tracking or remote code.
- The extension reads a page **only when you ask it to clip that page**.

Read the full [privacy policy](https://antpstevens-cmd.github.io/baalda-chrome-clipper/privacy-policy.html). You can revoke access at any time by deleting the token in Baalda.

## How it works

The extension talks to Baalda's MCP endpoint (`<server>/api/mcp`, Streamable HTTP, JSON-RPC 2.0) using your bearer token, and calls the `create_note` tool. Baalda checks your vault and folder permissions exactly as it does for any other MCP client.

```
extension/
├── manifest.json     MV3 manifest
├── background.js     right-click menu and quick saves
├── popup.html/js     clip preview UI
├── options.html/js   settings (token, server, vault, defaults)
├── baalda.js         MCP client, note and frontmatter builder
├── extract.js        page → Markdown (runs in the tab when you clip)
└── lib/              Readability (Apache-2.0), Turndown and GFM plugin (MIT)
```

## Development

```sh
git clone https://github.com/antpstevens-cmd/baalda-chrome-clipper
# load extension/ unpacked, edit, then hit ↻ on chrome://extensions
./build.sh   # → dist/clipper-for-baalda-<version>.zip for the Chrome Web Store
```

Store listing assets (screenshots, promo tiles, privacy policy) live in [`store/`](store/).

## Contributing

Issues and pull requests are welcome, whether they're bug reports for sites that don't clip cleanly, extraction improvements, or new options such as templates or per-site folders.

## License

[MIT](LICENSE) for this project's code. Bundled libraries keep their own licenses (see [`extension/lib/LICENSES.txt`](extension/lib/LICENSES.txt)).

---

<sub>Keywords: Baalda web clipper, Baalda Chrome extension, Baalda browser extension, save web page to Baalda, Markdown web clipper, Obsidian Web Clipper alternative, second brain, PKM, read-later.</sub>

# baalda-chrome-clipper: Clipper for Baalda (Unofficial)

A Chrome extension that saves web pages and highlights to a [Baalda](https://baalda.com) vault as clean Markdown, with Obsidian-Web-Clipper-style frontmatter (title, source, author, published, created, description, tags).

Independent and unofficial: not made or endorsed by Baalda.

## Features
- Toolbar popup (Alt+Shift+C): preview, edit title/folder/tags, save.
- Highlight text to clip only the selection.
- Right-click "Clip page/selection to Baalda" for instant saves.
- Never overwrites: duplicate names become "Title 1", "Title 2".
- Talks only to your Baalda server's MCP endpoint (`/api/mcp`) using your own `mcp_…` token, stored in `chrome.storage.local`.

## Develop / install unpacked
1. `chrome://extensions` → Developer mode → **Load unpacked** → select the `extension/` folder.
2. In Baalda: Vault Settings → MCP → Create token. Paste it into the extension's settings, connect, pick a vault, save.

## Package for the Chrome Web Store
```sh
./build.sh   # writes dist/clipper-for-baalda-<version>.zip
```
Store listing images and the privacy policy live in `store/`.

## Structure
- `extension/manifest.json` – MV3 manifest
- `extension/baalda.js` – MCP client and note builder
- `extension/extract.js` – page → Markdown (Readability + Turndown)
- `extension/popup.*`, `options.*`, `background.js` – UI and context menu
- `extension/lib/` – bundled Readability (Apache-2.0), Turndown and turndown-plugin-gfm (MIT)

## License
MIT for this extension's own code. Bundled libraries keep their own licenses (see `extension/lib/LICENSES.txt`).

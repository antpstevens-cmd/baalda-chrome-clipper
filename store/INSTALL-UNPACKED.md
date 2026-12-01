# Baalda Clipper (private Chrome extension)

Clips the current page, or just the text you've highlighted, into your Baalda vault as Markdown. It uses the same frontmatter as your Obsidian Web Clipper notes (title, source, author, published, created, description, tags).

## Install (one time)
1. Unzip `baalda-clipper.zip` into a folder you'll keep, e.g. `Documents\baalda-clipper`.
2. In Chrome, open `chrome://extensions`, turn on **Developer mode** (top right), click **Load unpacked**, and pick that folder.
3. Pin the extension from the puzzle-piece menu.

## Connect to Baalda (one time)
1. In the Baalda desktop app: Vault Settings → MCP → Create token. Copy the `mcp_…` token.
2. The clipper's settings page opens on install (or right-click the icon → Options). Paste the token, click **Connect and load vaults**, pick **AntDot**, and click **Save settings**.
   Default folder is `HUMAN/Clippings`, default tag is `clippings`.

## Use it
- Click the icon (or press Alt+Shift+C). Check the title, tags and content, then click **Save to Baalda** (or Ctrl+Enter).
- Highlight text first to clip only the selection.
- Right-click a page or selection → **Clip page/selection to Baalda** saves straight away without the preview.
- If a note with that name already exists, it saves as "Title 1", "Title 2" and so on, the same way Obsidian does.

Notes: the token is kept only in this Chrome profile. Chrome won't let extensions read chrome:// pages or the Web Store. To update, replace the folder's files and click the reload icon on chrome://extensions.

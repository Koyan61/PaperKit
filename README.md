# PaperKit

A local PDF viewer and editor that runs in the browser. No install, no build step, no server: open `index.html`.
Files never leave the computer (the one exception is OCR, which downloads its engine; see below).

Made by BAKKAL.

## Start

- Double-click `index.html` (Chrome, Edge or Firefox), then open or drop a PDF.
- If a feature does not work that way, run `start.bat` instead. It serves the folder on `http://localhost:8791` (needs Python).

## Features

| Area | What it does |
|---|---|
| View | Continuous scroll, zoom, fit width, page thumbnails, find text, select and copy text, print |
| Annotate | Highlight (drag, or select text then click Highlight), freehand draw, box, ellipse, line, arrow, sticky note, text, whiteout, blackout |
| Edit content | Click a line of text or an image in the PDF to change, move, resize, replace or delete it |
| Images | Add an image, draw or load a signature |
| Forms | Fill text fields, checkboxes, radio buttons and dropdowns |
| Pages | Reorder (drag thumbnails), rotate, delete, insert a blank page, insert other PDFs (merge), extract pages (split), export pages as PNG |
| OCR | Recognise text on scanned pages; the text becomes searchable, is saved as a hidden text layer, and can be edited |
| Other | Undo/redo, Turkish and other non-English characters in added text and form fields |

## Layout

The window follows the classic desktop PDF editor layout, with PaperKit's own name and icons:
Home / Tools / document tabs, an icon toolbar (file, find, page, select and hand, zoom, quick comment tools),
a tool bar for the open tool (Edit PDF, Comment, Organize Pages, Fill & Sign, Enhance Scans), page thumbnails on the left
and the tools pane on the right. Both side panes can be closed.

## Using it

- Press `?` for the full shortcut list. Tools have single keys (V select, H hand, E edit, T text, U highlight, N note, D draw,
  R box, O ellipse, L line, A arrow, W whiteout, B blackout, I image, S sign).
- Edit (E): click PDF text or an image to select it, click selected text again (or Enter / double-click) to change it,
  drag to move it, Delete to remove it. Shift+click or drag a box selects several; Ctrl+A selects everything on the page.
- In Select (V) the same works for the objects you added. A text box closes on a click outside it, Esc (cancel) or Ctrl+Enter.
- Arrow keys nudge the selected object, Ctrl+C / X / V / D copy, cut, paste and duplicate it, `]` and `[` change its stacking.
  Ctrl+V also pastes an image from the clipboard. With an image selected, Add Image replaces it.
- Ctrl+wheel zooms at the pointer; the middle mouse button or the Hand tool pans. Shift while drawing gives squares,
  circles and 45 degree lines.
- Zoom and the drawing style (colour, width, size, font) are remembered between visits.

## Limits

- **Edit content covers, it does not remove.** The original text or image is hidden under a box in the background colour and an
  editable copy is drawn on top. The original stays inside the file, so **Whiteout, Blackout and Edit content are not secure
  redaction.** Undo brings the original back. Deleting an image that lies behind text also hides that text.
- Edited text is redrawn in DejaVu Sans, Serif or Mono, not in the PDF's own font. Rotated text cannot be edited or found by search.
- An edited image is a picture of that area of the page, so anything drawn over it comes along.
- Saving always writes a new file (`name-edited.pdf`). If the pages were reordered, deleted or merged, filled form fields are
  flattened and bookmarks are dropped; with the page order untouched they are kept.
- Password-protected PDFs can be viewed but not saved.
- Sticky notes are saved as real PDF comments. Other viewers show them; PaperKit itself does not draw them after reopening.
- OCR needs internet: the engine and language data load from the jsDelivr CDN. The page image is recognised inside the browser
  and is not uploaded.
- Not tested yet: opening straight from `file://`, the print dialog, the save dialog, and large or unusual real-world PDFs.
  Tested through a local server with generated PDFs.

## Files

| File | Purpose |
|---|---|
| `index.html`, `app.css`, `app.js` | The app |
| `lib/` | Third-party libraries, unmodified |
| `lib/fonts.js` | The three DejaVu fonts as base64, so they load from `file://` |
| `start.bat` | Optional local server |

## Credits and licences

| Component | Version | Licence | Use |
|---|---|---|---|
| [PDF.js](https://github.com/mozilla/pdf.js) (Mozilla) | 3.11.174 | Apache-2.0 | Draws pages, reads text and form fields |
| [pdf-lib](https://github.com/Hopding/pdf-lib) (Andrew Dillon) | 1.17.1 | MIT | Writes the saved PDF |
| [@pdf-lib/fontkit](https://github.com/Hopding/fontkit) | 1.1.1 | MIT | Embeds the fonts |
| [Tesseract.js](https://github.com/naptha/tesseract.js) | 5.1.1 | Apache-2.0 | OCR |
| [DejaVu fonts](https://dejavu-fonts.github.io/) | 2.37 | Bitstream Vera / DejaVu licence (free) | Font for added text |
| Icons | - | Drawn for this app | Toolbar |

PDF.js 3.11.174 is used because it is the last version that loads without ES modules, which `file://` pages cannot use.
It runs with `isEvalSupported: false`, which closes the known font-script hole in that version (CVE-2024-4367).

## Desktop program (Windows)

`dist/PaperKit-Setup-0.3.0.exe` installs PaperKit as a normal Windows program (per user, no admin rights, Start menu and
desktop shortcut, uninstall from Windows settings). It adds PaperKit to the "Open with" list for PDF files.

- Build it again with `npm install` and then `npm run dist`. `npm start` runs it from source. `npm run icon` redraws the icon.
- The desktop program works fully offline: OCR for English and Turkish is bundled in `lib/ocr/`.
- It prints pages as pictures (2.5x scale), because the desktop shell has no built-in PDF viewer to print from.
- The setup file is not code-signed. Windows SmartScreen shows a warning on first run: "More info", then "Run anyway".
- `desktop/main.js` is the shell (one window, the same web app served through `app://`), `desktop/preload.js` the bridge
  for files opened from Windows, `tools/smoke.js` a build check (`PAPERKIT_SMOKE`, see `desktop/main.js`).

| Component | Version | Licence | Use |
|---|---|---|---|
| [Electron](https://www.electronjs.org/) | 39.8.10 | MIT | Desktop shell (39 is the newest that installs with Node 20.10) |
| [electron-builder](https://www.electron.build/) | 26.18.0 | MIT | Builds the installer |
| [tesseract.js-core](https://github.com/naptha/tesseract.js-core) | 5.1.1 | Apache-2.0 | Bundled OCR engine |
| [tessdata](https://github.com/tesseract-ocr/tessdata_best) (eng, tur, via @tesseract.js-data 1.0.0) | 4.0.0 best-int | Apache-2.0 | Bundled OCR language data |
| App icon | - | Drawn for this app (`tools/make-icon.js`, master `build/icon-master.png`) | Program icon |

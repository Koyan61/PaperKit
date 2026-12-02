# PaperKit user guide

Everything PaperKit can do, and how. Back to the [README](../README.md).

## Layout

The window follows the classic desktop PDF editor layout, with PaperKit's own name and icons:
Home / Tools / document tabs, an icon toolbar (file, find, page, select and hand, zoom, quick comment tools),
a tool bar for the open tool (Edit PDF, Comment, Organize Pages, Fill & Sign, Enhance Scans), page thumbnails on the left
and the tools pane on the right. Both side panes can be closed.

## Using it

- The toolbar is grouped and labelled: File, Edit (undo/redo), Page, Pointer (Select, Hand), Zoom, and Find on the right.
  Dark mode, Settings and the shortcut list are at the top right. Press F1 for all shortcuts.
- **Edit (E):** click PDF text to type in it; the caret goes where you clicked, and double-click selects a word.
  Esc finishes typing and leaves the text selected, so Delete then removes it. Drag text or images to move them.
  Shift+click or drag a box selects several; Ctrl+A selects everything on the page.
- **Right-click** an object, the page or a page thumbnail for its menu (edit, cut, copy, paste, duplicate, delete, order,
  add text or a note here, zoom, rotate, insert, extract).
- **Comments:** Sticky Note (N) places a note and opens its pop-up. Click a note to read or change it, drag it to move it.
  The Comments button on the Comment tool bar opens a list of every comment by page; click one to jump to it.
  Sticky notes already in a PDF are loaded as notes and can be changed or deleted.
- **Pages:** select thumbnails (Ctrl/Shift for several) and press Delete, or drag them to reorder.
- **Settings (Ctrl+K):** light, dark or same as Windows; zoom when a file opens; your name on comments; highlight colour; OCR language.
- Standard keys: Ctrl+0 fit page, Ctrl+1 100%, Ctrl+2 fit width, F3 / Shift+F3 next and previous result, Ctrl+W close,
  Ctrl+Shift+N go to page, Ctrl+Shift+Plus / Minus rotate, F4 / Shift+F4 side panes, arrow keys nudge the selection.
- **Language:** Turkish (default) or English, in Settings. The code's texts are English; `i18n.js` holds the Turkish ones.
- **Several PDFs:** every opened file gets its own tab with its own undo history, selection, search and scroll position.
  Ctrl+Tab switches, Ctrl+W closes the current one.
- **Protected PDFs:** a PDF with a password or edit protection can be viewed and edited, but its pages cannot be copied as
  they are. On saving, PaperKit asks and then writes each page as a picture with your changes and invisible, searchable text.
- **Side panes:** drag the edge of the thumbnails or the tools pane to resize it (double-click = default width). Thumbnails
  grow up to 300 px; the tools pane shows icons only when narrow and tiles when wide. Widths are remembered.
- **Number boxes:** drag sideways on a box or its label to change the value (Shift = 10x), use the small arrows that appear
  on hover, the wheel, or type. Style changes apply at once, also to selected PDF text.
- **Esc:** in a search box it first clears the text, then leaves the box; in other boxes it first puts the old value back.
- **Middle mouse button:** hold and drag to pan; a plain click starts auto-scroll (move away from the marker, click to stop).
- **Text recognition (Enhance Scans):** for scanned pages and photos of text. A panel shows the progress and then what was
  found, in which language, with green boxes over every recognised line.
- **Resize:** a selected item has handles on its corners and sides. Text and pictures keep their shape; hold Shift to keep
  the shape of anything else. A line has a handle on each end. Ctrl+] and Ctrl+[ make text bigger and smaller, also while typing.
  In Edit, select PDF text without opening it by Shift+click (or press Esc after typing) to get its handles.
- **Drawings:** in Edit, the PDF's own lines, boxes and shapes can be selected (click, or drag a box around them),
  moved and deleted like text and images.
- **Fonts:** besides the three built-in fonts, the Font box lists the fonts installed on this computer (desktop program,
  Chrome and Edge), with a Style box for bold, italic and other faces. When you edit PDF text, PaperKit uses the PDF's own
  font if this computer has it (Helvetica, Times and Courier map to Arial, Times New Roman and Courier New).
- **Colours:** every colour box opens PaperKit's own picker: colour field, hue bar, colour code, palette and recently used
  colours. The selected object changes colour while you choose; Cancel puts the old colour back. "Pick a colour" turns the
  pointer into a pipette: the colour under it shows at once, a click takes it. In the desktop program it reads any pixel
  of the window; in a browser it uses the system pipette, or the pages only.
- The pen, highlighter and sticky note tools show their own cursor.
- Search boxes have a clear button. Text is typed straight on the page, so light text on a dark area stays readable.
- Zoom, drawing style and settings are remembered between visits.

## Limits

- **Edit content covers, it does not remove.** The original text or image is hidden under a box in the background colour and an
  editable copy is drawn on top. The original stays inside the file, so **Whiteout, Blackout and Edit content are not secure
  redaction.** Undo brings the original back. Deleting an image that lies behind text also hides that text.
- Edited text is redrawn in the PDF's own font only if that font is installed on this computer; otherwise in DejaVu Sans,
  Serif or Mono. A line with mixed fonts (one bold word) becomes one font. Rotated text cannot be edited or found by search.
- Fonts from the computer are written into the saved PDF. Check a font's licence before you share files that embed it.
- Deleting a drawing paints its outline in the background colour; like text and images, it stays inside the file.
- An edited image is a picture of that area of the page, so anything drawn over it comes along.
- Saving always writes a new file (`name-edited.pdf`). If the pages were reordered, deleted or merged, filled form fields are
  flattened and bookmarks are dropped; with the page order untouched they are kept.
- Password-protected PDFs can be viewed but not saved.
- Sticky notes are saved as real PDF comments and load again as notes. Replies and review status that another program
  attached to a note are not kept. A note made by another program keeps its old icon on the page until the file is saved and reopened.
- OCR in the browser version needs internet once: the engine and language data load from the jsDelivr CDN. The page image
  is recognised on your computer and is not uploaded. The Windows program has OCR for English and Turkish built in.
- Not tested yet: opening straight from `file://`, the print dialog, the save dialog, and large or unusual real-world PDFs.
  Tested through a local server with generated PDFs.

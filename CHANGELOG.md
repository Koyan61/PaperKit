# Changelog

Every PaperKit release, newest first. Versions follow [Semantic Versioning](https://semver.org/):
**MAJOR.MINOR.PATCH**, for example `1.4.2`.

| Part | Goes up when | Example |
|---|---|---|
| MAJOR | Something you rely on changes or goes away (a saved-file format, a removed tool, a new system requirement) | 1.4.2 → 2.0.0 |
| MINOR | A new feature arrives and everything old still works | 1.4.2 → 1.5.0 |
| PATCH | Only fixes | 1.4.2 → 1.4.3 |

Each release has a git tag (`v1.0.0`) and a download on the [Releases page](https://github.com/Koyan61/PaperKit/releases).
The running program shows its version on the start screen and at the bottom of the Shortcuts window (F1).

## [Unreleased]

## [1.0.2] - 2026-12-02
- License changed to the PolyForm Shield License 1.0.0: free for everyone, companies included, to use, change, contribute
  and share, with credit to BAKKAL. Selling PaperKit or releasing it as your own PDF program is not allowed.

## [1.0.1] - 2026-12-02
- Licence changed from MIT to the PolyForm Noncommercial License 1.0.0: free to use, change and share, but not for
  commercial use and not for sale. The in-app label and README say so.

## [1.0.0] - 2026-12-02

First public release (under the MIT licence; replaced in 1.0.1).

- Version number shown in the app (start screen and Shortcuts window); one `VERSION` file feeds the build.
- README, licence, contributing rules and this changelog.

## [0.7.0] - 2026-12-02
- The Windows program is now a single 9 MB `PaperKit.exe` (WebView2) instead of a 106 MB Electron installer. No feature removed.

## [0.6.9] - 2026-12-02
- Number-box arrows are always visible and repeat while held; they hide only while you drag the value.

## [0.6.8] - 2026-12-02
- No outline is left behind when a PDF shape is moved or deleted; more shapes can be selected.

## [0.6.7] - 2026-12-02
- The highlighted page thumbnail follows the page in view.

## [0.6.6] - 2026-12-02
- Comment list with pinned page headings, indented rows and coloured icons.

## [0.6.5] - 2026-12-02
- Clearer selected and current page thumbnails; page numbers under thumbnails are back.

## [0.6.4] - 2026-12-02
- Turkish label "Ayarlar" and a hex-nut Settings icon.

## [0.6.3] - 2026-12-02
- The comment list is a drop-down under a Comments button; the right pane always shows the tools.

## [0.6.2] - 2026-12-02
- Limits for text size (4–300 pt), line width (0.5–24 pt) and the page number box.

## [0.6.1] - 2026-12-02
- A second click on the active tool returns to Select; on the open tool group it closes its bar.

## [0.6.0] - 2026-12-02
- Tabs for several PDFs, each with its own undo history.
- Turkish (default) and English interface.
- Resizable side panes; protected PDFs can be edited and saved.
- Middle-click auto-scroll and drag-to-pan; step-by-step Esc; clearer OCR panel.

## [0.5.4] - 2026-12-02
- Right-click Cut, Copy and Paste work inside an open text box.

## [0.5.3] - 2026-12-02
- Colours apply live; in-app colour pipette with its own cursor; tool cursors; ribbon without captions.

## [0.5.2] - 2026-12-02
- Resize frame with corner and side handles; text size shortcuts.

## [0.5.1] - 2026-12-02
- Tool bar as a grouped ribbon; the comment list follows the selection.

## [0.5.0] - 2026-12-02
- PDF drawings can be selected and deleted; the computer's fonts; PaperKit's own colour picker; click fix.

## [0.4.0] - 2026-12-01
- Caret text editing, right-click menus, comments pane, dark mode, settings.

## [0.3.0] - 2026-12-01
- Windows desktop program with offline OCR.
- Edit PDF: select, multi-select and delete PDF text and images.

## [0.2.0] - 2026-12-01
- Classic PDF editor layout, keyboard shortcuts, smoother rendering, text editing fixes.

## [0.1.0] - 2026-12-01
- First version: local PDF viewer and editor.

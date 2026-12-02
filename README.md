<p align="center">
  <img src="build/icon.png" width="96" alt="PaperKit icon">
</p>

<h1 align="center">PaperKit</h1>

<p align="center">
  <b>The free PDF editor. View, edit, comment, sign and organize PDFs: no subscription, no account, no upload.</b>
</p>

<p align="center">
  <a href="https://github.com/Koyan61/PaperKit/releases/latest/download/PaperKit.exe"><b>⬇ Download PaperKit for Windows</b></a>
  &nbsp;·&nbsp; <a href="https://github.com/Koyan61/PaperKit/releases">All versions</a>
  &nbsp;·&nbsp; <a href="docs/GUIDE.md">User guide</a>
</p>

<p align="center">
  <a href="https://github.com/Koyan61/PaperKit/releases/latest"><img alt="Latest version" src="https://img.shields.io/github/v/release/Koyan61/PaperKit?label=version"></a>
  <img alt="Windows 10 and 11" src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078d4">
  <img alt="Size 9 MB" src="https://img.shields.io/badge/size-9%20MB-success">
  <a href="LICENSE"><img alt="Free for non-commercial use" src="https://img.shields.io/badge/license-non--commercial-blue"></a>
</p>

![PaperKit with a report open, the Comment tools above and the tools pane on the right](docs/screenshot-dark.png)

## Do more with your PDFs. For free.

PaperKit gives you the tools you expect from a professional PDF editor, in one 9 MB file. No installer, no sign-in,
no trial that runs out, no watermark on your saved files. Your documents never leave your computer.

| | |
|---|---|
| ✏️ **Edit PDF** | Change the text and images already in a PDF. Click a line and type: the caret lands where you click, in the PDF's own font when your computer has it. Move, resize, replace or delete text, images and drawings. |
| 💬 **Comment** | Sticky notes, highlights, text boxes, pen, lines, arrows, boxes and ellipses. Every comment in one list, by page. Notes are saved as real PDF comments that other PDF programs can read. |
| 📄 **Organise pages** | Drag thumbnails to reorder. Rotate, delete, insert blank pages, extract pages, merge other PDFs, export pages as images. |
| 🖊️ **Fill & sign** | Fill in PDF forms. Draw your signature or load a picture of it and place it anywhere. |
| 🔍 **Enhance scans (OCR)** | Turn scanned pages and photos into searchable, selectable, editable text. English and Turkish built in, works offline. |
| 🗂️ **Work on many files** | Every PDF opens in its own tab with its own undo history. |
| 🎨 **Made to be comfortable** | Light and dark mode, Turkish and English, resizable panes, your installed fonts, a color picker with a pipette, and the keyboard shortcuts you already know (Ctrl+S, Ctrl+Z, Ctrl+F, F3 …). |

![Edit PDF: a sentence of the PDF opened for typing, with "24 percent" just changed and selected](docs/screenshot-edit.png)

## Why PaperKit?

- **Free, for good.** No price, no subscription, no ads. Free for personal use, schools, charities and public institutions.
- **Private.** Nothing is uploaded. No account, no tracking, no ads.
- **Light.** One 9 MB program. It uses the browser engine already built into Windows (WebView2), so it doesn't ship one of its own.
- **Portable.** No installation and no admin rights. Run it from your desktop or a USB stick.
- **Open source code.** All the code is here. Read it, change it, share it (not for commercial use; see [License](#license)).

## Get started

1. **[Download PaperKit.exe](https://github.com/Koyan61/PaperKit/releases/latest/download/PaperKit.exe).**
2. Double-click it. The first start takes a few seconds while it unpacks itself.
   Windows may say "Windows protected your PC" because the program isn't code-signed: click **More info**, then **Run anyway**.
3. Open a PDF with **Open** (Ctrl+O), drag one onto the window, or right-click a PDF in Explorer → **Open with** → PaperKit.
4. Pick a tool on the right: **Edit PDF**, **Comment**, **Organize Pages**, **Fill & Sign**, **Enhance Scans** or **Combine Files**.
5. **Save** (Ctrl+S) writes a new file (`name-edited.pdf`), so the original is never overwritten.

Press **F1** in the program for every keyboard shortcut. The language (Turkish or English) is in **Settings** (Ctrl+K).
For everything else, read the **[user guide](docs/GUIDE.md)**.

**Other systems:** PaperKit is also a plain web app. Download the source (Code → Download ZIP), then open `index.html`
in Chrome, Edge or Firefox, or run `start.bat` (needs Python) and go to `http://localhost:8791`.

## System requirements

| | |
|---|---|
| System | Windows 10 or 11, 64-bit (ARM64 through emulation) |
| Needs | Microsoft Edge WebView2 Runtime: already part of Windows 11 and updated Windows 10. If it's missing, PaperKit tells you and links to Microsoft's free download. |
| Disk | 9 MB for the program, about 35 MB after the first start (in `%LOCALAPPDATA%\PaperKit`) |

To remove PaperKit, delete `PaperKit.exe` and the folder `%LOCALAPPDATA%\PaperKit`.

## Good to know

- **Whiteout, blackout and Edit PDF hide content; they don't remove it.** The original stays inside the file. Don't use
  them to black out secrets before sharing a file.
- Fonts from your computer are embedded in the saved PDF. Check a font's license before sharing files that use it.
- More details and limits are in the [user guide](docs/GUIDE.md#limits).

## Versions

PaperKit uses [Semantic Versioning](https://semver.org/): **MAJOR.MINOR.PATCH**.
A new feature raises the middle number (1.**1**.0), a fix the last one (1.0.**1**), and a change that could break
something you rely on the first one (**2**.0.0).
Your version is shown on the start screen and at the bottom of the Shortcuts window (F1).
What changed in each version is in the **[changelog](CHANGELOG.md)**; every version can be downloaded from
**[Releases](https://github.com/Koyan61/PaperKit/releases)**.

## Help and contributing

Found a bug or have an idea? [Open an issue](https://github.com/Koyan61/PaperKit/issues).
Want to help with the code? Read [CONTRIBUTING.md](CONTRIBUTING.md). How the program is built is in the
[developer notes](docs/DEVELOPER.md).

## License

Copyright (c) 2026 BAKKAL. PaperKit is released under the
[PolyForm Noncommercial License 1.0.0](LICENSE).

| ✅ You may | ❌ You may not |
|---|---|
| Use PaperKit for free, for anything non-commercial: personal use, hobby projects, study and research | Sell PaperKit, or a changed version of it |
| Use it at schools, charities, public research, health and government institutions | Use it in or for a business, or in anything that makes money |
| Change the code and make your own version | Put it inside a paid product, service or app |
| Share PaperKit or your version, free of charge | Remove the copyright notice or the license |

When you share PaperKit or a version of it, include the [LICENSE](LICENSE) file, with its "Required Notice" line naming
BAKKAL. For commercial use, ask the author by [opening an issue](https://github.com/Koyan61/PaperKit/issues).

### Credits and licenses

These libraries keep their own licenses, which allow this use. PaperKit's non-commercial license covers only PaperKit's own code.

| Component | Version | License | Use |
|---|---|---|---|
| [PDF.js](https://github.com/mozilla/pdf.js) (Mozilla) | 3.11.174 | Apache-2.0 | Draws pages, reads text and form fields |
| [pdf-lib](https://github.com/Hopding/pdf-lib) (Andrew Dillon) | 1.17.1 | MIT | Writes the saved PDF |
| [@pdf-lib/fontkit](https://github.com/Hopding/fontkit) | 1.1.1 | MIT | Embeds the fonts |
| [Tesseract.js](https://github.com/naptha/tesseract.js) and [tesseract.js-core](https://github.com/naptha/tesseract.js-core) | 5.1.1 | Apache-2.0 | OCR |
| [tessdata](https://github.com/tesseract-ocr/tessdata_best) (eng, tur) | 4.0.0 best-int | Apache-2.0 | OCR language data |
| [DejaVu fonts](https://dejavu-fonts.github.io/) | 2.37 | Bitstream Vera / DejaVu license (free) | Font for added text |
| [Microsoft WebView2 SDK](https://www.nuget.org/packages/Microsoft.Web.WebView2) | 1.0.4370.26 | BSD-3-Clause | Windows program |
| Icons and app icon | - | Drawn for PaperKit, same license as PaperKit | Interface |

PaperKit is an independent project. It is not affiliated with or endorsed by Adobe. Adobe and Acrobat are trademarks of
Adobe Inc.

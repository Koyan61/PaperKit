# PaperKit developer notes

Back to the [README](../README.md).

## Files

| File | Purpose |
|---|---|
| `index.html`, `app.css`, `app.js` | The app |
| `lib/` | Third-party libraries, unmodified |
| `lib/fonts.js` | The three DejaVu fonts as base64, so they load from `file://` |
| `start.bat` | Optional local server |
| `shell/` | Source of the Windows program (see "Desktop program") |
| `tools/smoke.js` | Build check for the Windows program |
| `build/` | The program icon |

## Desktop program (Windows)

`dist/PaperKit.exe` (version in `VERSION`) is the whole program in one file of about 9 MB: no installer, no admin rights. Put it anywhere and
double-click it. It shows the same web app in WebView2, the browser engine that is part of Windows 10 and 11, so it
ships no browser of its own.

- **First start:** the exe unpacks the app files (about 19 MB) to `%LOCALAPPDATA%\PaperKit\app-<version>-<build>` and
  removes the folders of older versions. Settings and the browser profile are in `%LOCALAPPDATA%\PaperKit\WebView2`.
  To remove PaperKit, delete the exe and that `PaperKit` folder.
- **Open with:** on every start it adds itself to the "Open with" list for PDF files, for this user only (`HKCU`). A PDF
  opened that way while PaperKit is running goes to the open window as a new tab.
- It works fully offline: OCR for English and Turkish is bundled in `lib/ocr/`.
- It prints pages as pictures (2.5x scale), because the desktop shell has no built-in PDF viewer to print from.
- The exe is not code-signed. Windows SmartScreen may show a warning on first run: "More info", then "Run anyway".
- It needs the WebView2 Runtime, which Windows 11 and updated Windows 10 already have. If it is missing, PaperKit says so
  and offers Microsoft's download page.
- 64-bit Windows only (also runs on ARM64 Windows through emulation).

**Build:** `dotnet build shell -c Release` writes `dist/PaperKit.exe`. It needs the .NET SDK (8 or newer) on Windows; the
program itself targets .NET Framework 4.8, which is part of Windows, so no runtime is shipped. The first build downloads
the WebView2 SDK and the .NET Framework reference assemblies from NuGet.

- `shell/Program.cs` is the shell: one window, the app served as `https://paperkit.app/` from the unpacked folder, and
  the `window.desktop` bridge the page uses (files from Windows, Paste in the right-click menu, the window picture for
  the colour pipette). `shell/PaperKit.csproj` lists the files that go into the exe and packs them with Windows' own
  LZMS compression.
- **Build check:** set `PAPERKIT_SMOKE` to a result file and `PAPERKIT_SMOKE_SCRIPT` to the full path of `tools/smoke.js`,
  then start the exe. It runs the script in the page out of sight with its own profile (`WebView2-smoke`), writes the JSON
  result and exits (at most 2 minutes).
- The icon is `build/icon.svg`, drawn at 3840 px (`build/icon-master.png`) and scaled down to `build/icon.png` (512) and
  `build/icon.ico` (256, 64, 48, 32, 16).

| Component | Version | Licence | Use |
|---|---|---|---|
| [Microsoft WebView2 SDK](https://www.nuget.org/packages/Microsoft.Web.WebView2) | 1.0.4370.26 | BSD-3-Clause (Microsoft) | Desktop shell: three DLLs inside the exe, with their licence text |
| WebView2 Runtime (part of Windows, not shipped) | Evergreen | Microsoft software licence | Browser engine |
| [tesseract.js-core](https://github.com/naptha/tesseract.js-core) | 5.1.1 | Apache-2.0 | Bundled OCR engine |
| [tessdata](https://github.com/tesseract-ocr/tessdata_best) (eng, tur, via @tesseract.js-data 1.0.0) | 4.0.0 best-int | Apache-2.0 | Bundled OCR language data |
| App icon | - | Drawn for this app (`build/icon.svg`, master `build/icon-master.png`) | Program icon |

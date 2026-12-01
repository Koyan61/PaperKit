'use strict';
// PaperKit desktop shell: one window that shows the same web app, served from the app folder through the app:// scheme
// (a real origin, so workers and offline OCR load, which file:// does not allow).
const { app, BrowserWindow, protocol, net, ipcMain, dialog, Menu } = require('electron');
const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, '..');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

let win = null, pendingFile = null;
const pdfArg = argv => argv.slice(1).find(a => /\.pdf$/i.test(a) && fs.existsSync(a)) || null; // "Open with" passes the file path
function sendFile(file) {
  try { win.webContents.send('open-file', path.basename(file), fs.readFileSync(file)); }
  catch (e) { dialog.showErrorBox('PaperKit', 'Could not open ' + file); }
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (e, argv) => { // a second start hands its file to the open window
    if (!win) return; if (win.isMinimized()) win.restore(); win.focus();
    const f = pdfArg(argv); if (f) sendFile(f);
  });
  app.whenReady().then(() => {
    protocol.handle('app', req => {
      const file = path.normalize(path.join(ROOT, decodeURIComponent(new URL(req.url).pathname)));
      if (!file.startsWith(ROOT)) return new Response('', { status: 403 });
      return net.fetch(pathToFileURL(file).toString());
    });
    Menu.setApplicationMenu(null);
    pendingFile = pdfArg(process.argv);
    win = new BrowserWindow({
      width: 1360, height: 860, minWidth: 900, minHeight: 600, show: false, backgroundColor: '#d2d2d2', title: 'PaperKit',
      icon: path.join(ROOT, 'build', 'icon.ico'),
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true },
    });
    win.once('ready-to-show', () => { if (!process.env.PAPERKIT_SMOKE) { win.maximize(); win.show(); } });
    // the page blocks closing while there are unsaved changes; Electron shows no dialog for that by itself
    win.webContents.on('will-prevent-unload', e => {
      const c = dialog.showMessageBoxSync(win, { type: 'question', buttons: ['Close without saving', 'Cancel'], defaultId: 1, cancelId: 1, title: 'PaperKit', message: 'There are unsaved changes.', detail: 'Close PaperKit and lose them?' });
      if (c === 0) e.preventDefault();
    });
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    win.webContents.on('will-navigate', e => e.preventDefault());
    ipcMain.on('paste', () => { if (win) win.webContents.paste(); });
    ipcMain.handle('capture', async () => (await win.webContents.capturePage()).toDataURL());
    ipcMain.on('ready', () => { if (pendingFile) { sendFile(pendingFile); pendingFile = null; } });
    win.on('closed', () => { win = null; });
    win.loadURL('app://paperkit/index.html');
    if (process.env.PAPERKIT_SMOKE) smokeTest(process.env.PAPERKIT_SMOKE);
  });
  app.on('window-all-closed', () => app.quit());
}

// Build check, only when PAPERKIT_SMOKE=<result file> is set: runs tools/smoke.js inside the page, writes its result, quits.
function smokeTest(outFile) {
  const done = r => { fs.writeFileSync(outFile, JSON.stringify(r, null, 1)); app.exit(0); };
  setTimeout(() => done({ error: 'timeout' }), 120000);
  win.webContents.once('did-finish-load', () => {
    win.webContents.executeJavaScript(fs.readFileSync(process.env.PAPERKIT_SMOKE_SCRIPT, 'utf8'), true).then(done, e => done({ error: String(e) }));
  });
}

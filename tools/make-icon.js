'use strict';
// One-time generator for the app icon: `npm run icon`. Draws the SVG below at 3840 px (the master) and writes
// build/icon-master.png, build/icon.png (512) and build/icon.ico (256, 64, 48, 32, 16 as PNG entries).
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'build');
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#1473e6"/>
  <path d="M150 92h150l82 82v226a24 24 0 0 1-24 24H150a24 24 0 0 1-24-24V116a24 24 0 0 1 24-24z" fill="#fff"/>
  <path d="M300 92l82 82h-58a24 24 0 0 1-24-24z" fill="#b9d6fb"/>
  <rect x="166" y="212" width="176" height="20" rx="10" fill="#9cc3f3"/>
  <rect x="166" y="256" width="176" height="20" rx="10" fill="#9cc3f3"/>
  <rect x="166" y="300" width="112" height="20" rx="10" fill="#9cc3f3"/>
  <path d="M176 380c26-46 40-46 46-18s22 20 36-4 22 22 70 0" fill="none" stroke="#e11d48" stroke-width="16" stroke-linecap="round"/>
</svg>`;
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { offscreen: true } });
  await win.loadURL('data:text/html,<body></body>');
  const png = size => win.webContents.executeJavaScript(`new Promise(ok => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = ${size}; c.getContext('2d').drawImage(im, 0, 0, ${size}, ${size}); ok(c.toDataURL('image/png').split(',')[1]); }; im.src = 'data:image/svg+xml;base64,${Buffer.from(SVG).toString('base64')}'; })`).then(b => Buffer.from(b, 'base64'));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'icon-master.png'), await png(3840));
  fs.writeFileSync(path.join(OUT, 'icon.png'), await png(512));
  const sizes = [256, 64, 48, 32, 16], imgs = []; for (const s of sizes) imgs.push(await png(s));
  const head = Buffer.alloc(6 + 16 * sizes.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let off = head.length;
  sizes.forEach((s, n) => { const e = 6 + 16 * n; head[e] = s % 256; head[e + 1] = s % 256; head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(imgs[n].length, e + 8); head.writeUInt32LE(off, e + 12); off += imgs[n].length; });
  fs.writeFileSync(path.join(OUT, 'icon.ico'), Buffer.concat([head, ...imgs]));
  app.exit(0);
});

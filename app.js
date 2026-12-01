'use strict';
/* PaperKit - local PDF viewer and editor. PDF.js draws the pages, pdf-lib writes the saved file.
   Everything the user adds is an "object" on a page, in page points with the origin at the top left
   of the page as PDF.js shows it. Objects are drawn as SVG on screen and written into the PDF on save. */
(() => {
const $ = s => document.querySelector(s);
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); return e; };
const h = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.append(e); return e; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- icons (drawn for this app, 24x24 stroke icons) ----------
const P = d => `<path d="${d}"/>`;
const ICONS = {
  open: P('M3 6h6l2 2h10v11H3z'), save: P('M4 4h12l4 4v12H4z M8 4v5h7 M8 20v-6h8v6'),
  print: P('M7 8V3h10v5 M5 17H3V9h18v8h-2 M7 14h10v7H7z'),
  undo: P('M8 4 3 9l5 5 M3 9h11a5.5 5.5 0 0 1 0 11h-3'), redo: P('M16 4l5 5-5 5 M21 9H10a5.5 5.5 0 0 0 0 11h3'),
  zoomin: '<circle cx="10" cy="10" r="7"/>' + P('M21 21l-6-6 M7 10h6 M10 7v6'), zoomout: '<circle cx="10" cy="10" r="7"/>' + P('M21 21l-6-6 M7 10h6'),
  fit: P('M3 12h18 M7 8l-4 4 4 4 M17 8l4 4-4 4'), search: '<circle cx="10" cy="10" r="7"/>' + P('M21 21l-6-6'),
  prev: P('M15 5l-7 7 7 7'), next: P('M9 5l7 7-7 7'),
  select: P('M5 3l14 8-6 2-2 6z'), edit: P('M4 20h4L20 8l-4-4L4 16z M14 6l4 4'), text: P('M5 6V4h14v2 M12 4v16 M9 20h6'),
  highlight: P('M4 20h7 M14 4l6 6-8 8H7v-5z'), draw: P('M3 17c3-8 5-8 7-2s4 6 6 0 3-6 5-3'),
  rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>', ellipse: '<ellipse cx="12" cy="12" rx="9" ry="6"/>',
  line: P('M4 20L20 4'), arrow: P('M4 20L20 4 M11 4h9v9'), note: P('M4 4h16v12H9l-5 5z M8 9h8 M8 12h5'),
  whiteout: P('M3 16l9-10 8 6-6 8H7z M10 20h11'), blackout: '<rect x="3" y="8" width="18" height="8" fill="currentColor"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="8.5" cy="10" r="1.5"/>' + P('M3 17l5-4 4 3 4-5 5 6'),
  sign: P('M3 17c4-10 6-10 6-4s3 2 5-2 2 6 7 2 M3 21h18'), ocr: P('M4 8V4h4 M16 4h4v4 M20 16v4h-4 M8 20H4v-4 M8 9h8 M8 12h8 M8 15h5'),
  insert: P('M6 3h8l5 5v13H6z M14 3v5h5 M12 11v6 M9 14h6'), blank: P('M6 3h8l5 5v13H6z M14 3v5h5'),
  rotl: P('M4 5v5h5 M4.5 10A8 8 0 1 1 6 17'), rotr: P('M20 5v5h-5 M19.5 10A8 8 0 1 0 18 17'),
  trash: P('M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14 M10 11v6 M14 11v6'), extract: P('M6 3h8l5 5v13H6z M9 14h6 M13 11l3 3-3 3'),
  png: P('M12 3v11 M8 10l4 4 4-4 M4 18v3h16v-3'), up: P('M12 19V5 M6 11l6-6 6 6'), down: P('M12 5v14 M6 13l6 6 6-6'),
  home: P('M3 11l9-8 9 8 M5 10v10h5v-6h4v6h5V10'), tools: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  help: '<circle cx="12" cy="12" r="9"/>' + P('M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7 M12 17v.2'),
  hand: P('M8 13V6a1.5 1.5 0 0 1 3 0v5 M11 11V4.5a1.5 1.5 0 0 1 3 0V11 M14 11V6.5a1.5 1.5 0 0 1 3 0V15c0 3.5-2.5 6-6 6-3 0-4.5-1.5-6-4l-2-3.5a1.4 1.4 0 0 1 2.4-1.4L8 14'),
  pages: '<rect x="5" y="3" width="10" height="13" rx="1"/>' + P('M9 19v2h10V8h-2'), close: P('M5 5l14 14 M19 5L5 19'), check: P('M4 12l5 5L20 6'),
};
document.querySelectorAll('[data-i]').forEach(b => b.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24">${ICONS[b.dataset.i]}</svg>`));

// ---------- state ----------
const S = { sources: [], pages: [], zoom: 1.2, tool: 'select', sel: null, selPages: new Set(), cur: 0, undo: [], redo: [],
  color: $('#color').value, sw: $('#sw').value, size: $('#size').value, font: $('#font').value, dirty: false, name: 'document.pdf', hits: [], hit: -1, q: '' };
let V = []; // one view per page: { wrap, inner, canvas, text, forms, svg, z (zoom it was drawn at, null = not drawn), task, hints, formsDone }
const viewer = $('#viewer'), thumbs = $('#thumbs');
pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js';
const DESKTOP = !!window.desktop; // inside the desktop program (see desktop/): OCR runs from bundled files, printing and prompts differ
const ocrUrl = f => new URL('lib/ocr' + f, location.href).href;
const OCR_LOCAL = DESKTOP ? { workerPath: ocrUrl('/worker.min.js'), corePath: ocrUrl(''), langPath: ocrUrl(''), workerBlobURL: false, cacheMethod: 'none' } : {};
// own text box: the browser's built-in one does not exist in the desktop program
function ask(title, value, password) {
  return new Promise(res => {
    const d = $('#askDlg'), t = $('#askText'), p = $('#askPw'), f = password ? p : t;
    $('#askTitle').textContent = title; t.hidden = !!password; p.hidden = !password; f.value = value || '';
    const end = v => { d.onclose = null; if (d.open) d.close(); res(v); };
    $('#askOk').onclick = () => end(f.value); $('#askCancel').onclick = () => end(null); d.onclose = () => end(null);
    f.onkeydown = e => { if (e.key === 'Enter' && (password || e.ctrlKey || e.metaKey)) { e.preventDefault(); end(f.value); } };
    d.showModal(); f.focus(); f.select();
  });
}
// remembered between visits: zoom and the drawing style
const savePrefs = () => { try { localStorage.paperkit = JSON.stringify({ zoom: S.zoom, color: S.color, sw: S.sw, size: S.size, font: S.font }); } catch (e) {} };
try {
  const pr = JSON.parse(localStorage.paperkit || '{}');
  for (const id of ['color', 'sw', 'size', 'font']) if (pr[id] != null) { $('#' + id).value = pr[id]; S[id] = $('#' + id).value; }
  if (pr.zoom) S.zoom = clamp(+pr.zoom, 0.25, 5);
} catch (e) {}

const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
const FONTS = { sans: 'PKSans', serif: 'PKSerif', mono: 'PKMono' }, fontBytes = {};
for (const k in PK_FONTS) { fontBytes[k] = b64(PK_FONTS[k]); new FontFace(FONTS[k], fontBytes[k].slice().buffer).load().then(f => document.fonts.add(f)); }

function status(msg, err) { const s = $('#status'); s.textContent = msg; s.className = err ? 'err' : ''; }
function fail(e) { console.error(e); status('Error: ' + (e && e.message || e), true); }

// 2D matrices [a,b,c,d,e,f]; mul(m1,m2) applies m2 first
const mul = (m1, m2) => [m1[0] * m2[0] + m1[2] * m2[1], m1[1] * m2[0] + m1[3] * m2[1], m1[0] * m2[2] + m1[2] * m2[3], m1[1] * m2[2] + m1[3] * m2[3], m1[0] * m2[4] + m1[2] * m2[5] + m1[4], m1[1] * m2[4] + m1[3] * m2[5] + m1[5]];
const inv = m => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

// ---------- undo ----------
const cl = o => ({ ...o, pts: o.pts ? o.pts.slice() : undefined });
const clonePage = p => ({ ...p, objs: p.objs.map(cl) });
const snapshot = () => ({ pages: S.pages.map(clonePage), forms: S.sources.map(s => ({ ...s.form })) });
function snap() { S.undo.push(snapshot()); if (S.undo.length > 60) S.undo.shift(); S.redo = []; S.dirty = true; updateUI(); }
function restore(st) {
  const same = st.pages.length === S.pages.length && st.pages.every((p, i) => { const q = S.pages[i]; return p.src === q.src && p.n === q.n && p.rot === q.rot && p.ocr === q.ocr; })
    && JSON.stringify(st.forms) === JSON.stringify(S.sources.map(s => s.form));
  S.pages = st.pages; st.forms.forEach((f, i) => S.sources[i].form = f); S.sel = null; S.selPages.clear();
  if (same) { visible.forEach(drawObjs); updateUI(); } else build(viewer.scrollTop);
}
function undo() { commitEdit(); if (!S.undo.length) return; S.redo.push(snapshot()); restore(S.undo.pop()); }
function redo() { commitEdit(); if (!S.redo.length) return; S.undo.push(snapshot()); restore(S.redo.pop()); }

// ---------- loading ----------
async function addSource(bytes, name) {
  const task = pdfjsLib.getDocument({ data: bytes.slice(), isEvalSupported: false });
  task.onPassword = cb => { ask(`"${name}" is password protected. Password:`, '', true).then(pw => pw === null ? task.destroy() : cb(pw)); };
  const pdf = await task.promise, si = S.sources.length, pages = [];
  S.sources.push({ bytes, pdf, name, form: {} });
  for (let n = 1; n <= pdf.numPages; n++) {
    const pg = await pdf.getPage(n), vp = pg.getViewport({ scale: 1 });
    pages.push({ src: si, n, w: vp.width, h: vp.height, vt: vp.transform.slice(), base: pg.rotate, rot: 0, objs: [], ocr: [] });
  }
  return pages;
}
const pageProxy = p => S.sources[p.src].pdf.getPage(p.n);
async function openBytes(bytes, name) {
  status('Opening ' + name + '…');
  S.sources = []; lineCache.clear(); imgCache.clear(); thumbCache.clear();
  S.pages = await addSource(bytes, name);
  Object.assign(S, { name, undo: [], redo: [], sel: null, cur: 0, dirty: false, hits: [], hit: -1 }); S.selPages.clear();
  build(0); setView('doc'); status(`${name} - ${S.pages.length} page${S.pages.length === 1 ? '' : 's'}`);
}
async function openFile(f) {
  if (S.dirty && !confirm('Discard unsaved changes?')) return;
  try { await openBytes(new Uint8Array(await f.arrayBuffer()), f.name); } catch (e) { fail(e); }
}
async function insertFiles(files) {
  try {
    let add = []; for (const f of files) add = add.concat(await addSource(new Uint8Array(await f.arrayBuffer()), f.name));
    snap(); const at = S.pages.length ? S.cur + 1 : 0; S.pages.splice(at, 0, ...add); S.cur = at; build(); status(`Inserted ${add.length} page(s)`);
  } catch (e) { fail(e); }
}

// ---------- page views ----------
const visible = new Set(), thumbCache = new Map();
const io = new IntersectionObserver(es => es.forEach(e => {
  const i = +e.target.dataset.i, v = V[i]; if (!v || v.wrap !== e.target) return;
  if (e.isIntersecting) { visible.add(i); renderPage(i); }
  else { visible.delete(i); if (v.task) { v.task.cancel(); v.task = null; } v.canvas.width = v.canvas.height = 0; v.z = null; } // pages far from view give their memory back
}), { root: viewer, rootMargin: '800px' });
const tio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { tio.unobserve(e.target); renderThumb(+e.target.dataset.i, e.target); } }), { root: thumbs, rootMargin: '300px' });
const rotW = p => p.rot % 180 ? p.h : p.w, rotH = p => p.rot % 180 ? p.w : p.h;

function layout(v, p) { // sizes only; the SVG, text and form layers scale by themselves
  const z = S.zoom; v.wrap.style.width = rotW(p) * z + 'px'; v.wrap.style.height = rotH(p) * z + 'px';
  Object.assign(v.inner.style, { width: p.w * z + 'px', height: p.h * z + 'px', left: (rotW(p) - p.w) * z / 2 + 'px', top: (rotH(p) - p.h) * z / 2 + 'px', transform: `rotate(${p.rot}deg)` });
  v.inner.style.setProperty('--scale-factor', z);
}
function build(scrollTop) {
  commitEdit();
  V.forEach(v => { if (v.task) v.task.cancel(); });
  if (S.sel && !S.sel.items.every(isObj)) S.sel = null;
  io.disconnect(); tio.disconnect(); visible.clear(); viewer.replaceChildren(); thumbs.replaceChildren(); V = [];
  if (!S.pages.length) setView('home');
  S.cur = clamp(S.cur, 0, Math.max(0, S.pages.length - 1));
  const vf = document.createDocumentFragment(), tf = document.createDocumentFragment();
  S.pages.forEach((p, i) => {
    const wrap = h('div', 'page', vf); wrap.dataset.i = i;
    const inner = h('div', 'inner', wrap), canvas = h('canvas', '', inner), text = h('div', 'textLayer', inner), forms = h('div', 'forms', inner);
    const svg = sv('svg', { viewBox: `0 0 ${p.w} ${p.h}`, class: 'ov' }); inner.append(svg);
    const v = { wrap, inner, canvas, text, forms, svg, z: null, task: null, hints: null, formsDone: false }; layout(v, p); V.push(v);
    const t = h('div', 'thumb', tf); t.dataset.i = i; t.draggable = true;
    const c = h('canvas', '', t); c.width = 220; c.height = Math.round(220 * rotH(p) / rotW(p)); h('div', '', t).textContent = i + 1;
  });
  viewer.append(vf); thumbs.append(tf);
  V.forEach(v => io.observe(v.wrap)); [...thumbs.children].forEach(t => tio.observe(t));
  if (scrollTop != null) viewer.scrollTop = scrollTop; else if (V[S.cur]) viewer.scrollTop = V[S.cur].wrap.offsetTop - 12;
  updateUI();
}

async function renderPage(i) {
  const p = S.pages[i], v = V[i]; if (!v || v.z === S.zoom) return; const z = v.z = S.zoom;
  if (v.task) { v.task.cancel(); v.task = null; }
  let sc = z * (window.devicePixelRatio || 1); sc = Math.min(sc, Math.sqrt(16e6 / (p.w * p.h)));
  // draw into a new canvas and swap it in when ready: the old picture stays (stretched) meanwhile, so zooming never flashes white
  const c = document.createElement('canvas'), ctx = c.getContext('2d'); c.width = Math.round(p.w * sc); c.height = Math.round(p.h * sc);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  const stale = () => V[i] !== v || v.z !== z;
  if (p.src != null) try {
    const pg = await pageProxy(p); if (stale()) return;
    v.task = pg.render({ canvasContext: ctx, viewport: pg.getViewport({ scale: c.width / p.w }), annotationMode: 2 });
    await v.task.promise; v.task = null; if (stale()) return;
    v.canvas.replaceWith(c); v.canvas = c;
    const tc = await pg.getTextContent(); if (stale()) return;
    v.text.replaceChildren(); pdfjsLib.renderTextLayer({ textContentSource: tc, container: v.text, viewport: pg.getViewport({ scale: z }), textDivs: [] });
    if (!v.formsDone) { v.formsDone = true; await renderForms(i, v, pg); }
  } catch (e) { if (e && e.name === 'RenderingCancelledException') return; console.warn(e); }
  else { v.canvas.replaceWith(c); v.canvas = c; }
  if (stale()) return;
  if (S.tool === 'edit') ensureHints(i); else drawObjs(i);
}
async function renderThumb(i, t) {
  const p = S.pages[i], c = t.firstChild, ctx = c.getContext('2d'); if (!p) return;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); if (p.src == null) return;
  const key = p.src + ':' + p.n + ':' + p.rot, old = thumbCache.get(key); if (old) { ctx.drawImage(old, 0, 0); return; } // page tools rebuild the list; pictures are reused
  try { const pg = await pageProxy(p); await pg.render({ canvasContext: ctx, viewport: pg.getViewport({ scale: c.width / rotW(p), rotation: (p.base + p.rot) % 360 }) }).promise; thumbCache.set(key, c); } catch (e) { console.warn(e); }
}

function updateUI() {
  $('#pcount').textContent = '/ ' + S.pages.length; $('#pnum').value = S.pages.length ? S.cur + 1 : 0; $('#pnum').max = S.pages.length;
  $('#zval').textContent = Math.round(S.zoom * 100) + '%'; $('#zsel').value = '';
  $('#tabDoc').hidden = !S.pages.length; $('#tabDoc span').textContent = S.name;
  $('#undo').disabled = !S.undo.length; $('#redo').disabled = !S.redo.length;
  [...thumbs.children].forEach((t, i) => { t.classList.toggle('cur', i === S.cur); t.classList.toggle('sel', S.selPages.has(i)); });
  document.title = (S.dirty ? '* ' : '') + (S.pages.length ? S.name + ' - ' : '') + 'PaperKit';
}
function setCur(i) { if (i === S.cur) return; S.cur = i; updateUI(); const t = thumbs.children[i]; if (t) t.scrollIntoView({ block: 'nearest' }); }
function goPage(i) { if (!V.length) return; i = clamp(i, 0, V.length - 1); viewer.scrollTop = V[i].wrap.offsetTop - 12; setCur(i); }
let zoomTimer = 0;
// zoom keeps the point under (cx, cy) in place; pages are resized at once and redrawn sharp a moment later
function setZoom(z, cx, cy) {
  z = clamp(z, 0.25, 5); if (Math.abs(z - S.zoom) < 1e-4) return;
  if (!V.length) { S.zoom = z; updateUI(); savePrefs(); return; }
  commitEdit();
  const r = viewer.getBoundingClientRect(); if (cx == null) { cx = r.left + r.width / 2; cy = r.top + r.height / 3; }
  const el = document.elementFromPoint(cx, cy), w = (el && el.closest('.page')) || V[S.cur].wrap, a = w.getBoundingClientRect(), fx = (cx - a.left) / a.width, fy = (cy - a.top) / a.height;
  S.zoom = z; V.forEach((v, i) => layout(v, S.pages[i]));
  const b = w.getBoundingClientRect(); viewer.scrollLeft += b.left + fx * b.width - cx; viewer.scrollTop += b.top + fy * b.height - cy;
  updateUI(); savePrefs(); clearTimeout(zoomTimer); zoomTimer = setTimeout(() => visible.forEach(renderPage), 140);
}
function fitWidth() { const p = S.pages[S.cur]; if (p) setZoom((viewer.clientWidth - 40) / rotW(p)); }
function fitPage() { const p = S.pages[S.cur]; if (p) { setZoom(Math.min((viewer.clientWidth - 40) / rotW(p), (viewer.clientHeight - 30) / rotH(p))); goPage(S.cur); } }
const pagesSel = () => S.selPages.size ? [...S.selPages].sort((a, b) => a - b) : (S.pages.length ? [S.cur] : []);
let scrollRaf = 0;
viewer.addEventListener('scroll', () => {
  if (scrollRaf) return;
  scrollRaf = requestAnimationFrame(() => { // once per frame, binary search for the page at the upper third of the view
    scrollRaf = 0; if (!V.length) return; const y = viewer.scrollTop + viewer.clientHeight / 3; let lo = 0, hi = V.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1, w = V[m].wrap; if (w.offsetTop + w.offsetHeight > y) hi = m; else lo = m + 1; }
    setCur(lo);
  });
}, { passive: true });
viewer.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(S.zoom * Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY); } }, { passive: false });

// ---------- existing content: text lines and images ----------
const lineCache = new Map(), imgCache = new Map();
async function getLines(p) {
  if (p.src == null) return [];
  const key = p.src + ':' + p.n;
  if (!lineCache.has(key)) {
    const tc = await (await pageProxy(p)).getTextContent(), out = []; let c = null;
    for (const it of tc.items) {
      if (!it.str) continue;
      const m = pdfjsLib.Util.transform(p.vt, it.transform), size = Math.hypot(m[2], m[3]), x = m[4], y = m[5];
      if (Math.abs(m[1]) > 0.02 * size || m[0] <= 0) { c = null; continue; } // rotated text is not editable
      const fam = (tc.styles[it.fontName] || {}).fontFamily || '';
      if (c && Math.abs(c.y - y) < size * 0.2 && Math.abs(c.size - size) < 0.6 && x >= c.x + c.w - size * 0.3 && x - (c.x + c.w) < size) {
        if (x - (c.x + c.w) > size * 0.15 && !/\s$/.test(c.text)) c.text += ' ';
        c.text += it.str; c.w = x + it.width - c.x;
      } else { c = { x, y, w: it.width, size, text: it.str, font: /mono|courier/i.test(fam) ? 'mono' : /sans/i.test(fam) ? 'sans' : /serif/i.test(fam) ? 'serif' : 'sans' }; out.push(c); }
    }
    lineCache.set(key, out.filter(l => l.text.trim()));
  }
  return lineCache.get(key).concat(p.ocr);
}
async function getImages(p) {
  if (p.src == null) return [];
  const key = p.src + ':' + p.n;
  if (!imgCache.has(key)) {
    const ol = await (await pageProxy(p)).getOperatorList(), O = pdfjsLib.OPS, T = pdfjsLib.Util.transform, st = [], out = []; let m = [1, 0, 0, 1, 0, 0];
    for (let k = 0; k < ol.fnArray.length; k++) {
      const f = ol.fnArray[k], a = ol.argsArray[k];
      if (f === O.save) st.push(m); else if (f === O.restore || f === O.paintFormXObjectEnd) { if (st.length) m = st.pop(); }
      else if (f === O.transform) m = T(m, a);
      else if (f === O.paintFormXObjectBegin) { st.push(m); if (a[0]) m = T(m, a[0]); }
      else if (f === O.paintImageXObject || f === O.paintInlineImageXObject || f === O.paintJpegXObject) {
        const t = T(p.vt, m), c = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, w]) => apply(t, u, w)), xs = c.map(q => q[0]), ys = c.map(q => q[1]);
        const b = { x: Math.min(...xs), y: Math.min(...ys) }; b.w = Math.max(...xs) - b.x; b.h = Math.max(...ys) - b.y;
        if (b.w > 4 && b.h > 4) out.push(b);
      }
    }
    imgCache.set(key, out.sort((a, b) => b.w * b.h - a.w * a.h));
  }
  return imgCache.get(key);
}
async function ensureHints(i) {
  const v = V[i], p = S.pages[i]; if (!v) return;
  if (!v.hints) { const safe = pr => pr.catch(e => { console.warn(e); return []; }); v.hints = { lines: await safe(getLines(p)), imgs: await safe(getImages(p)) }; }
  if (V[i] === v) drawObjs(i);
}
const lineBox = L => ({ x: L.x - 1, y: L.y - L.size * 0.9, w: L.w + 2, h: L.size * 1.22 });
const doneKey = (k, b) => k + Math.round(b.x) + ',' + Math.round(b.y);
const isDone = (p, key) => p.objs.some(o => o.key === key); // a cover box made by Edit content still sits on it

// background colour around a box and the colour inside it that differs most from it
function sampleColors(i, b) {
  const c = V[i].canvas, s = c.width / S.pages[i].w, out = { bg: '#ffffff', fg: '#000000' };
  const x0 = clamp(Math.floor((b.x - 2) * s), 0, c.width - 1), y0 = clamp(Math.floor((b.y - 2) * s), 0, c.height - 1);
  const w = clamp(Math.ceil((b.w + 4) * s), 1, c.width - x0), hh = clamp(Math.ceil((b.h + 4) * s), 1, c.height - y0);
  let d; try { d = c.getContext('2d').getImageData(x0, y0, w, hh).data; } catch (e) { return out; }
  const px = (x, y) => { const k = (y * w + x) * 4; return [d[k], d[k + 1], d[k + 2]]; }, count = new Map(); let best = 0, bg = [255, 255, 255];
  const seen = q => { const k = q.map(v => v >> 3).join(); const n = (count.get(k) || 0) + 1; count.set(k, n); if (n > best) { best = n; bg = q; } };
  for (let x = 0; x < w; x++) { seen(px(x, 0)); seen(px(x, hh - 1)); } for (let y = 0; y < hh; y++) { seen(px(0, y)); seen(px(w - 1, y)); }
  let far = -1, fg = [0, 0, 0];
  for (let k = 0; k < d.length; k += 4) { const dist = Math.abs(d[k] - bg[0]) + Math.abs(d[k + 1] - bg[1]) + Math.abs(d[k + 2] - bg[2]); if (dist > far) { far = dist; fg = [d[k], d[k + 1], d[k + 2]]; } }
  const hex = q => '#' + q.map(v => v.toString(16).padStart(2, '0')).join('');
  return { bg: hex(bg), fg: far > 60 ? hex(fg) : '#000000' };
}
// "Edit content": cover the original with a box in the background colour and put an editable copy on top
const coverBox = (b, fill, key) => ({ t: 'rect', x: b.x, y: b.y, w: b.w, h: b.h, fill, stroke: 'none', sw: 0, key }); // never selectable; undo removes it
const clampBox = (p, B) => { const b = { x: Math.max(0, B.x), y: Math.max(0, B.y) }; b.w = Math.min(p.w, B.x + B.w) - b.x; b.h = Math.min(p.h, B.y + B.h) - b.y; return b; };
function makeLine(i, L) {
  const p = S.pages[i], b = lineBox(L), c = sampleColors(i, b);
  const o = { t: 'text', x: L.x, y: L.y, size: Math.round(L.size * 100) / 100, color: c.fg, font: L.font, text: L.text };
  p.objs.push(coverBox(b, c.bg, doneKey('t', L)), o); return o;
}
async function makeImage(i, B) {
  const p = S.pages[i], pg = await pageProxy(p), s = Math.min(3, Math.sqrt(16e6 / (p.w * p.h)));
  const full = document.createElement('canvas'); full.width = Math.round(p.w * s); full.height = Math.round(p.h * s);
  await pg.render({ canvasContext: full.getContext('2d'), viewport: pg.getViewport({ scale: full.width / p.w }) }).promise;
  const b = clampBox(p, B), crop = document.createElement('canvas'); crop.width = Math.max(1, Math.round(b.w * s)); crop.height = Math.max(1, Math.round(b.h * s));
  crop.getContext('2d').drawImage(full, -Math.round(b.x * s), -Math.round(b.y * s));
  const o = { t: 'image', x: b.x, y: b.y, w: b.w, h: b.h, src: crop.toDataURL('image/png') };
  p.objs.push(coverBox(b, sampleColors(i, b).bg, doneKey('i', B)), o); return o;
}
// Delete on PDF text or an image: only the cover is added
function coverHint(i, it) { const p = S.pages[i], b = isLine(it) ? lineBox(it) : clampBox(p, it); p.objs.push(coverBox(b, sampleColors(i, b).bg, doneKey(isLine(it) ? 't' : 'i', it))); }
// selected PDF text and images become objects, so they can be moved; afterwards the selection holds objects only
async function materialize() {
  const sel = S.sel; if (!sel || sel.items.every(isObj)) return;
  const out = []; for (const it of sel.items) out.push(isObj(it) ? it : isLine(it) ? makeLine(sel.pi, it) : await makeImage(sel.pi, it));
  if (S.sel === sel) { sel.items = out; drawObjs(sel.pi); }
}

// ---------- objects on screen ----------
const pathD = pts => { let d = ''; for (let k = 0; k < pts.length; k += 2) d += (k ? 'L' : 'M') + pts[k].toFixed(1) + ' ' + pts[k + 1].toFixed(1); return d; };
function arrowHead(o) { const a = Math.atan2(o.y2 - o.y1, o.x2 - o.x1), L = Math.max(8, o.sw * 4); return [-1, 1].map(s => [o.x2 - L * Math.cos(a + s * 0.45), o.y2 - L * Math.sin(a + s * 0.45)]); }
function objEl(o) {
  const st = { fill: o.fill || 'none', stroke: o.stroke || 'none', 'stroke-width': o.sw || 0, opacity: o.op, style: o.blend ? 'mix-blend-mode:multiply' : null };
  switch (o.t) {
    case 'rect': return sv('rect', { x: o.x, y: o.y, width: o.w, height: o.h, ...st });
    case 'ellipse': return sv('ellipse', { cx: o.x + o.w / 2, cy: o.y + o.h / 2, rx: o.w / 2, ry: o.h / 2, ...st });
    case 'ink': return sv('path', { d: pathD(o.pts), fill: 'none', stroke: o.stroke, 'stroke-width': o.sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    case 'line': {
      const g = sv('g', { stroke: o.stroke, 'stroke-width': o.sw, 'stroke-linecap': 'round', fill: 'none' }), xy = { x1: o.x1, y1: o.y1, x2: o.x2, y2: o.y2 };
      g.append(sv('line', xy), sv('line', { ...xy, stroke: 'transparent', 'stroke-width': Math.max(10, o.sw) }));
      if (o.arrow) { const [a, b] = arrowHead(o); g.append(sv('path', { d: `M${a[0]} ${a[1]}L${o.x2} ${o.y2}L${b[0]} ${b[1]}` })); }
      return g;
    }
    case 'image': { const e = sv('image', { x: o.x, y: o.y, width: o.w, height: o.h, preserveAspectRatio: 'none' }); e.setAttribute('href', o.src); return e; }
    case 'text': {
      const e = sv('text', { x: o.x, y: o.y, 'font-size': o.size, 'font-family': FONTS[o.font], fill: o.color, visibility: o.editing ? 'hidden' : null });
      o.text.split('\n').forEach((ln, n) => { const ts = sv('tspan', { x: o.x, dy: n ? o.size * 1.2 : 0 }); ts.textContent = ln || ' '; e.append(ts); });
      return e;
    }
    case 'note': {
      const g = sv('g'), t = sv('title'); t.textContent = o.text;
      g.append(sv('rect', { x: o.x, y: o.y, width: 18, height: 18, rx: 2, fill: '#ffd43b', stroke: '#b98900', 'stroke-width': 1 }),
        sv('path', { d: `M${o.x + 4} ${o.y + 6}h10M${o.x + 4} ${o.y + 9.5}h10M${o.x + 4} ${o.y + 13}h6`, stroke: '#7a5b00', 'stroke-width': 1, fill: 'none' }), t);
      return g;
    }
  }
}
function drawObjs(i) {
  const p = S.pages[i], v = V[i]; if (!v || !p) return; const g = v.svg; g.replaceChildren();
  p.objs.forEach((o, k) => { const e = objEl(o); e.classList.add('obj'); if (o.key) e.classList.add('cover'); e.dataset.k = k; g.append(e); });
  if (S.tool === 'edit' && v.hints) {
    const hint = (b, kind, n) => g.append(sv('rect', { x: b.x, y: b.y, width: b.w, height: b.h, class: 'hint ' + kind, 'data-kind': kind, 'data-n': n }));
    v.hints.imgs.forEach((b, n) => { if (!isDone(p, doneKey('i', b))) hint(b, 'img', n); });
    v.hints.lines.forEach((L, n) => { if (!isDone(p, doneKey('t', L))) hint(lineBox(L), 'line', n); });
    g.querySelectorAll('.obj').forEach(e => { if (!p.objs[e.dataset.k].key) g.append(e); }); // added objects stay clickable above the hints
  }
  S.hits.forEach((ht, n) => { if (ht.pi === i) g.append(sv('rect', { x: ht.x, y: ht.y, width: ht.w, height: ht.h, class: 'hit' + (n === S.hit ? ' cur' : '') })); });
  drawSel(i);
}
function itemBox(i, it) { // page-space box of an item
  if (!isObj(it)) return isLine(it) ? lineBox(it) : it;
  const v = V[i], e = v && v.svg.querySelector(`.obj[data-k="${S.pages[i].objs.indexOf(it)}"]`); if (!e) return null;
  const b = e.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height };
}
function drawSel(i) {
  const v = V[i]; if (!v || !S.pages[i]) return; const g = v.svg; g.querySelectorAll('.selbox, .handle').forEach(e => e.remove());
  if (!S.sel || S.sel.pi !== i) return;
  for (const it of S.sel.items) { const b = it.editing ? null : itemBox(i, it); if (b) g.append(sv('rect', { x: b.x - 2, y: b.y - 2, width: b.w + 4, height: b.h + 4, class: 'selbox' })); }
  const o = selObj(), b = o && !o.editing && o.t !== 'ink' && o.t !== 'note' ? itemBox(i, o) : null; // one object: resize handle
  if (b) g.append(sv('circle', { cx: o.t === 'line' ? o.x2 : b.x + b.w + 2, cy: o.t === 'line' ? o.y2 : b.y + b.h + 2, r: 4 / S.zoom + 1.5, class: 'handle' }));
}
// redraw one object only (dragging, nudging): no page redraw, and an image is moved instead of decoded again
function refreshObj(i, o) {
  const v = V[i], k = S.pages[i].objs.indexOf(o), old = v && v.svg.querySelector(`.obj[data-k="${k}"]`); if (!old) return drawObjs(i);
  if (o.t === 'image') { old.setAttribute('x', o.x); old.setAttribute('y', o.y); old.setAttribute('width', o.w); old.setAttribute('height', o.h); }
  else { const e = objEl(o); e.classList.add('obj'); e.dataset.k = k; old.replaceWith(e); }
  drawSel(i);
}
const isObj = it => !!it.t, isLine = it => !it.t && it.size != null;
const selObj = () => { const x = S.sel; return x && x.items.length === 1 && isObj(x.items[0]) && S.pages[x.pi] && S.pages[x.pi].objs.includes(x.items[0]) ? x.items[0] : null; }; // the one selected object, if any
const selObjs = () => S.sel ? S.sel.items.filter(isObj) : [];
function setSel(pi, items) {
  const old = S.sel; S.sel = pi == null || !items || !items.length ? null : { pi, items };
  if (old) drawSel(old.pi); if (S.sel && !(old && old.pi === pi)) drawSel(pi);
  const o = selObj(); if (!o) return;
  // the style boxes show (and the next object gets) the selected object's style
  const c = o.t === 'text' ? o.color : o.stroke && o.stroke !== 'none' ? o.stroke : null;
  if (c) $('#color').value = S.color = c; if (o.sw) $('#sw').value = S.sw = o.sw;
  if (o.t === 'text') { $('#size').value = S.size = Math.round(o.size * 10) / 10; $('#font').value = S.font = o.font; }
}
function select(pi, k) { setSel(pi, pi == null ? null : [S.pages[pi].objs[k]]); }
function selectAll() {
  const i = S.cur, p = S.pages[i], v = V[i]; if (!p || !v) return; const items = p.objs.filter(o => !o.key);
  if (S.tool === 'edit' && v.hints) {
    items.push(...v.hints.lines.filter(L => !isDone(p, doneKey('t', L))));
    items.push(...v.hints.imgs.filter(B => !isDone(p, doneKey('i', B)) && B.w * B.h < p.w * p.h * 0.9)); // not a page-sized background
  }
  setSel(i, items); status(items.length ? `${items.length} item(s) selected` : 'Nothing to select on this page');
}
function setTool(t) {
  commitEdit();
  S.tool = t; viewer.dataset.tool = t;
  if (t !== 'edit' && S.sel && !S.sel.items.every(isObj)) S.sel = null; // PDF text and images are only selectable in Edit
  document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  const tb = [...document.querySelectorAll(`#bar2 [data-tool="${t}"]`)]; // open the tool bar that holds this tool
  if (tb.length && !tb.some(b => b.closest('.grp').dataset.g === S.group)) openGroup(tb[0].closest('.grp').dataset.g, true);
  visible.forEach(i => t === 'edit' ? ensureHints(i) : drawObjs(i));
  if (t === 'edit') status('Edit: click to select, click again to change text, drag to move, Delete to remove. Shift+click or drag a box to select several.');
}
// screen point -> page point (undoes zoom and the page's extra rotation)
function toPt(e, i) {
  const p = S.pages[i], r = V[i].inner.getBoundingClientRect(), a = -p.rot * Math.PI / 180;
  const dx = (e.clientX - r.left - r.width / 2) / S.zoom, dy = (e.clientY - r.top - r.height / 2) / S.zoom;
  return { x: dx * Math.cos(a) - dy * Math.sin(a) + p.w / 2, y: dx * Math.sin(a) + dy * Math.cos(a) + p.h / 2 };
}
let activeEdit = null; // finishes the open text editor
const commitEdit = () => { if (activeEdit) activeEdit(false); };
function editText(i, k) {
  commitEdit();
  const p = S.pages[i], o = p.objs[k], v = V[i], z = S.zoom; if (!v || !o) return; const fresh = !o.text;
  o.editing = true; drawObjs(i);
  const ta = h('textarea', 'ted', v.inner); ta.value = o.text; ta.spellcheck = false;
  Object.assign(ta.style, { left: o.x * z - 4 + 'px', top: (o.y - o.size * 0.95) * z - 4 + 'px', fontSize: o.size * z + 'px', fontFamily: FONTS[o.font], color: o.color });
  const fit = () => { ta.style.width = ta.style.height = '10px'; ta.style.width = Math.max(40, ta.scrollWidth + 14) + 'px'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
  fit(); ta.oninput = fit;
  let fin = false;
  const done = cancel => {
    if (fin) return; fin = true; activeEdit = null; const val = ta.value; ta.remove(); delete o.editing;
    if (!cancel && val !== o.text) { if (!fresh) snap(); o.text = val; S.dirty = true; }
    if (!o.text.trim()) { const kk = p.objs.indexOf(o); if (kk >= 0) p.objs.splice(kk, 1); S.sel = null; }
    drawObjs(i); updateUI();
  };
  activeEdit = done; // closed by a click outside it (see the pointerdown handlers), Esc or Ctrl+Enter, not by blur: blur also fires while the box is still opening
  ta.onkeydown = e => { if (e.key === 'Escape') done(true); else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) done(false); };
  const focus = () => { if (!fin && document.activeElement !== ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } }; // caret at the end, so typing adds to the line instead of wiping it
  const opened = performance.now(); ta.onblur = () => { if (!fin && performance.now() - opened < 400) setTimeout(focus, 0); }; // nothing may take the focus away while the box is opening
  focus(); setTimeout(focus, 0);
}

// ---------- pointer tools ----------
let drag = null, lastDown = null, pending = null, pan = null, dragRaf = 0;
const moveObj = (o, orig, dx, dy) => {
  if (o.t === 'line') { o.x1 = orig.x1 + dx; o.y1 = orig.y1 + dy; o.x2 = orig.x2 + dx; o.y2 = orig.y2 + dy; }
  else if (o.t === 'ink') o.pts = orig.pts.map((v, n) => v + (n % 2 ? dy : dx)); else { o.x = orig.x + dx; o.y = orig.y + dy; }
};
function openItem(i, it) { if (isObj(it)) return openObj(i, it); if (!isLine(it)) return; snap(); const o = makeLine(i, it); drawObjs(i); openObj(i, o); } // PDF text line: make it an object, then edit
function openObj(i, o) { const k = S.pages[i].objs.indexOf(o); if (k < 0) return; if (o.t === 'text') { select(i, k); editText(i, k); } else if (o.t === 'note') editNote(i, o); }
viewer.addEventListener('pointerdown', e => {
  if (e.target.closest('.ted, .forms')) return;
  if (e.button === 1 || (e.button === 0 && S.tool === 'hand')) { commitEdit(); pan = { x: e.clientX, y: e.clientY, l: viewer.scrollLeft, t: viewer.scrollTop }; viewer.classList.add('panning'); e.preventDefault(); return; }
  if (e.button !== 0) return;
  const t = S.tool, picking = t === 'select' || t === 'edit';
  const wrap = e.target.closest('.page'); if (!wrap) { commitEdit(); if (picking && S.sel) setSel(null); return; }
  const i = +wrap.dataset.i, p = S.pages[i], pt = toPt(e, i), col = S.color, w = +S.sw || 1;
  // read what was hit before closing an open text editor: closing redraws the page and can remove an empty text object
  const hd = e.target.closest('.handle'), oe = e.target.closest('.obj'), ht = e.target.closest('.hint'), hit = oe ? p.objs[+oe.dataset.k] : null;
  const hints = V[i].hints, hint = ht && hints ? (ht.dataset.kind === 'line' ? hints.lines : hints.imgs)[+ht.dataset.n] : null, onText = !!e.target.closest('.textLayer span');
  commitEdit(); setCur(i);
  // Text boxes are opened by `pending`, which runs after the mouse button is released (see endPointer).
  // A box opened while the button is still down loses the focus again on release.
  if (picking) {
    const item = hit && p.objs.includes(hit) ? hit : hint, one = selObj();
    if (hd && one) { e.preventDefault(); drag = { i, o: one, mode: 'size', sx: pt.x, sy: pt.y, orig: cl(one), moved: false }; return; }
    if (!item) {
      lastDown = null;
      if (onText) { if (S.sel) setSel(null); return; } // page text: the browser selects it
      e.preventDefault(); const base = e.shiftKey && S.sel && S.sel.pi === i ? S.sel.items.slice() : []; if (!base.length && S.sel) setSel(null);
      drag = { i, mode: 'marq', sx: pt.x, sy: pt.y, x: pt.x, y: pt.y, base }; return; // drag a box around items
    }
    e.preventDefault(); // also keeps the browser from starting a text selection while dragging
    const cur = S.sel && S.sel.pi === i ? S.sel.items : [], had = cur.includes(item);
    if (e.shiftKey || e.ctrlKey || e.metaKey) { setSel(i, had ? cur.filter(x => x !== item) : cur.concat([item])); lastDown = null; return; }
    if (!had) setSel(i, [item]);
    const now = performance.now(), dbl = lastDown && lastDown.item === item && now - lastDown.t < 450; lastDown = { item, t: now };
    if (dbl) { lastDown = null; setSel(i, [item]); pending = () => openItem(i, item); return; }
    drag = { i, mode: 'move', sx: pt.x, sy: pt.y, dx: 0, dy: 0, moved: false, item, had, objs: null, origs: null }; return;
  }
  e.preventDefault();
  if (t === 'text') { pending = () => { snap(); p.objs.push({ t: 'text', x: pt.x, y: pt.y, size: +S.size || 14, color: col, font: S.font, text: '' }); setTool('select'); select(i, p.objs.length - 1); drawObjs(i); editText(i, p.objs.length - 1); }; return; }
  if (t === 'note') { pending = async () => { const txt = await ask('Note text'); if (txt) { snap(); p.objs.push({ t: 'note', x: pt.x - 9, y: pt.y - 9, text: txt }); drawObjs(i); } }; return; }
  const box = extra => ({ t: 'rect', x: pt.x, y: pt.y, w: 0, h: 0, fill: 'none', stroke: 'none', sw: 0, ...extra });
  const o = t === 'draw' ? { t: 'ink', pts: [pt.x, pt.y], stroke: col, sw: w }
    : t === 'line' || t === 'arrow' ? { t: 'line', x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y, stroke: col, sw: w, arrow: t === 'arrow' }
    : t === 'rect' ? box({ stroke: col, sw: w }) : t === 'ellipse' ? box({ t: 'ellipse', stroke: col, sw: w })
    : t === 'highlight' ? box({ fill: '#ffe600', op: 0.4, blend: 1 }) : box({ fill: t === 'blackout' ? '#000000' : '#ffffff' });
  snap(); p.objs.push(o); drawObjs(i); drag = { i, o, mode: 'new', sx: pt.x, sy: pt.y };
});
function dragFrame() { // at most one redraw per frame
  dragRaf = 0; const d = drag; if (!d) return;
  if (d.mode === 'marq') {
    const g = V[d.i].svg; g.querySelectorAll('.marq').forEach(e => e.remove());
    g.append(sv('rect', { x: Math.min(d.sx, d.x), y: Math.min(d.sy, d.y), width: Math.abs(d.x - d.sx), height: Math.abs(d.y - d.sy), class: 'marq' }));
  } else if (d.mode === 'move') { if (d.objs) d.objs.length === 1 ? refreshObj(d.i, d.objs[0]) : drawObjs(d.i); }
  else refreshObj(d.i, d.o);
}
addEventListener('pointermove', e => {
  if (pan) { viewer.scrollLeft = pan.l - (e.clientX - pan.x); viewer.scrollTop = pan.t - (e.clientY - pan.y); return; }
  if (!drag) return;
  const d = drag, { i, o, orig, sx, sy } = d, pt = toPt(e, i); let dx = pt.x - sx, dy = pt.y - sy;
  if (d.mode === 'marq') { d.x = pt.x; d.y = pt.y; }
  else if (d.mode === 'new') {
    if (o.t === 'ink') { // every sampled point of the stroke, not just one per frame
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!evs.length) evs.push(e);
      for (const ce of evs) { const q = toPt(ce, i), n = o.pts.length; if (Math.hypot(q.x - o.pts[n - 2], q.y - o.pts[n - 1]) > 0.6) o.pts.push(q.x, q.y); }
    } else if (o.t === 'line') {
      if (e.shiftKey) { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, len = Math.hypot(dx, dy); dx = len * Math.cos(a); dy = len * Math.sin(a); }
      o.x2 = sx + dx; o.y2 = sy + dy;
    } else {
      if (e.shiftKey) { const m = Math.max(Math.abs(dx), Math.abs(dy)); dx = m * (dx < 0 ? -1 : 1); dy = m * (dy < 0 ? -1 : 1); }
      o.x = Math.min(sx, sx + dx); o.y = Math.min(sy, sy + dy); o.w = Math.abs(dx); o.h = Math.abs(dy);
    }
  } else if (d.mode === 'move') { // everything selected moves together; PDF text and images are turned into objects first
    d.dx = dx; d.dy = dy;
    if (!d.moved) {
      if (Math.abs(dx) + Math.abs(dy) < 2) return; d.moved = true; snap();
      const ready = () => { if (drag !== d || !S.sel) return; d.objs = selObjs(); d.origs = d.objs.map(cl); d.objs.forEach((x, n) => moveObj(x, d.origs[n], d.dx, d.dy)); dragFrame(); };
      const sel = S.sel, pi = sel.pi;
      if (sel.items.some(it => !isObj(it) && !isLine(it))) materialize().catch(fail).then(ready); // an image has to be cut out of the page first
      else { if (!sel.items.every(isObj)) { sel.items = sel.items.map(it => isObj(it) ? it : makeLine(pi, it)); drawObjs(pi); } ready(); return; }
    }
    if (d.origs) d.objs.forEach((x, n) => moveObj(x, d.origs[n], dx, dy));
  } else {
    if (!d.moved) { if (Math.abs(dx) + Math.abs(dy) < 1) return; snap(); d.moved = true; }
    if (o.t === 'line') { o.x2 = orig.x2 + dx; o.y2 = orig.y2 + dy; }
    else if (o.t === 'text') { o.size = Math.max(4, Math.round((orig.size + dy * 0.5) * 2) / 2); $('#size').value = o.size; }
    else if (o.t === 'image') { o.w = Math.max(8, orig.w + dx); o.h = o.w * orig.h / orig.w; }
    else { o.w = Math.max(2, orig.w + dx); o.h = Math.max(2, orig.h + dy); }
  }
  if (!dragRaf) dragRaf = requestAnimationFrame(dragFrame);
});
function endPointer(cancelled) {
  if (pan) { pan = null; viewer.classList.remove('panning'); }
  if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
  if (drag) { const i = drag.i; drag = null; drawObjs(i); }
  const f = pending; pending = null; if (f && !cancelled) setTimeout(f, 0);
}
addEventListener('pointerup', () => {
  const d = drag;
  if (d && d.mode === 'new') {
    const o = d.o, p = S.pages[d.i];
    const tiny = o.t === 'ink' ? o.pts.length < 6 : o.t === 'line' ? Math.hypot(o.x2 - o.x1, o.y2 - o.y1) < 3 : o.w < 3 || o.h < 3;
    if (tiny) { p.objs.splice(p.objs.indexOf(o), 1); S.undo.pop(); updateUI(); }
  }
  if (d && d.mode === 'marq') { // select what the box touches (an image must be inside it, so a page background is not caught)
    const x0 = Math.min(d.sx, d.x), x1 = Math.max(d.sx, d.x), y0 = Math.min(d.sy, d.y), y1 = Math.max(d.sy, d.y), p = S.pages[d.i], v = V[d.i];
    if (x1 - x0 > 2 || y1 - y0 > 2) {
      const touch = b => b && b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0, inside = b => b.x >= x0 && b.x + b.w <= x1 && b.y >= y0 && b.y + b.h <= y1;
      const items = p.objs.filter(o => !o.key && touch(itemBox(d.i, o)));
      if (S.tool === 'edit' && v.hints) {
        items.push(...v.hints.lines.filter(L => !isDone(p, doneKey('t', L)) && touch(lineBox(L))));
        items.push(...v.hints.imgs.filter(B => !isDone(p, doneKey('i', B)) && inside(B)));
      }
      drag = null; drawObjs(d.i); setSel(d.i, [...new Set(d.base.concat(items))]);
    }
  }
  // Edit tool: a click on text that was already selected opens it for typing
  if (d && d.mode === 'move' && !d.moved && d.had && S.tool === 'edit' && S.sel && S.sel.items.length === 1 && (d.item.t === 'text' || isLine(d.item))) pending = () => openItem(d.i, d.item);
  endPointer(false);
});
addEventListener('pointercancel', () => endPointer(true));
async function editNote(i, o) { const txt = await ask('Note text', o.text); if (txt != null && txt !== o.text) { snap(); o.text = txt; drawObjs(i); } }
// a click anywhere outside the page area (toolbar, thumbnails) also finishes the open text editor; the viewer handler above does its own
addEventListener('pointerdown', e => { if (!e.target.closest('#viewer')) commitEdit(); }, true);
function deleteSel() { // objects are removed; PDF text and images are covered
  const sel = S.sel; if (!sel) return; commitEdit(); snap(); const p = S.pages[sel.pi];
  for (const it of sel.items) { if (!isObj(it)) coverHint(sel.pi, it); else { const k = p.objs.indexOf(it); if (k >= 0) p.objs.splice(k, 1); } }
  S.sel = null; drawObjs(sel.pi); status(`Deleted ${sel.items.length} item(s). Ctrl+Z brings them back.`);
}
// selected page text -> highlight boxes
function highlightSelection() {
  const s = getSelection(); if (!s || s.isCollapsed || !viewer.contains(s.anchorNode)) return false;
  const rects = [...s.getRangeAt(0).getClientRects()].filter(r => r.width > 1 && r.height > 1); if (!rects.length) return false;
  snap(); const touched = new Set(); let last = null;
  for (const r of rects) {
    const i = V.findIndex(v => { const b = v.wrap.getBoundingClientRect(); return r.top + r.height / 2 >= b.top && r.top + r.height / 2 <= b.bottom; }); if (i < 0) continue;
    if (last && last.i === i && Math.abs(last.r.top - r.top) < 2 && r.left >= last.r.left - 1 && r.right <= last.r.right + 1) continue; // nested duplicate
    const a = toPt({ clientX: r.left, clientY: r.top }, i), b = toPt({ clientX: r.right, clientY: r.bottom }, i);
    S.pages[i].objs.push({ t: 'rect', x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y), fill: '#ffe600', stroke: 'none', sw: 0, op: 0.4, blend: 1 });
    touched.add(i); last = { i, r };
  }
  s.removeAllRanges(); touched.forEach(drawObjs); return true;
}

// ---------- forms ----------
async function renderForms(i, v, pg) {
  const p = S.pages[i], src = S.sources[p.src], z = S.zoom, vp = pg.getViewport({ scale: 1 }), an = await pg.getAnnotations();
  if (V[i] !== v) return; v.forms.replaceChildren();
  for (const a of an) {
    if (a.subtype !== 'Widget' || !a.fieldName || a.readOnly || a.hidden || a.pushButton || a.fieldType === 'Sig') continue;
    const r = vp.convertToViewportRectangle(a.rect), name = a.fieldName, cur = src.form[name], fv = Array.isArray(a.fieldValue) ? a.fieldValue[0] : a.fieldValue;
    const set = val => { snap(); src.form[name] = val; };
    let e;
    if (a.fieldType === 'Tx') { e = document.createElement(a.multiLine ? 'textarea' : 'input'); e.value = cur != null ? cur : fv || ''; e.onchange = () => set(e.value); }
    else if (a.checkBox) { e = document.createElement('input'); e.type = 'checkbox'; e.checked = cur != null ? cur : !!fv && fv !== 'Off'; e.onchange = () => set(e.checked); }
    else if (a.radioButton) { e = document.createElement('input'); e.type = 'radio'; e.name = 'pk' + p.src + name; e.checked = (cur != null ? cur : fv) === a.buttonValue; e.onchange = () => { if (e.checked) set(a.buttonValue); }; }
    else if (a.fieldType === 'Ch') {
      e = document.createElement('select'); e.add(new Option('', ''));
      for (const op of a.options || []) e.add(new Option(op.displayValue, op.exportValue)); e.value = cur != null ? cur : fv || ''; e.onchange = () => set(e.value);
    } else continue;
    const hh = Math.abs(r[3] - r[1]);
    Object.assign(e.style, { left: Math.min(r[0], r[2]) / p.w * 100 + '%', top: Math.min(r[1], r[3]) / p.h * 100 + '%', width: Math.abs(r[2] - r[0]) / p.w * 100 + '%', height: hh / p.h * 100 + '%', fontSize: `calc(var(--scale-factor) * ${Math.min(hh * 0.65, 11).toFixed(2)}px)` });
    v.forms.append(e);
  }
}
function applyForm(doc, src, font) {
  const L = PDFLib, form = doc.getForm();
  for (const [name, val] of Object.entries(src.form)) try {
    const f = form.getField(name);
    if (f instanceof L.PDFTextField) f.setText(val || ''); else if (f instanceof L.PDFCheckBox) val ? f.check() : f.uncheck();
    else if (f instanceof L.PDFRadioGroup) f.select(val); else if (f instanceof L.PDFDropdown || f instanceof L.PDFOptionList) val ? f.select(val) : f.clear();
  } catch (e) { console.warn('Form field ' + name, e); }
  form.updateFieldAppearances(font);
}

// ---------- writing the PDF ----------
async function buildPdf(idxs) {
  commitEdit();
  const L = PDFLib; idxs = idxs || S.pages.map((_, i) => i);
  const used = [...new Set(idxs.map(i => S.pages[i].src).filter(s => s != null))];
  // untouched page order of a single file: edit that file in place, so forms, bookmarks and links survive
  const identity = used.length === 1 && idxs.length === S.sources[used[0]].pdf.numPages && idxs.every((i, k) => S.pages[i].src === used[0] && S.pages[i].n === k + 1);
  const docs = {};
  for (const s of used) {
    const src = S.sources[s], d = docs[s] = await L.PDFDocument.load(src.bytes);
    if (Object.keys(src.form).length) { d.registerFontkit(fontkit); applyForm(d, src, await d.embedFont(fontBytes.sans, { subset: true })); if (!identity) d.getForm().flatten(); }
  }
  let out, outPages = [];
  if (identity) { out = docs[used[0]]; outPages = out.getPages(); }
  else {
    out = await L.PDFDocument.create(); const copied = {};
    for (const s of used) { const ns = [...new Set(idxs.filter(i => S.pages[i].src === s).map(i => S.pages[i].n - 1))], cp = await out.copyPages(docs[s], ns); copied[s] = new Map(ns.map((n, k) => [n, cp[k]])); }
    for (const i of idxs) { const p = S.pages[i]; outPages.push(p.src == null ? out.addPage([p.w, p.h]) : out.addPage(copied[p.src].get(p.n - 1))); }
  }
  out.registerFontkit(fontkit);
  const fonts = {}, imgs = new Map();
  const font = async k => fonts[k] || (fonts[k] = await out.embedFont(fontBytes[k], { subset: true }));
  const col = hex => { const n = parseInt(hex.slice(1), 16); return L.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
  for (let k = 0; k < idxs.length; k++) {
    const p = S.pages[idxs[k]], page = outPages[k], H = p.h;
    page.setRotation(L.degrees((p.base + p.rot) % 360));
    const ocr = p.ocr.filter(l => !isDone(p, doneKey('t', l)));
    if (!p.objs.length && !ocr.length) continue;
    // draw in a plain y-up space the size of the page as shown, whatever the page's own rotation or origin
    const M = mul(inv(p.src != null ? p.vt : [1, 0, 0, -1, 0, H]), [1, 0, 0, -1, 0, H]);
    page.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(...M));
    for (const l of ocr) { const f = await font('sans'), w1 = f.widthOfTextAtSize(l.text, 1); if (w1 > 0) page.drawText(l.text, { x: l.x, y: H - l.y, size: l.w / w1, font: f, opacity: 0 }); }
    for (const o of p.objs) {
      const shape = { color: o.fill && o.fill !== 'none' ? col(o.fill) : undefined, borderColor: o.stroke && o.stroke !== 'none' ? col(o.stroke) : undefined, borderWidth: o.stroke && o.stroke !== 'none' ? o.sw : 0, opacity: o.op == null ? 1 : o.op, borderOpacity: o.op == null ? 1 : o.op, blendMode: o.blend ? L.BlendMode.Multiply : undefined };
      if (o.t === 'rect') page.drawRectangle({ x: o.x, y: H - o.y - o.h, width: o.w, height: o.h, ...shape });
      else if (o.t === 'ellipse') page.drawEllipse({ x: o.x + o.w / 2, y: H - o.y - o.h / 2, xScale: o.w / 2, yScale: o.h / 2, ...shape });
      else if (o.t === 'line') {
        const ln = (x1, y1, x2, y2) => page.drawLine({ start: { x: x1, y: H - y1 }, end: { x: x2, y: H - y2 }, thickness: o.sw, color: col(o.stroke), lineCap: L.LineCapStyle.Round });
        ln(o.x1, o.y1, o.x2, o.y2); if (o.arrow) for (const a of arrowHead(o)) ln(a[0], a[1], o.x2, o.y2);
      }
      else if (o.t === 'ink') page.drawSvgPath(pathD(o.pts), { x: 0, y: H, borderColor: col(o.stroke), borderWidth: o.sw, borderLineCap: L.LineCapStyle.Round });
      else if (o.t === 'image') {
        let im = imgs.get(o.src);
        if (!im) { const bytes = b64(o.src.slice(o.src.indexOf(',') + 1)); im = o.src.startsWith('data:image/jpeg') ? await out.embedJpg(bytes) : await out.embedPng(bytes); imgs.set(o.src, im); }
        page.drawImage(im, { x: o.x, y: H - o.y - o.h, width: o.w, height: o.h });
      }
      else if (o.t === 'text') page.drawText(o.text, { x: o.x, y: H - o.y, size: o.size, font: await font(o.font), color: col(o.color), lineHeight: o.size * 1.2 });
    }
    page.pushOperators(L.popGraphicsState());
    for (const o of p.objs) if (o.t === 'note') { // a real sticky-note annotation
      const [x, y] = apply(M, o.x, H - o.y);
      page.node.addAnnot(out.context.register(out.context.obj({ Type: 'Annot', Subtype: 'Text', Rect: [x, y - 18, x + 18, y], Contents: L.PDFHexString.fromText(o.text), Name: 'Comment', C: [1, 0.83, 0.23], F: 4 })));
    }
  }
  return out.save();
}
function download(data, name, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
const baseName = () => S.name.replace(/\.pdf$/i, '');
async function save() {
  if (!S.pages.length) return; status('Saving…');
  try {
    const bytes = await buildPdf(), name = baseName() + '-edited.pdf';
    let picked = false;
    if (window.showSaveFilePicker) try {
      const fh = await showSaveFilePicker({ suggestedName: name, types: [{ description: 'PDF', accept: { 'application/pdf': ['.pdf'] } }] });
      const w = await fh.createWritable(); await w.write(bytes); await w.close(); picked = true;
    } catch (e) { if (e.name === 'AbortError') return status('Save cancelled'); }
    if (!picked) download(bytes, name, 'application/pdf');
    S.dirty = false; updateUI(); status('Saved ' + name);
  } catch (e) { fail(e); }
}
async function extractPages() { const idx = pagesSel(); if (!idx.length) return; try { download(await buildPdf(idx), `${baseName()}-pages.pdf`, 'application/pdf'); status(`Extracted ${idx.length} page(s)`); } catch (e) { fail(e); } }
async function exportPng() {
  const idx = pagesSel(); if (!idx.length) return; status('Exporting…');
  try {
    const pdf = await pdfjsLib.getDocument({ data: await buildPdf(idx), isEvalSupported: false }).promise;
    for (let n = 1; n <= pdf.numPages; n++) {
      const pg = await pdf.getPage(n), vp = pg.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      download(await new Promise(r => c.toBlob(r, 'image/png')), `${baseName()}-p${idx[n - 1] + 1}.png`, 'image/png');
    }
    status(`Exported ${idx.length} PNG file(s)`);
  } catch (e) { fail(e); }
}
async function printImages() { // desktop program: it has no built-in PDF viewer to print from, so the pages are printed as pictures
  const pdf = await pdfjsLib.getDocument({ data: await buildPdf(), isEvalSupported: false }).promise; let html = '';
  for (let n = 1; n <= pdf.numPages; n++) {
    const pg = await pdf.getPage(n), vp = pg.getViewport({ scale: 2.5 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; html += `<img src="${c.toDataURL('image/jpeg', 0.92)}">`; status(`Preparing print… ${n} / ${pdf.numPages}`);
  }
  document.querySelectorAll('iframe.pr').forEach(f => f.remove());
  const f = h('iframe', 'pr', document.body); f.style.cssText = 'position:fixed;width:0;height:0;border:0';
  f.srcdoc = `<style>@page{margin:0}body{margin:0}img{display:block;width:100%;page-break-after:always}</style>${html}`;
  f.onload = () => setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); status('Print dialog opened'); }, 300);
}
async function printDoc() {
  if (!S.pages.length) return; status('Preparing print…');
  try {
    if (DESKTOP) return await printImages();
    const url = URL.createObjectURL(new Blob([await buildPdf()], { type: 'application/pdf' }));
    document.querySelectorAll('iframe.pr').forEach(f => f.remove());
    const f = h('iframe', 'pr', document.body); f.style.cssText = 'position:fixed;width:0;height:0;border:0'; f.src = url;
    f.onload = () => setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { window.open(url); } }, 300);
    status('Print dialog opened');
  } catch (e) { fail(e); }
}

// ---------- page tools ----------
function rotate(d) { const idx = pagesSel(); if (!idx.length) return; snap(); idx.forEach(i => S.pages[i].rot = (S.pages[i].rot + d + 360) % 360); build(viewer.scrollTop); }
function delPages() { const idx = pagesSel(); if (!idx.length) return; snap(); S.pages = S.pages.filter((_, i) => !idx.includes(i)); S.selPages.clear(); S.sel = null; build(); }
function blankPage() { const c = S.pages[S.cur]; snap(); S.pages.splice(S.pages.length ? S.cur + 1 : 0, 0, { src: null, n: 0, w: c ? c.w : 595.28, h: c ? c.h : 841.89, vt: null, base: 0, rot: 0, objs: [], ocr: [] }); S.cur = Math.min(S.cur + 1, S.pages.length - 1); build(); }
thumbs.addEventListener('click', e => {
  const t = e.target.closest('.thumb'); if (!t) return; const i = +t.dataset.i;
  if (e.shiftKey) { S.selPages.clear(); for (let k = Math.min(i, S.cur); k <= Math.max(i, S.cur); k++) S.selPages.add(k); updateUI(); return; }
  if (e.ctrlKey || e.metaKey) S.selPages.has(i) ? S.selPages.delete(i) : S.selPages.add(i); else { S.selPages.clear(); S.selPages.add(i); }
  goPage(i); updateUI();
});
thumbs.addEventListener('dragstart', e => { const t = e.target.closest('.thumb'); if (!t) return; const i = +t.dataset.i; if (!S.selPages.has(i)) { S.selPages.clear(); S.selPages.add(i); updateUI(); } e.dataTransfer.setData('text/plain', 'pk'); e.dataTransfer.effectAllowed = 'move'; });
thumbs.addEventListener('dragover', e => { const t = e.target.closest('.thumb'); if (!t) return; e.preventDefault(); thumbs.querySelectorAll('.over').forEach(x => x.classList.remove('over')); t.classList.add('over'); });
thumbs.addEventListener('drop', e => {
  const t = e.target.closest('.thumb'); thumbs.querySelectorAll('.over').forEach(x => x.classList.remove('over'));
  if (!t || e.dataTransfer.files.length) return; e.preventDefault(); e.stopPropagation();
  const target = S.pages[+t.dataset.i], mv = pagesSel().map(k => S.pages[k]); if (mv.includes(target)) return;
  snap(); const rest = S.pages.filter(p => !mv.includes(p)); rest.splice(rest.indexOf(target), 0, ...mv);
  S.pages = rest; S.selPages = new Set(mv.map(p => rest.indexOf(p))); S.cur = rest.indexOf(mv[0]); S.sel = null; build();
});

// ---------- search ----------
async function search(next) {
  const q = $('#q').value.trim();
  if (q !== S.q) {
    S.q = q; S.hits = []; S.hit = -1; const ql = q.toLowerCase();
    if (q) for (let i = 0; i < S.pages.length; i++) for (const L of await getLines(S.pages[i])) {
      const t = L.text.toLowerCase(); let k, from = 0;
      while ((k = t.indexOf(ql, from)) >= 0) { S.hits.push({ pi: i, x: L.x + L.w * k / t.length, y: L.y - L.size * 0.88, w: L.w * ql.length / t.length, h: L.size * 1.15 }); from = k + ql.length; }
    }
  }
  if (S.hits.length) { S.hit = (S.hit + (next < 0 ? -1 : 1) + S.hits.length) % S.hits.length; const ht = S.hits[S.hit]; setCur(ht.pi); viewer.scrollTop = V[ht.pi].wrap.offsetTop + ht.y * S.zoom - viewer.clientHeight / 3; }
  $('#qinfo').textContent = q ? (S.hits.length ? `${S.hit + 1} / ${S.hits.length}` : 'none') : '';
  visible.forEach(drawObjs);
}

// ---------- images, signature, OCR ----------
function placeImage(src, maxW) {
  const p = S.pages[S.cur]; if (!p) return; const im = new Image();
  im.onload = () => {
    if (!/^data:image\/(png|jpeg)/.test(src)) { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); src = c.toDataURL('image/png'); }
    const o = selObj(), w = Math.min(maxW || im.naturalWidth * 0.75, p.w * 0.6), hh = w * im.naturalHeight / im.naturalWidth;
    snap();
    if (o && o.t === 'image' && !maxW) { o.src = src; o.h = o.w * im.naturalHeight / im.naturalWidth; drawObjs(S.sel.pi); return; } // replace the selected image
    p.objs.push({ t: 'image', x: (p.w - w) / 2, y: (p.h - hh) / 2, w, h: hh, src }); setTool('select'); select(S.cur, p.objs.length - 1);
  };
  im.onerror = () => fail(new Error('Could not read that image')); im.src = src;
}
const readImage = (f, maxW) => { const r = new FileReader(); r.onload = () => placeImage(r.result, maxW); r.readAsDataURL(f); };
const pad = $('#signPad'), pctx = pad.getContext('2d'); let signing = false, signFor = 0;
const padPt = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * pad.width / r.width, (e.clientY - r.top) * pad.height / r.height]; };
pad.addEventListener('pointerdown', e => { signing = true; pad.setPointerCapture(e.pointerId); Object.assign(pctx, { lineWidth: 2.6, lineCap: 'round', lineJoin: 'round', strokeStyle: '#10214f' }); pctx.beginPath(); pctx.moveTo(...padPt(e)); });
pad.addEventListener('pointermove', e => { if (signing) { pctx.lineTo(...padPt(e)); pctx.stroke(); } });
pad.addEventListener('pointerup', () => signing = false);
function placeSignature() {
  const d = pctx.getImageData(0, 0, pad.width, pad.height).data; let x0 = pad.width, y0 = pad.height, x1 = -1, y1 = -1;
  for (let y = 0; y < pad.height; y++) for (let x = 0; x < pad.width; x++) if (d[(y * pad.width + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return status('Draw a signature first', true);
  const c = document.createElement('canvas'); c.width = x1 - x0 + 9; c.height = y1 - y0 + 9; c.getContext('2d').drawImage(pad, 4 - x0, 4 - y0);
  $('#signDlg').close(); placeImage(c.toDataURL('image/png'), 170);
}
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.head.append(s); });
async function runOcr() {
  const idx = pagesSel().filter(i => S.pages[i].src != null); if (!idx.length) return;
  try {
    status(DESKTOP ? 'OCR: loading the engine…' : 'OCR: loading the engine (needs internet the first time)…');
    if (!window.Tesseract) await loadScript('lib/tesseract.min.js');
    let pageNo = 0;
    const worker = await Tesseract.createWorker($('#ocrLang').value, 1, { ...OCR_LOCAL, logger: m => { if (m.status === 'recognizing text') status(`OCR page ${pageNo}: ${Math.round(m.progress * 100)}%`); } });
    snap(); let total = 0;
    for (const i of idx) {
      const p = S.pages[i], pg = await pageProxy(p), s = Math.min(3, 3000 / Math.max(p.w, p.h)), c = document.createElement('canvas'); pageNo = i + 1;
      c.width = Math.round(p.w * s); c.height = Math.round(p.h * s);
      await pg.render({ canvasContext: c.getContext('2d'), viewport: pg.getViewport({ scale: c.width / p.w }) }).promise;
      const { data } = await worker.recognize(c);
      p.ocr = (data.lines || []).filter(l => l.text.trim() && l.confidence > 30).map(l => { const b = l.bbox, hh = (b.y1 - b.y0) / s; return { x: b.x0 / s, y: b.y1 / s - hh * 0.22, w: (b.x1 - b.x0) / s, size: hh * 0.95, text: l.text.trim(), font: 'sans' }; });
      total += p.ocr.length; if (V[i]) V[i].hints = null;
    }
    await worker.terminate(); S.q = null;
    status(`OCR found ${total} line(s). They are searchable, saved as hidden text, and editable with Edit content.`);
    if (S.tool === 'edit') setTool('edit');
  } catch (e) { fail(e); }
}

// ---------- workspace: tabs, tool bars, panes ----------
const GROUPS = [
  { g: 'edit', name: 'Edit PDF', icon: 'edit', color: '#d6408f', tool: 'edit' },
  { g: 'comment', name: 'Comment', icon: 'note', color: '#e0a100' },
  { g: 'organize', name: 'Organize Pages', icon: 'pages', color: '#3fa45b' },
  { g: 'fill', name: 'Fill & Sign', icon: 'sign', color: '#7a56c2' },
  { g: 'scan', name: 'Enhance Scans', icon: 'ocr', color: '#2c9c8f' },
  { g: 'combine', name: 'Combine Files', icon: 'insert', color: '#3d7fe0' },
];
S.group = '';
function setView(v) {
  if (v === 'doc' && !S.pages.length) v = 'home';
  document.body.dataset.view = v; $('#tabHome').classList.toggle('on', v === 'home'); $('#tabTools').classList.toggle('on', v === 'tools'); $('#tabDoc').classList.toggle('on', v === 'doc');
}
function openGroup(g, keepTool) {
  commitEdit();
  if (g === 'combine') { g = 'organize'; $(S.pages.length ? '#fInsert' : '#fOpen').click(); }
  const G = GROUPS.find(x => x.g === g); S.group = G ? g : ''; document.body.dataset.g = S.group; $('#bar2').hidden = !G; $('#gname').textContent = G ? G.name : '';
  document.querySelectorAll('[data-open]').forEach(b => b.classList.toggle('on', b.dataset.open === S.group));
  if (g === 'organize') document.body.classList.add('nav-open');
  if (G) setView('doc');
  if (!keepTool) setTool(G && G.tool ? G.tool : 'select');
}
$('#rpList').innerHTML = $('#tcGrid').innerHTML = GROUPS.map(G => `<button data-open="${G.g}"><i style="background:${G.color}"><svg viewBox="0 0 24 24">${ICONS[G.icon]}</svg></i><span>${G.name}</span></button>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openGroup(b.dataset.open); });
$('#rpSearch').oninput = e => { const q = e.target.value.toLowerCase(); $('#rpList').querySelectorAll('button').forEach(b => b.hidden = !b.textContent.toLowerCase().includes(q)); };

// ---------- clipboard for objects ----------
let clip = null, lastNudge = 0;
const isTyping = t => /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
function pasteObjs(list) {
  const p = S.pages[S.cur]; if (!p || !list || !list.length) return; commitEdit(); snap();
  const out = list.map(src => { const o = cl(src); moveObj(o, src, 12, 12); delete o.key; delete o.editing; p.objs.push(o); return o; }); clip = out.map(cl); // the next paste steps on again
  if (S.tool !== 'select' && S.tool !== 'edit') setTool('select'); drawObjs(S.cur); setSel(S.cur, out);
}
const copySel = e => { const os = selObjs(); if (!os.length || isTyping(e.target) || !getSelection().isCollapsed) return false; clip = os.map(cl); e.clipboardData.setData('text/plain', os.map(o => o.text || '').join('\n')); e.preventDefault(); return true; };
addEventListener('copy', e => { if (copySel(e)) status('Copied'); });
addEventListener('cut', e => { if (copySel(e)) deleteSel(); });
addEventListener('paste', e => {
  if (isTyping(e.target) || !S.pages.length) return;
  const f = [...(e.clipboardData ? e.clipboardData.files : [])].find(f => /^image\//.test(f.type));
  if (f) { e.preventDefault(); setSel(null); readImage(f, 0); } else if (clip) { e.preventDefault(); pasteObjs(clip); }
});

// ---------- wiring ----------
const on = (id, fn) => $('#' + id).addEventListener('click', fn);
on('open', () => $('#fOpen').click()); on('open2', () => $('#fOpen').click()); on('save', save); on('print', printDoc);
on('undo', undo); on('redo', redo); on('zin', () => setZoom(S.zoom * 1.2)); on('zout', () => setZoom(S.zoom / 1.2));
on('fit', fitWidth);
$('#zsel').onchange = e => { const v = e.target.value; if (v === 'fitw') fitWidth(); else if (v === 'fitp') fitPage(); else if (v) setZoom(v / 100); e.target.value = ''; };
on('tabHome', () => setView('home')); on('tabTools', () => setView('tools')); on('tabDoc', () => setView('doc'));
on('navThumbs', () => document.body.classList.toggle('nav-open')); on('rpToggle', () => document.body.classList.toggle('rp-closed'));
on('gclose', () => openGroup(null)); on('sign2', () => $('#sign').click());
on('help', () => $('#helpDlg').showModal()); on('helpClose', () => $('#helpDlg').close());
on('prev', () => goPage(S.cur - 1)); on('next', () => goPage(S.cur + 1)); on('find', () => search(1));
on('insert', () => $('#fInsert').click()); on('blank', blankPage); on('rotl', () => rotate(-90)); on('rotr', () => rotate(90));
on('del', delPages); on('extract', extractPages); on('png', exportPng); on('ocr', runOcr);
on('addImg', () => { if (S.pages.length) { signFor = 0; $('#fImg').click(); } });
on('sign', () => { if (S.pages.length) { pctx.clearRect(0, 0, pad.width, pad.height); $('#signDlg').showModal(); } });
on('signClear', () => pctx.clearRect(0, 0, pad.width, pad.height)); on('signCancel', () => $('#signDlg').close()); on('signOk', placeSignature);
on('signUpload', () => { signFor = 170; $('#signDlg').close(); $('#fImg').click(); });
$('#fOpen').onchange = e => { if (e.target.files[0]) openFile(e.target.files[0]); e.target.value = ''; };
$('#fInsert').onchange = e => { if (e.target.files.length) insertFiles([...e.target.files]); e.target.value = ''; };
$('#fImg').onchange = e => { if (e.target.files[0]) readImage(e.target.files[0], signFor); e.target.value = ''; };
$('#pnum').onchange = e => goPage(+e.target.value - 1);
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') search(e.shiftKey ? -1 : 1); });
let qTimer = 0; $('#q').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(() => search(1), 300); }); // results while typing
document.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => { if (b.dataset.tool === 'highlight' && highlightSelection()) return; setTool(b.dataset.tool); }));
for (const id of ['color', 'sw', 'size', 'font']) $('#' + id).addEventListener('change', e => {
  S[id] = e.target.value; savePrefs(); const o = selObj(); if (!o) return; snap();
  if (id === 'color') { if (o.t === 'text') o.color = S.color; else if (o.stroke && o.stroke !== 'none') o.stroke = S.color; else if (o.fill && o.fill !== 'none') o.fill = S.color; }
  if (id === 'sw' && o.sw) o.sw = +S.sw || 1; if (id === 'size' && o.t === 'text') o.size = +S.size || 14; if (id === 'font' && o.t === 'text') o.font = S.font;
  drawObjs(S.sel.pi);
});
const TOOL_KEYS = { v: 'select', h: 'hand', e: 'edit', t: 'text', u: 'highlight', n: 'note', d: 'draw', r: 'rect', o: 'ellipse', l: 'line', a: 'arrow', w: 'whiteout', b: 'blackout' };
document.querySelectorAll('[data-tool]').forEach(b => { const k = Object.keys(TOOL_KEYS).find(k => TOOL_KEYS[k] === b.dataset.tool); if (k) b.title += ` (${k.toUpperCase()})`; });
addEventListener('keydown', e => {
  const typing = isTyping(e.target), mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), o = selObj();
  if ($('dialog[open]')) return;
  if (mod && k === 'o') { e.preventDefault(); $('#fOpen').click(); } else if (mod && k === 's') { e.preventDefault(); save(); }
  else if (mod && k === 'p') { e.preventDefault(); printDoc(); }
  else if (mod && k === 'f') { e.preventDefault(); setView('doc'); $('#q').focus(); $('#q').select(); }
  else if (mod && (k === '=' || k === '+')) { e.preventDefault(); setZoom(S.zoom * 1.2); } else if (mod && k === '-') { e.preventDefault(); setZoom(S.zoom / 1.2); }
  else if (mod && k === '0') { e.preventDefault(); fitWidth(); }
  else if (typing) return;
  else if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } else if (mod && k === 'y') { e.preventDefault(); redo(); }
  else if (mod && k === 'd') { e.preventDefault(); pasteObjs(selObjs()); }
  else if (mod && k === 'a') { e.preventDefault(); selectAll(); }
  else if (mod || e.altKey) return;
  else if ((k === 'delete' || k === 'backspace') && S.sel) { e.preventDefault(); deleteSel(); }
  else if (k === 'escape') { if (S.sel) setSel(null); else if (S.tool !== 'select') setTool('select'); else if (S.group) openGroup(null); }
  else if ((k === 'enter' || k === 'f2') && S.sel && S.sel.items.length === 1) { e.preventDefault(); openItem(S.sel.pi, S.sel.items[0]); }
  else if (k.startsWith('arrow') && S.sel) { // nudge everything selected; one undo step per burst
    e.preventDefault(); const n = e.shiftKey ? 10 : 1, now = performance.now(); if (now - lastNudge > 800) snap(); lastNudge = now;
    const dx = k === 'arrowleft' ? -n : k === 'arrowright' ? n : 0, dy = k === 'arrowup' ? -n : k === 'arrowdown' ? n : 0;
    materialize().catch(fail).then(() => { if (!S.sel) return; selObjs().forEach(x => moveObj(x, cl(x), dx, dy)); drawObjs(S.sel.pi); });
  }
  else if ((k === ']' || k === '[') && o) { snap(); const a = S.pages[S.sel.pi].objs; a.splice(a.indexOf(o), 1); k === ']' ? a.push(o) : a.unshift(o); drawObjs(S.sel.pi); }
  else if (k === 'pagedown') { e.preventDefault(); goPage(S.cur + 1); } else if (k === 'pageup') { e.preventDefault(); goPage(S.cur - 1); }
  else if (k === 'home') { e.preventDefault(); goPage(0); } else if (k === 'end') { e.preventDefault(); goPage(S.pages.length - 1); }
  else if (k === '?' || k === 'f1') { e.preventDefault(); $('#helpDlg').showModal(); }
  else if (k === 'i' && S.pages.length) $('#addImg').click(); else if (k === 's' && S.pages.length) $('#sign').click();
  else if (TOOL_KEYS[k] && S.pages.length) setTool(TOOL_KEYS[k]);
});
addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); document.body.classList.add('drop'); } });
addEventListener('dragleave', () => document.body.classList.remove('drop'));
addEventListener('drop', e => {
  document.body.classList.remove('drop'); const f = [...e.dataTransfer.files]; if (!f.length) return; e.preventDefault();
  if (/^image\//.test(f[0].type)) readImage(f[0], 0); else if (S.pages.length && e.target.closest('aside')) insertFiles(f); else openFile(f[0]);
});
addEventListener('beforeunload', e => { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });
setTool('select'); setView('home'); updateUI();
if (DESKTOP) {
  [...$('#ocrLang').options].forEach(o => { if (!/^(eng|tur|eng\+tur)$/.test(o.value)) o.remove(); }); // only the bundled languages
  $('#ocr').title = 'Recognise text on the selected pages (works offline)';
  window.desktop.onOpenFile((name, bytes) => openFile({ name, arrayBuffer: async () => bytes })); // "Open with PaperKit"
  window.desktop.ready();
}
window.PK = { S, openBytes, buildPdf, setTool, search, setSel, selectAll, deleteSel }; // for the console and tests
})();

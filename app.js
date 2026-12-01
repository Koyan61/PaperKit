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
  png: P('M12 3v11 M8 10l4 4 4-4 M4 18v3h16v-3'), up2: P('M7 14l5-5 5 5'), list: P('M9 6h11 M9 12h11 M9 18h11 M4.5 6h.01 M4.5 12h.01 M4.5 18h.01'), dn2: P('M7 10l5 5 5-5'), up: P('M12 19V5 M6 11l6-6 6 6'), down: P('M12 5v14 M6 13l6 6 6-6'),
  home: P('M3 11l9-8 9 8 M5 10v10h5v-6h4v6h5V10'), tools: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  help: '<circle cx="12" cy="12" r="9"/>' + P('M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7 M12 17v.2'),
  hand: P('M8 13V6a1.5 1.5 0 0 1 3 0v5 M11 11V4.5a1.5 1.5 0 0 1 3 0V11 M14 11V6.5a1.5 1.5 0 0 1 3 0V15c0 3.5-2.5 6-6 6-3 0-4.5-1.5-6-4l-2-3.5a1.4 1.4 0 0 1 2.4-1.4L8 14'),
  pages: '<rect x="5" y="3" width="10" height="13" rx="1"/>' + P('M9 19v2h10V8h-2'),
  moon: P('M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'), sun: '<circle cx="12" cy="12" r="4"/>' + P('M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5'),
  gear: P('M12 2.6l8.1 4.7v9.4L12 21.4l-8.1-4.7V7.3z') + '<circle cx="12" cy="12" r="3.2"/>', // a hex nut, the usual settings sign
  cut: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/>' + P('M8 16L18 4 M16 16L6 4'),
  copy: '<rect x="9" y="9" width="11" height="11" rx="1.5"/>' + P('M5 15V5a1 1 0 0 1 1-1h9'), dup: '<rect x="4" y="4" width="11" height="11" rx="1.5"/><rect x="9" y="9" width="11" height="11" rx="1.5"/>',
  paste: '<rect x="5" y="5" width="14" height="16" rx="1.5"/>' + P('M9 5V3h6v2 M9 11h6 M9 15h6'),
  front: '<rect x="4" y="4" width="11" height="11" rx="1" fill="currentColor"/>' + P('M9 20h11V9'), back: '<rect x="9" y="9" width="11" height="11" rx="1" fill="currentColor"/>' + P('M4 15V4h11'),
  pipette: P('M4 20v-4l9-9 4 4-9 9z M12 6l2-2a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3l-2 2'),
  selall: '<rect x="4" y="4" width="16" height="16" rx="1" stroke-dasharray="3 2.5"/>', fitp: '<rect x="6" y="3" width="12" height="18" rx="1"/>' + P('M12 7v10 M9.5 9.5L12 7l2.5 2.5 M9.5 14.5L12 17l2.5-2.5'), close: P('M5 5l14 14 M19 5L5 19'), check: P('M4 12l5 5L20 6'),
};
const icon = n => `<svg viewBox="0 0 24 24">${ICONS[n]}</svg>`;
document.querySelectorAll('[data-i]').forEach(b => b.insertAdjacentHTML('afterbegin', icon(b.dataset.i)));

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
const FONTS = { sans: 'PKSans', serif: 'PKSerif', mono: 'PKMono' }; // built-in fonts: key -> CSS family
// remembered between visits: zoom, the drawing style, and the settings from the Settings dialog
const CFG = { theme: 'system', openZoom: 'last', author: '', hl: '#ffe600', ocrLang: 'eng+tur', recent: [], navw: 168, rpw: 240, lang: 'tr' };
const savePrefs = () => { try { localStorage.paperkit = JSON.stringify({ zoom: S.zoom, color: S.color, sw: S.sw, size: S.size, font: S.font, set: CFG }); } catch (e) {} };
try {
  const pr = JSON.parse(localStorage.paperkit || '{}');
  for (const id of ['color', 'sw', 'size']) if (pr[id] != null) { $('#' + id).value = pr[id]; S[id] = $('#' + id).value; }
  if (FONTS[pr.font]) S.font = pr.font; else S.wantFont = pr.font; // a computer font is restored once the font list is read
  if (pr.zoom) S.zoom = clamp(+pr.zoom, 0.25, 5);
  Object.assign(CFG, pr.set || {});
} catch (e) {}

const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
const fontBytes = {};
for (const k in PK_FONTS) { fontBytes[k] = b64(PK_FONTS[k]); new FontFace(FONTS[k], fontBytes[k].slice().buffer).load().then(f => document.fonts.add(f)); }

// Fonts: three are built in (DejaVu); the rest come from this computer through the Local Font Access API
// (Chrome, Edge and the desktop program). A font key is 'sans' | 'serif' | 'mono' | 'sys:<PostScript name>'.
const SYS = new Map(); // key -> { family, style, data (FontData), bytes, css, loading }
const BUILTIN = { sans: 'DejaVu Sans', serif: 'DejaVu Serif', mono: 'DejaVu Sans Mono' };
const COMMON = ['Arial', 'Times New Roman', 'Courier New', 'Calibri', 'Cambria', 'Georgia', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Segoe UI', 'Garamond', 'Palatino Linotype', 'Book Antiqua', 'Century Gothic', 'Consolas'];
const fontCss = k => FONTS[k] || (SYS.get(k) && SYS.get(k).bytes && SYS.get(k).css) || FONTS.sans;
const fontData = k => fontBytes[k] || (SYS.get(k) && SYS.get(k).bytes) || fontBytes.sans;
// makes a computer font usable (reads its file once); returns the key to use, 'sans' if it cannot be read
async function ensureFont(k) {
  const f = SYS.get(k); if (!f) return FONTS[k] ? k : 'sans';
  if (!f.bytes) {
    if (!f.loading) f.loading = (async () => { const buf = await (await f.data.blob()).arrayBuffer(), face = new FontFace(f.css, buf.slice(0)); await face.load(); document.fonts.add(face); f.bytes = new Uint8Array(buf); })();
    try { await f.loading; } catch (e) { console.warn('Font ' + k, e); SYS.delete(k); famIndex = null; return 'sans'; }
  }
  return k;
}
async function loadSystemFonts(quiet) {
  if (!window.queryLocalFonts) { if (!quiet) status('This browser cannot read the installed fonts. Chrome, Edge and the desktop program can.', true); return false; }
  try {
    let n = SYS.size;
    for (const d of await queryLocalFonts()) { const k = 'sys:' + d.postscriptName; if (!SYS.has(k)) SYS.set(k, { family: d.family, style: d.style, data: d, bytes: null, css: 'PKsys' + n++ }); }
  } catch (e) { if (!quiet) status('The installed fonts could not be read: ' + e.message, true); return false; }
  famIndex = null; fillFonts(); if (!quiet) status(`${new Set([...SYS.values()].map(f => f.family)).size} font families from this computer are ready.`);
  return SYS.size > 0;
}
function fillFonts() {
  const sel = $('#font'), fams = [...new Set([...SYS.values()].map(f => f.family))].sort((a, b) => a.localeCompare(b)); sel.replaceChildren();
  const group = (label, items) => { const g = document.createElement('optgroup'); g.label = label; for (const [v, t] of items) g.append(new Option(t, v)); sel.append(g); };
  group('Built in', Object.entries(BUILTIN));
  if (fams.length) { group('Common in PDF files', COMMON.filter(f => fams.includes(f)).map(f => ['fam:' + f, f])); group('This computer', fams.map(f => ['fam:' + f, f])); }
  else sel.append(new Option('More fonts from this computer…', 'load'));
  setFontUI(S.font);
}
function setFontUI(k) { // show a font key in the Font and Style boxes
  const f = SYS.get(k), st = $('#fstyle'); st.hidden = !f;
  if (!f) { $('#font').value = FONTS[k] ? k : 'sans'; return; }
  $('#font').value = 'fam:' + f.family; st.replaceChildren();
  for (const [key, g] of SYS) if (g.family === f.family) st.add(new Option(g.style, key)); st.value = k;
}
async function applyFont(k) { // the Font / Style boxes changed
  k = await ensureFont(k); S.font = k; setFontUI(k); savePrefs();
  const o = styleObj(); if (o && o.t === 'text') { if (!liveSnapped) snap(); liveSnapped = false; o.font = k; if (activeRestyle) activeRestyle(); else drawObjs(S.sel.pi); }
  backToText();
}
// the font a PDF names (e.g. "ABCDEF+TimesNewRomanPS-BoldMT", "Helvetica-Oblique") -> the same font on this computer, if it is installed
let famIndex = null;
const normFont = t => t.replace(/^[A-Z]{6}\+/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const fontFlags = t => (/bold|black|heavy|semibold|demi/.test(t) ? 'b' : '') + (/italic|oblique/.test(t) ? 'i' : '');
function matchFont(name) {
  if (!name || !SYS.size) return null;
  if (!famIndex) {
    famIndex = new Map();
    for (const [k, f] of SYS) { famIndex.set('ps:' + normFont(k.slice(4)), k); if (/^(regular|normal|roman|book|bold|italic|oblique|bold italic|bold oblique)$/i.test(f.style)) famIndex.set(normFont(f.family) + '/' + fontFlags(f.style.toLowerCase()), k); }
  }
  const n = normFont(name); if (famIndex.has('ps:' + n)) return famIndex.get('ps:' + n);
  let base = n.replace(/bolditalic|boldoblique|bold|italic|oblique|regular|roman|black|heavy|semibold|demi/g, '').replace(/(ps)?(mt)?$/, '');
  base = { helvetica: 'arial', helveticaneue: 'arial', times: 'timesnewroman', timesnew: 'timesnewroman', courier: 'couriernew' }[base] || base; // the standard PDF fonts and their Windows twins
  return famIndex.get(base + '/' + fontFlags(n)) || famIndex.get(base + '/') || null;
}
async function matchLineFonts(i, lines) {
  const pg = V[i] && V[i].pg; if (!pg || !SYS.size) return; const seen = new Map();
  for (const L of lines) {
    if (!L.fontName || L.matched) continue; L.matched = 1;
    if (!seen.has(L.fontName)) { let name = null, k = null; try { name = pg.commonObjs.get(L.fontName).name; } catch (e) {} k = matchFont(name); if (k && await ensureFont(k) !== k) k = null; seen.set(L.fontName, k); }
    if (seen.get(L.fontName)) L.font = seen.get(L.fontName);
  }
}

// ---------- language ----------
// The program's texts are English in the code. In Turkish mode every text that appears on screen (text, tooltips, placeholders,
// option-group labels) is looked up in i18n.js as it appears; the English original is kept, so the language can be switched back.
const I18N = window.PK_TR || { exact: {}, patterns: [] }, origText = new WeakMap(), origAttr = new WeakMap(), TR_ATTRS = ['title', 'placeholder', 'label'];
function tr(text) {
  if (CFG.lang !== 'tr' || !text) return text;
  const core = text.trim(); if (!core) return text; const at = text.indexOf(core), lead = text.slice(0, at), tail = text.slice(at + core.length);
  let out = I18N.exact[core];
  if (out == null) { const m = /^(.*) \(([A-Z])\)$/.exec(core); if (m && I18N.exact[m[1]] != null) out = I18N.exact[m[1]] + ' (' + m[2] + ')'; } // tooltip with a tool key
  if (out == null) for (const [re, to] of I18N.patterns) { const m = re.exec(core); if (m) { out = typeof to === 'function' ? to(m, tr) : core.replace(re, to); break; } }
  return out == null ? text : lead + out + tail;
}
// never translated: what the user or the PDF wrote (page text, objects, file names, comment texts, text boxes) and key names
const trSkip = n => { const e = n.nodeType === 1 ? n : n.parentElement; return !e || !!e.closest('script, style, textarea, kbd, #doctabs, #thumbs, .textLayer, .ov, .forms') || (!!e.closest('#viewer') && !e.closest('.npop')) || (n.nodeType === 3 && e.matches('.cm > span, .nhead b')); };
function trText(n) { if (trSkip(n)) return; const cur = n.nodeValue, r = origText.get(n), src = r && r.shown === cur ? r.src : cur, shown = tr(src); origText.set(n, { src, shown }); if (shown !== cur) n.nodeValue = shown; }
function trAttrs(e) {
  if (trSkip(e)) return; let rec = origAttr.get(e);
  for (const a of TR_ATTRS) { if (!e.hasAttribute(a)) continue; rec = rec || {}; const cur = e.getAttribute(a), r = rec[a], src = r && r.shown === cur ? r.src : cur, shown = tr(src); rec[a] = { src, shown }; if (shown !== cur) e.setAttribute(a, shown); }
  if (rec) origAttr.set(e, rec);
}
function trTree(root) {
  if (root.nodeType === 3) return trText(root); if (root.nodeType !== 1 || root.closest('.textLayer, .ov, #thumbs')) return;
  trAttrs(root); const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? trText(n) : trAttrs(n);
}
new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') trText(m.target); else if (m.type === 'attributes') trAttrs(m.target); else m.addedNodes.forEach(trTree); } })
  .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: TR_ATTRS });
function setLang(l) { CFG.lang = l === 'en' ? 'en' : 'tr'; document.documentElement.lang = CFG.lang; trTree(document.body); }

function status(msg, err) { const s = $('#status'); s.textContent = msg; s.className = err ? 'err' : ''; }
function fail(e) { console.error(e); status('Error: ' + (e && e.message || e), true); }

// 2D matrices [a,b,c,d,e,f]; mul(m1,m2) applies m2 first
const mul = (m1, m2) => [m1[0] * m2[0] + m1[2] * m2[1], m1[1] * m2[0] + m1[3] * m2[1], m1[0] * m2[2] + m1[2] * m2[3], m1[1] * m2[2] + m1[3] * m2[3], m1[0] * m2[4] + m1[2] * m2[5] + m1[4], m1[1] * m2[4] + m1[3] * m2[5] + m1[5]];
const inv = m => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

// ---------- undo ----------
const cl = o => { const c = { ...o, pts: o.pts ? o.pts.slice() : undefined }; delete c.editing; delete c.fromLine; return c; };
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
    const notes = [];
    try {
      for (const a of await pg.getAnnotations()) if (a.subtype === 'Text' && a.rect) {
        const r = vp.convertToViewportRectangle(a.rect);
        notes.push({ t: 'note', x: Math.min(r[0], r[2]), y: Math.min(r[1], r[3]), text: (a.contentsObj && a.contentsObj.str) || '', author: (a.titleObj && a.titleObj.str) || '' });
      }
    } catch (e) { console.warn(e); }
    pages.push({ src: si, n, w: vp.width, h: vp.height, vt: vp.transform.slice(), base: pg.rotate, rot: 0, objs: notes, ocr: [] });
  }
  return pages;
}
const pageProxy = p => S.sources[p.src].pdf.getPage(p.n);
// S holds the open document that is shown; the others wait in DOCS with the same fields.
const DOCS = [], DOC_FIELDS = ['sources', 'pages', 'undo', 'redo', 'sel', 'cur', 'dirty', 'name', 'hits', 'hit', 'q'];
let curDoc = null, docSeq = 0, tabSig = '';
const docCaches = () => [lineCache, imgCache, pathCache, thumbCache];
const docDirty = d => d === curDoc ? S.dirty : d.dirty;
function stashDoc() { // put the shown document away
  if (!curDoc) return; commitEdit(); for (const f of DOC_FIELDS) curDoc[f] = S[f];
  curDoc.selPages = new Set(S.selPages); curDoc.scroll = viewer.scrollTop; curDoc.caches = docCaches().map(m => new Map(m));
}
function loadDoc(d) { // make a document the shown one (d = null: none)
  curDoc = d; const e = d || { sources: [], pages: [], undo: [], redo: [], sel: null, cur: 0, dirty: false, name: 'document.pdf', hits: [], hit: -1, q: '', selPages: new Set() };
  for (const f of DOC_FIELDS) S[f] = e[f]; S.selPages = new Set(e.selPages);
  docCaches().forEach((m, n) => { m.clear(); if (e.caches) for (const [k, v] of e.caches[n]) m.set(k, v); });
  $('#q').value = S.q || ''; $('#qinfo').textContent = S.hits.length ? `${S.hit + 1} / ${S.hits.length}` : ''; $('.tg.find').classList.toggle('has', S.hits.length > 0);
}
function switchDoc(d) { if (d !== curDoc) { stashDoc(); loadDoc(d); build(d.scroll || 0); } setView('doc'); updateUI(); }
function renderTabs() {
  const view = document.body.dataset.view, sig = view + '|' + DOCS.map(d => d.id + (d === curDoc ? '*' : '') + (docDirty(d) ? '!' : '') + d.name).join('|'); if (sig === tabSig) return; tabSig = sig;
  const box = $('#doctabs'); box.replaceChildren();
  for (const d of DOCS) {
    const b = h('button', 'tab' + (d === curDoc && view === 'doc' ? ' on' : ''), box); b.title = d.name; b.innerHTML = icon('blank') + '<span></span><i title="Close (Ctrl+W)">&times;</i>';
    b.querySelector('span').textContent = (docDirty(d) ? '* ' : '') + d.name;
    b.onclick = e => { if (e.target.tagName === 'I') closeDoc(d); else switchDoc(d); };
  }
}
function closeDoc(d) {
  d = d || curDoc; if (!d) return; if (docDirty(d) && !confirm(tr(`Close "${d.name}" without saving the changes?`))) return;
  const k = DOCS.indexOf(d); DOCS.splice(k, 1); for (const src of d === curDoc ? S.sources : d.sources) try { src.pdf.destroy(); } catch (e) {}
  if (d === curDoc) { commitEdit(); const nx = DOCS[Math.min(k, DOCS.length - 1)] || null; loadDoc(nx); if (!nx) openGroup(null); build(nx ? nx.scroll || 0 : undefined); if (nx) setView('doc'); status(nx ? nx.name : 'Ready'); }
  updateUI();
}
async function openBytes(bytes, name) { // every opened file gets its own tab
  status('Opening ' + name + '…'); stashDoc(); const prev = curDoc;
  const d = { id: ++docSeq, sources: [], pages: [], undo: [], redo: [], sel: null, cur: 0, dirty: false, name, hits: [], hit: -1, q: '', selPages: new Set(), scroll: 0, caches: null };
  DOCS.push(d); loadDoc(d);
  try { S.pages = await addSource(bytes, name); }
  catch (e) { DOCS.splice(DOCS.indexOf(d), 1); loadDoc(prev); build(prev ? prev.scroll || 0 : undefined); updateUI(); throw e; }
  build(0); setView('doc');
  if (CFG.openZoom === 'fitw') fitWidth(); else if (CFG.openZoom === 'fitp') fitPage(); else if (CFG.openZoom === '100') setZoom(1);
  updateUI(); status(`${name} - ${S.pages.length} page${S.pages.length === 1 ? '' : 's'}`);
}
async function openFile(f) {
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
    const c = h('canvas', '', t); c.width = 440; c.height = Math.round(440 * rotH(p) / rotW(p)); h('div', '', t).textContent = i + 1; // 440 px: sharp up to the largest thumbnail size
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
    const pg = await pageProxy(p); if (stale()) return; v.pg = pg;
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
  renderTabs(); $('.tg.find').classList.toggle('has', S.hits.length > 0);
  $('#undo').disabled = !S.undo.length; $('#redo').disabled = !S.redo.length;
  [...thumbs.children].forEach((t, i) => { t.classList.toggle('cur', i === S.cur); t.classList.toggle('sel', S.selPages.has(i)); });
  touchComments();
  document.title = (S.dirty ? '* ' : '') + (S.pages.length ? S.name + ' - ' : '') + 'PaperKit';
}
function setCur(i) {
  if (i === S.cur) return; S.cur = i;
  if (S.selPages.size <= 1) { S.selPages.clear(); S.selPages.add(i); } // the highlighted thumbnail follows the page in view; a selection of several pages is left alone
  updateUI(); const t = thumbs.children[i]; if (t) t.scrollIntoView({ block: 'nearest' }); }
let navTarget = null; // the page just jumped to: near the end of a file the view cannot scroll far enough for the scroll handler to pick it
function goPage(i) { if (!V.length) return; i = clamp(i, 0, V.length - 1); navTarget = i; setTimeout(() => { navTarget = null; }, 200); viewer.scrollTop = V[i].wrap.offsetTop - 12; setCur(i); }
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
    setCur(navTarget != null ? navTarget : lo);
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
      } else { c = { x, y, w: it.width, size, text: it.str, fontName: it.fontName, font: /mono|courier/i.test(fam) ? 'mono' : /sans/i.test(fam) ? 'sans' : /serif/i.test(fam) ? 'serif' : 'sans' }; out.push(c); }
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
// Vector drawings of the page (table lines, boxes, shapes): outline in page-view coordinates, colours, line width and a box
const pathCache = new Map();
async function getPaths(p) {
  if (p.src == null) return [];
  const key = p.src + ':' + p.n;
  if (!pathCache.has(key)) {
    const ol = await (await pageProxy(p)).getOperatorList(), O = pdfjsLib.OPS, T = pdfjsLib.Util.transform, st = [], out = [];
    let g = { m: [1, 0, 0, 1, 0, 0], lw: 1, sc: '#000000', fc: '#000000' };
    const col = a => typeof a[0] === 'string' ? a[0] : '#' + [a[0], a[1], a[2]].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    const paint = { [O.stroke]: 's', [O.closeStroke]: 's', [O.fill]: 'f', [O.eoFill]: 'f', [O.fillStroke]: 'fs', [O.eoFillStroke]: 'fs', [O.closeFillStroke]: 'fs', [O.closeEOFillStroke]: 'fs' };
    for (let k = 0; k < ol.fnArray.length && out.length < 4000; k++) {
      const f = ol.fnArray[k], a = ol.argsArray[k];
      if (f === O.save) st.push({ ...g }); else if (f === O.restore || f === O.paintFormXObjectEnd) { if (st.length) g = st.pop(); }
      else if (f === O.transform) g.m = T(g.m, a);
      else if (f === O.paintFormXObjectBegin) { st.push({ ...g }); if (a[0]) g.m = T(g.m, a[0]); }
      else if (f === O.setLineWidth) g.lw = a[0]; else if (f === O.setStrokeRGBColor) g.sc = col(a); else if (f === O.setFillRGBColor) g.fc = col(a);
      else if (f === O.constructPath) {
        let j = k + 1, pops = 0; while (ol.fnArray[j] === O.clip || ol.fnArray[j] === O.eoClip || ol.fnArray[j] === O.restore) { if (ol.fnArray[j] === O.restore) pops++; j++; } // some files restore the state between the outline and its paint command
        const kind = paint[ol.fnArray[j]]; if (!kind) continue; // a clipping outline, never drawn
        const gp = pops && st.length >= pops ? st[st.length - pops] : g; // the state the paint command runs in: its colours and line width
        const t = T(p.vt, g.m), c = a[1]; let d = '', n = 0, lx = 0, ly = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        const pt = (x, y) => { const q = apply(t, x, y); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); lx = x; ly = y; return q[0].toFixed(2) + ' ' + q[1].toFixed(2); };
        for (const op of a[0]) {
          if (op === O.moveTo) { const x = c[n++], y = c[n++]; d += 'M' + pt(x, y); }
          else if (op === O.lineTo) { const x = c[n++], y = c[n++]; d += 'L' + pt(x, y); }
          else if (op === O.curveTo) { const v = c.slice(n, n + 6); n += 6; d += 'C' + pt(v[0], v[1]) + ' ' + pt(v[2], v[3]) + ' ' + pt(v[4], v[5]); }
          else if (op === O.curveTo2) { const v = c.slice(n, n + 4), a0 = lx, b0 = ly; n += 4; d += 'C' + pt(a0, b0) + ' ' + pt(v[0], v[1]) + ' ' + pt(v[2], v[3]); }
          else if (op === O.curveTo3) { const v = c.slice(n, n + 4); n += 4; d += 'C' + pt(v[0], v[1]) + ' ' + pt(v[2], v[3]) + ' ' + pt(v[2], v[3]); }
          else if (op === O.closePath) d += 'Z';
          else if (op === O.rectangle) { const x = c[n++], y = c[n++], w = c[n++], hh = c[n++]; d += 'M' + pt(x, y) + 'L' + pt(x + w, y) + 'L' + pt(x + w, y + hh) + 'L' + pt(x, y + hh) + 'Z'; }
        }
        if (x1 < x0) continue;
        const sw = Math.max(0.3, gp.lw * Math.sqrt(Math.abs(t[0] * t[3] - t[1] * t[2]))), pad = kind.includes('s') ? sw / 2 : 0;
        out.push({ path: 1, d, kind, sw, sc: gp.sc, fc: gp.fc, x: x0 - pad, y: y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad });
      }
    }
    pathCache.set(key, out.filter(b => b.w * b.h < p.w * p.h * 0.9).sort((a, b) => b.w * b.h - a.w * a.h)); // no page backgrounds; small ones on top
  }
  return pathCache.get(key);
}
async function ensureHints(i) {
  const v = V[i], p = S.pages[i]; if (!v) return;
  if (!v.hints) { const safe = pr => pr.catch(e => { console.warn(e); return []; }); v.hints = { lines: await safe(getLines(p)), imgs: await safe(getImages(p)), paths: await safe(getPaths(p)) }; }
  await matchLineFonts(i, v.hints.lines).catch(e => console.warn(e)); // edited text keeps the PDF's own font where this computer has it
  if (V[i] === v) drawObjs(i);
}
const lineBox = L => ({ x: L.x - 1, y: L.y - L.size * 0.9, w: L.w + 2, h: L.size * 1.22 });
const doneKey = (k, b) => k + Math.round(b.x) + ',' + Math.round(b.y) + (b.path ? ',' + Math.round(b.w) + ',' + Math.round(b.h) + ',' + b.d.length : ''); // drawings often share a corner
const hintKey = it => doneKey(isLine(it) ? 't' : it.path ? 'p' : 'i', it);
const hintOf = (el, hints) => hints[{ line: 'lines', img: 'imgs', path: 'paths' }[el.dataset.kind]][+el.dataset.n];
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
  const o = { t: 'text', x: L.x, y: L.y, size: Math.round(L.size * 100) / 100, color: c.fg, font: L.font, text: L.text, pdf: 1 };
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
// a drawing is hidden by the same outline painted in the background colour, so what lies inside a box or beside a line stays visible
const coverPath = (i, it) => { const bg = sampleColors(i, it).bg; return { t: 'path', d: it.d, x: 0, y: 0, bx: it.x, by: it.y, stroke: bg, fill: it.kind.includes('f') ? bg : 'none', sw: (it.kind.includes('s') ? it.sw : 0) + 1.6, key: hintKey(it) }; }; // always with an edge: it hides the soft rim that a filled shape would leave behind
function makePath(i, it) {
  const o = { t: 'path', d: it.d, x: 0, y: 0, bx: it.x, by: it.y, stroke: it.kind.includes('s') ? it.sc : 'none', fill: it.kind.includes('f') ? it.fc : 'none', sw: it.sw, pdf: 1 };
  S.pages[i].objs.push(coverPath(i, it), o); return o;
}
// Delete on PDF text, an image or a drawing: only the cover is added
function coverHint(i, it) {
  const p = S.pages[i]; if (it.path) return p.objs.push(coverPath(i, it));
  const b = isLine(it) ? lineBox(it) : clampBox(p, it); p.objs.push(coverBox(b, sampleColors(i, b).bg, hintKey(it)));
}
// selected PDF text and images become objects, so they can be moved; afterwards the selection holds objects only
async function materialize() {
  const sel = S.sel; if (!sel || sel.items.every(isObj)) return;
  const out = []; for (const it of sel.items) out.push(isObj(it) ? it : isLine(it) ? makeLine(sel.pi, it) : it.path ? makePath(sel.pi, it) : await makeImage(sel.pi, it));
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
    case 'path': return sv('path', { d: o.d, transform: `translate(${o.x} ${o.y})`, fill: o.fill, stroke: o.stroke, 'stroke-width': o.sw, 'stroke-linecap': 'butt' });
    case 'image': { const e = sv('image', { x: o.x, y: o.y, width: o.w, height: o.h, preserveAspectRatio: 'none' }); e.setAttribute('href', o.src); return e; }
    case 'text': {
      const e = sv('text', { x: o.x, y: o.y, 'font-size': o.size, 'font-family': fontCss(o.font), fill: o.color, visibility: o.editing ? 'hidden' : null });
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
    const fat = b => { const m = 5, w = Math.max(b.w, m), hh = Math.max(b.h, m); return { x: b.x - (w - b.w) / 2, y: b.y - (hh - b.h) / 2, w, h: hh }; }; // thin lines stay easy to click
    v.hints.imgs.forEach((b, n) => { if (!isDone(p, hintKey(b))) hint(b, 'img', n); });
    (v.hints.paths || []).forEach((b, n) => { if (!isDone(p, hintKey(b))) hint(fat(b), 'path', n); });
    v.hints.lines.forEach((L, n) => { if (!isDone(p, hintKey(L))) hint(lineBox(L), 'line', n); });
    g.querySelectorAll('.obj').forEach(e => { if (!p.objs[e.dataset.k].key) g.append(e); }); // added objects stay clickable above the hints
  }
  if (S.showOcr) for (const l of p.ocr) { const b = lineBox(l), e = sv('rect', { x: b.x, y: b.y, width: b.w, height: b.h, class: 'ocrbox' }), t = sv('title'); t.textContent = l.text; e.append(t); g.append(e); } // what text recognition found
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
  // one item: resize handles. Corners on everything, sides too where stretching makes sense, the two ends for a line.
  const it = S.sel.items.length === 1 ? S.sel.items[0] : null; if (!it || it.editing || it.t === 'note') return;
  const hs = 8 / S.zoom, add = (x, y, name) => g.append(sv('rect', { x: x - hs / 2, y: y - hs / 2, width: hs, height: hs, rx: hs / 5, class: 'handle', 'data-h': name }));
  if (it.t === 'line') { add(it.x1, it.y1, 'p1'); add(it.x2, it.y2, 'p2'); return; }
  const b = itemBox(i, it); if (!b) return;
  const x0 = b.x - 2, y0 = b.y - 2, x1 = b.x + b.w + 2, y1 = b.y + b.h + 2, xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
  for (const [x, y, n] of [[x0, y0, 'nw'], [x1, y0, 'ne'], [x1, y1, 'se'], [x0, y1, 'sw']]) add(x, y, n);
  if (it.t !== 'text' && !isLine(it)) for (const [x, y, n] of [[xm, y0, 'n'], [x1, ym, 'e'], [xm, y1, 's'], [x0, ym, 'w']]) add(x, y, n); // text only scales
}
// resize: every point of the object goes from x to ax + (x - ax) * kx (same for y); (ax, ay) is the corner or side that stays put
function scaleObj(o, g, kx, ky, ax, ay) {
  const X = x => ax + (x - ax) * kx, Y = y => ay + (y - ay) * ky;
  if (o.t === 'line') { o.x1 = X(g.x1); o.y1 = Y(g.y1); o.x2 = X(g.x2); o.y2 = Y(g.y2); }
  else if (o.t === 'ink') o.pts = g.pts.map((v, n) => n % 2 ? Y(v) : X(v));
  else if (o.t === 'text') { o.size = limit('size', Math.round(g.size * kx * 10) / 10); o.x = X(g.x); o.y = Y(g.y); }
  else if (o.t === 'path') { let n = 0; o.d = g.d.replace(/-?\d+(\.\d+)?/g, m => (n++ % 2 ? Y(+m + g.y) : X(+m + g.x)).toFixed(2)); o.bx = X(g.x + g.bx); o.by = Y(g.y + g.by); o.x = 0; o.y = 0; } // the outline itself is rewritten
  else { o.x = X(g.x); o.y = Y(g.y); o.w = g.w * kx; o.h = g.h * ky; }
}
// text size by keyboard, also while typing in the text
let lastBump = 0;
function bumpSize(d) {
  const had = liveSnapped, o = styleObj(); liveSnapped = had; if (!o || o.t !== 'text') return; const now = performance.now(); if (now - lastBump > 800 && !(S.sel && o.fromLine)) snap(); lastBump = now;
  o.size = limit('size', Math.round(o.size) + d); $('#size').value = S.size = o.size; if (activeRestyle) activeRestyle(); else drawObjs(S.sel.pi);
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
  touchComments(); updateProps(); // the comment list marks what is selected; the Style group follows it
  const o = selObj();
  if (!o) { const L = S.sel && S.sel.items.length === 1 && isLine(S.sel.items[0]) ? S.sel.items[0] : null; if (L) { $('#size').value = S.size = Math.round(L.size * 10) / 10; S.font = L.font; setFontUI(L.font); } return; }
  // the style boxes show (and the next object gets) the selected object's style
  const c = o.t === 'text' ? o.color : o.stroke && o.stroke !== 'none' ? o.stroke : null;
  if (c) $('#color').value = S.color = c; if (o.sw) $('#sw').value = S.sw = o.sw;
  if (o.t === 'text') { $('#size').value = S.size = Math.round(o.size * 10) / 10; S.font = o.font; setFontUI(o.font); }
}
function select(pi, k) { setSel(pi, pi == null ? null : [S.pages[pi].objs[k]]); }
function selectAll() {
  const i = S.cur, p = S.pages[i], v = V[i]; if (!p || !v) return; const items = p.objs.filter(o => !o.key);
  if (S.tool === 'edit' && v.hints) {
    items.push(...v.hints.lines.filter(L => !isDone(p, doneKey('t', L))));
    items.push(...v.hints.imgs.filter(B => !isDone(p, doneKey('i', B)) && B.w * B.h < p.w * p.h * 0.9)); // not a page-sized background
    items.push(...(v.hints.paths || []).filter(B => !isDone(p, hintKey(B))));
  }
  setSel(i, items); status(items.length ? `${items.length} item(s) selected` : 'Nothing to select on this page');
}
// the Style group of the tool bar shows only what applies: text settings, shape settings, or nothing
function updateProps() {
  const o = selObj(), t = S.tool, it = !o && S.sel && S.sel.items.length === 1 ? S.sel.items[0] : null;
  if (it && (isLine(it) || it.path)) { $('#props').dataset.m = isLine(it) ? 'text' : it.kind.includes('s') ? 'shape' : 'none'; return; }
  $('#props').dataset.m = o ? (o.t === 'text' ? 'text' : o.stroke && o.stroke !== 'none' && !o.key ? 'shape' : 'none')
    : t === 'text' ? 'text' : ['draw', 'line', 'arrow', 'rect', 'ellipse'].includes(t) ? 'shape' : 'none';
}
function setTool(t) {
  commitEdit();
  S.tool = t; viewer.dataset.tool = t;
  if (t !== 'edit' && S.sel && !S.sel.items.every(isObj)) S.sel = null; // PDF text and images are only selectable in Edit
  document.querySelectorAll('button[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t)); // buttons only: #viewer carries data-tool as well
  const tb = [...document.querySelectorAll(`#bar2 [data-tool="${t}"]`)]; // open the tool bar that holds this tool
  if (tb.length && !tb.some(b => b.closest('.grp').dataset.g === S.group)) openGroup(tb[0].closest('.grp').dataset.g, true);
  visible.forEach(i => t === 'edit' ? ensureHints(i) : drawObjs(i));
  updateProps();
  if (t === 'edit') status('Edit: click text to type in it, drag to move, right-click for more. Drag a box around text, images, lines and boxes to select them, then Delete removes.');
}
// screen point -> page point (undoes zoom and the page's extra rotation)
function toPt(e, i) {
  const p = S.pages[i], r = V[i].inner.getBoundingClientRect(), a = -p.rot * Math.PI / 180;
  const dx = (e.clientX - r.left - r.width / 2) / S.zoom, dy = (e.clientY - r.top - r.height / 2) / S.zoom;
  return { x: dx * Math.cos(a) - dy * Math.sin(a) + p.w / 2, y: dx * Math.sin(a) + dy * Math.cos(a) + p.h / 2 };
}
let activeEdit = null, activeRestyle = null, activeTa = null; // finishes / restyles the open text editor; its text box
const backToText = () => { if (activeTa) activeTa.focus(); }; // after a Style box was used, typing continues where it was
const commitEdit = () => { if (activeEdit) activeEdit(false); };
const measure = document.createElement('canvas').getContext('2d');
function caretAt(o, pt) { // index in o.text under a page point
  const lines = o.text.split('\n'), li = clamp(Math.floor((pt.y - (o.y - o.size * 0.95)) / (o.size * 1.2)), 0, lines.length - 1), ln = lines[li], dx = pt.x - o.x;
  measure.font = `${o.size}px ${fontCss(o.font)}`; let n = 0;
  while (n < ln.length && (measure.measureText(ln.slice(0, n)).width + measure.measureText(ln.slice(0, n + 1)).width) / 2 < dx) n++;
  return lines.slice(0, li).reduce((a, l) => a + l.length + 1, 0) + n;
}
// at = { idx, word }: where the caret goes (word: select the word there); without it the caret goes to the end
function editText(i, k, at) {
  commitEdit();
  const p = S.pages[i], o = p.objs[k], v = V[i], z = S.zoom; if (!v || !o) return; const fresh = !o.text, orig = o.text, look = () => [o.size, o.font, o.color].join(), look0 = look();
  o.editing = true; drawObjs(i);
  const ta = h('textarea', 'ted', v.inner); ta.value = o.text; ta.spellcheck = false;
  Object.assign(ta.style, { left: o.x * z - 4 + 'px', top: (o.y - o.size * 0.95) * z - 4 + 'px', fontSize: o.size * z + 'px', fontFamily: fontCss(o.font), color: o.color });
  const fit = () => { ta.style.width = ta.style.height = '10px'; ta.style.width = Math.max(40, ta.scrollWidth + 14) + 'px'; ta.style.height = ta.scrollHeight + 2 + 'px'; };
  fit(); ta.oninput = fit;
  let fin = false;
  const done = cancel => {
    if (fin) return; fin = true; activeEdit = null; activeRestyle = null; activeTa = null; const val = ta.value, F = o.fromLine; ta.remove(); delete o.editing; delete o.fromLine;
    if (F && (cancel || val === orig) && look() === look0) { // PDF text that was opened but not changed goes back to being untouched PDF text
      p.objs = p.objs.filter(x => x !== o && x.key !== doneKey('t', F.L)); S.undo.pop(); S.dirty = F.dirty;
      S.sel = S.tool === 'edit' ? { pi: i, items: [F.L] } : null; drawObjs(i); updateUI(); return;
    }
    if (!cancel && val !== o.text) { if (!fresh && !F) snap(); o.text = val; S.dirty = true; }
    if (!o.text.trim()) { const kk = p.objs.indexOf(o); if (kk >= 0) p.objs.splice(kk, 1); S.sel = null; }
    drawObjs(i); updateUI();
  };
  activeRestyle = () => { Object.assign(ta.style, { top: (o.y - o.size * 0.95) * z - 4 + 'px', fontSize: o.size * z + 'px', fontFamily: fontCss(o.font), color: o.color }); fit(); };
  activeTa = ta;
  activeEdit = done; // closed by a click outside it (see the pointerdown handlers), Esc or Ctrl+Enter, not by blur: blur also fires while the box is still opening
  ta.onkeydown = e => { if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); done(false); } }; // the object stays selected: Delete then removes it
  const place = () => {
    const tx = ta.value; let a = at ? clamp(at.idx, 0, tx.length) : tx.length, b = a;
    if (at && at.word) { while (a > 0 && /\S/.test(tx[a - 1])) a--; while (b < tx.length && /\S/.test(tx[b])) b++; }
    ta.setSelectionRange(a, b);
  };
  const focus = () => { if (!fin && document.activeElement !== ta) { ta.focus(); place(); } };
  const opened = performance.now(); ta.onblur = () => { if (!fin && performance.now() - opened < 400) setTimeout(focus, 0); }; // nothing may take the focus away while the box is opening
  focus(); setTimeout(focus, 0);
}

// ---------- sticky notes: a pop-up next to the note shows and edits its text ----------
let openNoteObj = null; // the note whose pop-up is open
function openNote(i, o) {
  commitEdit(); const p = S.pages[i], v = V[i], z = S.zoom; if (!v || !p.objs.includes(o)) return;
  const box = h('div', 'npop', v.inner), fits = (o.x + 24) * z + 256 < p.w * z;
  Object.assign(box.style, { left: (fits ? (o.x + 24) * z : Math.max(0, o.x * z - 256)) + 'px', top: Math.max(0, Math.min(o.y * z, p.h * z - 150)) + 'px' });
  box.innerHTML = `<div class="nhead"><b></b><span class="sp"></span><button class="ndel" title="Delete this note">${icon('trash')}</button><button class="nclose" title="Close (Esc)">${icon('close')}</button></div><textarea placeholder="Type your comment"></textarea>`;
  box.querySelector('b').textContent = (o.author || tr('Sticky note')) + (o.date ? ' - ' + new Date(o.date).toLocaleDateString() : '');
  const ta = box.querySelector('textarea'); ta.value = o.text; let snapped = false, fin = false;
  ta.oninput = () => { if (!snapped) { snap(); snapped = true; } o.text = ta.value; touchComments(); };
  const close = () => { if (fin) return; fin = true; activeEdit = null; openNoteObj = null; box.remove(); drawObjs(i); touchComments(); };
  activeEdit = close; openNoteObj = o;
  ta.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  box.querySelector('.nclose').onclick = close;
  box.querySelector('.ndel').onclick = () => { close(); setSel(i, [o]); deleteSel(); };
  ta.focus(); setTimeout(() => { if (!fin) ta.focus(); }, 0);
}
function addNoteAt(i, pt) {
  const p = S.pages[i], o = { t: 'note', x: pt.x - 9, y: pt.y - 9, text: '', author: CFG.author, date: Date.now() };
  snap(); p.objs.push(o); setTool('select'); drawObjs(i); setSel(i, [o]); openNote(i, o); status('Note added. Drag it to move it; click it to read or change it.');
}
function addTextAt(i, pt) {
  const p = S.pages[i]; snap(); p.objs.push({ t: 'text', x: pt.x, y: pt.y, size: +S.size || 14, color: S.color, font: S.font, text: '' });
  setTool('select'); select(i, p.objs.length - 1); drawObjs(i); editText(i, p.objs.length - 1);
}

// ---------- pointer tools ----------
// Auto-scroll (plain middle click): a marker shows where it started; the page scrolls towards the pointer, faster the further away.
// Any click, a turn of the wheel or Esc stops it.
let auto = null;
function stopAuto() { if (!auto) return; cancelAnimationFrame(auto.raf); auto.mark.remove(); document.body.classList.remove('autoscroll'); auto = null; }
function startAuto(x, y) {
  stopAuto(); const mark = h('div', '', document.body); mark.id = 'automark'; mark.style.left = x + 'px'; mark.style.top = y + 'px';
  auto = { x, y, mx: x, my: y, mark, t: performance.now(), ax: 0, ay: 0, raf: 0 }; document.body.classList.add('autoscroll');
  const speed = d => Math.abs(d) < 14 ? 0 : Math.sign(d) * Math.pow(Math.abs(d) - 14, 1.3) * 0.12; // pixels per frame; nothing close to the marker
  const step = now => {
    if (!auto) return; const dt = Math.min(60, now - auto.t) / 16.7; auto.t = now;
    auto.ax += speed(auto.mx - auto.x) * dt; auto.ay += speed(auto.my - auto.y) * dt; const ix = Math.trunc(auto.ax), iy = Math.trunc(auto.ay); auto.ax -= ix; auto.ay -= iy;
    if (ix) viewer.scrollLeft += ix; if (iy) viewer.scrollTop += iy; auto.raf = requestAnimationFrame(step);
  };
  auto.raf = requestAnimationFrame(step);
}
addEventListener('pointermove', e => { if (auto) { auto.mx = e.clientX; auto.my = e.clientY; } }, true);
addEventListener('pointerdown', e => { if (auto) { stopAuto(); e.preventDefault(); e.stopPropagation(); } }, true); // this click only stops it
addEventListener('wheel', stopAuto, { passive: true, capture: true }); addEventListener('blur', stopAuto);
let drag = null, lastDown = null, pending = null, pan = null, dragRaf = 0;
const moveObj = (o, orig, dx, dy) => {
  if (o.t === 'line') { o.x1 = orig.x1 + dx; o.y1 = orig.y1 + dy; o.x2 = orig.x2 + dx; o.y2 = orig.y2 + dy; }
  else if (o.t === 'ink') o.pts = orig.pts.map((v, n) => v + (n % 2 ? dy : dx)); else { o.x = orig.x + dx; o.y = orig.y + dy; }
};
// open for typing; pt = where it was clicked (caret position), word = select the word there
function openItem(i, it, pt, word) {
  if (isObj(it)) return openObj(i, it, pt, word); if (!isLine(it)) return;
  const dirty = S.dirty; snap(); const o = makeLine(i, it); o.fromLine = { L: it, dirty }; drawObjs(i); // PDF text line: make it an object, then edit
  const k = S.pages[i].objs.indexOf(o); select(i, k);
  editText(i, k, pt ? { idx: Math.round(it.text.length * clamp((pt.x - it.x) / it.w, 0, 1)), word } : null);
}
function openObj(i, o, pt, word) {
  const k = S.pages[i].objs.indexOf(o); if (k < 0) return;
  if (o.t === 'text') { select(i, k); editText(i, k, pt ? { idx: caretAt(o, pt), word } : null); } else if (o.t === 'note') { setSel(i, [o]); openNote(i, o); }
}
viewer.addEventListener('pointerdown', e => {
  if (e.target.closest('.ted, .forms, .npop')) return;
  area = 'doc';
  if (e.button === 1 || (e.button === 0 && S.tool === 'hand')) { commitEdit(); pan = { x: e.clientX, y: e.clientY, l: viewer.scrollLeft, t: viewer.scrollTop, mid: e.button === 1, moved: false }; viewer.classList.add('panning'); e.preventDefault(); return; }
  if (e.button !== 0) return;
  const t = S.tool, picking = t === 'select' || t === 'edit';
  const wrap = e.target.closest('.page'); if (!wrap) { commitEdit(); if (picking && S.sel) setSel(null); return; }
  const i = +wrap.dataset.i, p = S.pages[i], pt = toPt(e, i), col = S.color, w = +S.sw || 1;
  // read what was hit before closing an open text editor: closing redraws the page and can remove an empty text object
  const hd = e.target.closest('.handle'), oe = e.target.closest('.obj'), ht = e.target.closest('.hint'), hit = oe ? p.objs[+oe.dataset.k] : null;
  const hints = V[i].hints, hint = ht && hints ? hintOf(ht, hints) : null, onText = !!e.target.closest('.textLayer span');
  const noteWasOpen = openNoteObj; commitEdit(); setCur(i);
  // Text boxes are opened by `pending`, which runs after the mouse button is released (see endPointer).
  // A box opened while the button is still down loses the focus again on release.
  if (picking) {
    const item = hit && p.objs.includes(hit) ? hit : hint, one = selObj();
    if (hd && S.sel && S.sel.pi === i && S.sel.items.length === 1) {
      e.preventDefault(); const hn = hd.dataset.h;
      const begin = moved => { const o = selObj(); if (o) drag = { i, o, mode: 'size', hd: hn, sx: pt.x, sy: pt.y, orig: cl(o), box: itemBox(i, o), moved }; else drag = null; };
      if (one) begin(false);
      else { snap(); drag = { i, mode: 'wait' }; materialize().catch(fail).then(() => { if (drag && drag.mode === 'wait') begin(true); }); } // an image is cut out of the page first
      return;
    }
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
    if (dbl) { lastDown = null; setSel(i, [item]); pending = () => openItem(i, item, pt, true); return; }
    drag = { i, mode: 'move', sx: pt.x, sy: pt.y, pt, noteWasOpen, dx: 0, dy: 0, moved: false, item, had, objs: null, origs: null }; return;
  }
  e.preventDefault();
  if (t === 'text') { pending = () => addTextAt(i, pt); return; }
  if (t === 'note') { pending = () => addNoteAt(i, pt); return; }
  const box = extra => ({ t: 'rect', x: pt.x, y: pt.y, w: 0, h: 0, fill: 'none', stroke: 'none', sw: 0, ...extra });
  const o = t === 'draw' ? { t: 'ink', pts: [pt.x, pt.y], stroke: col, sw: w }
    : t === 'line' || t === 'arrow' ? { t: 'line', x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y, stroke: col, sw: w, arrow: t === 'arrow' }
    : t === 'rect' ? box({ stroke: col, sw: w }) : t === 'ellipse' ? box({ t: 'ellipse', stroke: col, sw: w })
    : t === 'highlight' ? box({ fill: CFG.hl, op: 0.4, blend: 1 }) : box({ fill: t === 'blackout' ? '#000000' : '#ffffff' });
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
  if (pan) { if (Math.abs(e.clientX - pan.x) + Math.abs(e.clientY - pan.y) > 4) pan.moved = true; viewer.scrollLeft = pan.l - (e.clientX - pan.x); viewer.scrollTop = pan.t - (e.clientY - pan.y); return; }
  if (!drag || drag.mode === 'wait') return;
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
      if (sel.items.some(it => !isObj(it) && !isLine(it) && !it.path)) materialize().catch(fail).then(ready); // an image has to be cut out of the page first
      else { if (!sel.items.every(isObj)) { sel.items = sel.items.map(it => isObj(it) ? it : isLine(it) ? makeLine(pi, it) : makePath(pi, it)); drawObjs(pi); } ready(); return; }
    }
    if (d.origs) d.objs.forEach((x, n) => moveObj(x, d.origs[n], dx, dy));
  } else { // resize by a handle
    if (!d.moved) { if (Math.abs(dx) + Math.abs(dy) < 1) return; snap(); d.moved = true; }
    const hn = d.hd, b = d.box;
    if (hn === 'p1') { o.x1 = orig.x1 + dx; o.y1 = orig.y1 + dy; } else if (hn === 'p2') { o.x2 = orig.x2 + dx; o.y2 = orig.y2 + dy; }
    else if (b) {
      let x0 = b.x, y0 = b.y, x1 = b.x + b.w, y1 = b.y + b.h;
      if (hn.includes('w')) x0 = Math.min(x0 + dx, x1 - 3); if (hn.includes('e')) x1 = Math.max(x1 + dx, x0 + 3);
      if (hn.includes('n')) y0 = Math.min(y0 + dy, y1 - 3); if (hn.includes('s')) y1 = Math.max(y1 + dy, y0 + 3);
      let kx = b.w > 0.5 ? (x1 - x0) / b.w : 1, ky = b.h > 0.5 ? (y1 - y0) / b.h : 1;
      // text always keeps its shape; so do pictures by a corner, and anything with Shift held
      if (orig.t === 'text' || (hn.length === 2 && (orig.t === 'image' || e.shiftKey))) kx = ky = hn.length === 2 ? Math.max(0.05, ((x1 - x0) * b.w + (y1 - y0) * b.h) / (b.w * b.w + b.h * b.h)) : (hn === 'n' || hn === 's' ? ky : kx); // corner: pointer projected on the diagonal
      const ax = hn.includes('w') ? b.x + b.w : hn.includes('e') ? b.x : b.x + b.w / 2, ay = hn.includes('n') ? b.y + b.h : hn.includes('s') ? b.y : b.y + b.h / 2;
      scaleObj(o, orig, kx, ky, ax, ay); if (o.t === 'text') $('#size').value = S.size = o.size;
    }
  }
  if (!dragRaf) dragRaf = requestAnimationFrame(dragFrame);
});
function endPointer(cancelled) {
  if (pan) { const was = pan; pan = null; viewer.classList.remove('panning'); if (was.mid && !was.moved && !cancelled) startAuto(was.x, was.y); } // middle click without dragging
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
        items.push(...(v.hints.paths || []).filter(B => !isDone(p, hintKey(B)) && inside(B)));
      }
      drag = null; drawObjs(d.i); setSel(d.i, [...new Set(d.base.concat(items))]);
    }
  }
  // a plain click (no drag): a note opens its pop-up; in the Edit tool, text opens for typing with the caret where you clicked
  if (d && d.mode === 'move' && !d.moved && S.sel && S.sel.items.length === 1) {
    const it = d.item;
    if (it.t === 'note') { if (d.noteWasOpen !== it) pending = () => openNote(d.i, it); } // a click on a note that is open only closes it
    else if (S.tool === 'edit' && (it.t === 'text' || isLine(it))) pending = () => openItem(d.i, it, d.pt, false);
  }
  endPointer(false);
});
addEventListener('pointercancel', () => endPointer(true));

// a click anywhere outside the page area (toolbar, thumbnails) also finishes the open text editor; the viewer handler above does its own
addEventListener('pointerdown', e => { if (!e.target.closest('#viewer, #ctx, #props, #cpick, #pipette')) commitEdit(); }, true); // not the right-click menu or the Style boxes: they act on the open text box
function deleteSel() { // objects are removed; PDF text and images are covered
  const sel = S.sel; if (!sel) return; commitEdit(); snap(); const p = S.pages[sel.pi];
  for (const it of sel.items) { if (!isObj(it)) coverHint(sel.pi, it); else { const k = p.objs.indexOf(it); if (k >= 0) p.objs.splice(k, 1); } }
  S.sel = null; drawObjs(sel.pi); touchComments(); status(`Deleted ${sel.items.length} item(s). Ctrl+Z brings them back.`);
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
    S.pages[i].objs.push({ t: 'rect', x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y), fill: CFG.hl, stroke: 'none', sw: 0, op: 0.4, blend: 1 });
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
  let identity = used.length === 1 && idxs.length === S.sources[used[0]].pdf.numPages && idxs.every((i, k) => S.pages[i].src === used[0] && S.pages[i].n === k + 1);
  const docs = {}, flat = new Set(); // flat: protected files, whose pages cannot be copied and are saved as pictures
  for (const s of used) {
    const src = S.sources[s]; let d;
    try { d = await L.PDFDocument.load(src.bytes); } catch (e) { if (!/encrypt/i.test(e.message)) throw e; flat.add(s); identity = false; continue; } // password or edit protection
    docs[s] = d;
    if (Object.keys(src.form).length) { d.registerFontkit(fontkit); applyForm(d, src, await d.embedFont(fontBytes.sans, { subset: true })); if (!identity) d.getForm().flatten(); }
  }
  if (flat.size && !confirm(tr('This PDF is protected, so its pages cannot be copied as they are.\n\nSave a copy in which every page is a picture? Your changes are kept and the text stays searchable, but the original text can no longer be edited or copied exactly.'))) throw new Error('Nothing was saved: the PDF is protected.');
  let out, outPages = [];
  if (identity) { out = docs[used[0]]; outPages = out.getPages(); }
  else {
    out = await L.PDFDocument.create(); const copied = {};
    for (const s of used) { if (flat.has(s)) continue; const ns = [...new Set(idxs.filter(i => S.pages[i].src === s).map(i => S.pages[i].n - 1))], cp = await out.copyPages(docs[s], ns); copied[s] = new Map(ns.map((n, k) => [n, cp[k]])); }
    for (const i of idxs) { const p = S.pages[i]; outPages.push(p.src == null || flat.has(p.src) ? out.addPage([p.w, p.h]) : out.addPage(copied[p.src].get(p.n - 1))); }
  }
  out.registerFontkit(fontkit);
  const fonts = {}, imgs = new Map();
  // only the glyphs used are written; fonts with PostScript outlines ('OTTO') are written whole, because cutting those down is unreliable
  const font = async k => { if (!fonts[k]) { const d = fontData(k); fonts[k] = await out.embedFont(d, { subset: !(d[0] === 0x4f && d[1] === 0x54 && d[2] === 0x54 && d[3] === 0x4f) }); } return fonts[k]; };
  const col = hex => { const n = parseInt(hex.slice(1), 16); return L.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
  for (let k = 0; k < idxs.length; k++) {
    const p = S.pages[idxs[k]], page = outPages[k], H = p.h, isFlat = p.src != null && flat.has(p.src), own = p.src != null && !isFlat;
    page.setRotation(L.degrees(((own ? p.base : 0) + p.rot) % 360));
    if (isFlat) { // the page as a picture, with its text written invisibly on top so it can still be found and selected
      const pg = await pageProxy(p), c = document.createElement('canvas'), sc = Math.min(2.5, Math.sqrt(12e6 / (p.w * p.h))); c.width = Math.round(p.w * sc); c.height = Math.round(p.h * sc);
      await pg.render({ canvasContext: c.getContext('2d'), viewport: pg.getViewport({ scale: c.width / p.w }) }).promise;
      page.drawImage(await out.embedJpg(b64(c.toDataURL('image/jpeg', 0.9).split(',')[1])), { x: 0, y: 0, width: p.w, height: H });
      const f = await font('sans'); for (const l of (await getLines(p)).filter(l => !p.ocr.includes(l))) { const w1 = f.widthOfTextAtSize(l.text, 1); if (w1 > 0) page.drawText(l.text, { x: l.x, y: H - l.y, size: l.w / w1, font: f, opacity: 0 }); }
      status(`Saving… page ${k + 1} of ${idxs.length}`);
    }
    const annots = own && page.node.Annots(); // they were loaded as notes (see addSource) and are written again below
    if (annots) for (let n = annots.size() - 1; n >= 0; n--) { const d = annots.lookup(n); if (d instanceof L.PDFDict && d.get(L.PDFName.of('Subtype')) === L.PDFName.of('Text')) annots.remove(n); }
    const ocr = p.ocr.filter(l => !isDone(p, doneKey('t', l)));
    if (!p.objs.length && !ocr.length) continue;
    // draw in a plain y-up space the size of the page as shown, whatever the page's own rotation or origin
    const M = mul(inv(own ? p.vt : [1, 0, 0, -1, 0, H]), [1, 0, 0, -1, 0, H]);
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
      else if (o.t === 'path') page.drawSvgPath(o.d, { x: o.x, y: H - o.y, color: o.fill !== 'none' ? col(o.fill) : undefined, borderColor: o.stroke !== 'none' ? col(o.stroke) : undefined, borderWidth: o.stroke !== 'none' ? o.sw : 0 });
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
      page.node.addAnnot(out.context.register(out.context.obj({ Type: 'Annot', Subtype: 'Text', Rect: [x, y - 18, x + 18, y], Contents: L.PDFHexString.fromText(o.text), ...(o.author ? { T: L.PDFHexString.fromText(o.author) } : {}), Name: 'Comment', C: [1, 0.83, 0.23], F: 4 })));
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
function delPages() { const idx = pagesSel(); if (!idx.length) return; if (idx.length >= S.pages.length) return status('A document needs at least one page. Use Close (Ctrl+W) to close it.', true); snap(); S.pages = S.pages.filter((_, i) => !idx.includes(i)); S.selPages.clear(); S.sel = null; build(); }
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
  $('#qinfo').textContent = q ? (S.hits.length ? `${S.hit + 1} / ${S.hits.length}` : 'No results') : ''; $('.tg.find').classList.toggle('has', S.hits.length > 0);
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
const toastEl = h('div', '', document.body); toastEl.id = 'toast'; toastEl.hidden = true;
function toast(text, actions) { // actions: [icon, label, function]
  toastEl.replaceChildren(); h('span', '', toastEl).textContent = text;
  for (const [ic, label, fn] of actions || []) { const b = h('button', '', toastEl); b.innerHTML = icon(ic) + '<span></span>'; b.lastChild.textContent = label; b.onclick = fn; }
  const x = h('button', 'x', toastEl); x.innerHTML = icon('close'); x.title = 'Close'; x.onclick = closeToast; toastEl.hidden = false;
}
function closeToast() { toastEl.hidden = true; if (S.showOcr) { S.showOcr = false; visible.forEach(drawObjs); } }
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.head.append(s); });
async function runOcr() {
  const idx = pagesSel().filter(i => S.pages[i].src != null); if (!idx.length) return;
  try {
    toast(DESKTOP ? 'Text recognition: starting…' : 'Text recognition: loading the engine (needs internet the first time)…');
    if (!window.Tesseract) await loadScript('lib/tesseract.min.js');
    let pageNo = 0;
    const worker = await Tesseract.createWorker($('#ocrLang').value, 1, { ...OCR_LOCAL, logger: m => { if (m.status === 'recognizing text' && !toastEl.hidden) toastEl.firstChild.textContent = `Text recognition: reading page ${pageNo} of the selection… ${Math.round(m.progress * 100)}%`; } });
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
    const where = idx.length === 1 ? `page ${idx[0] + 1}` : `${idx.length} pages`;
    if (!total) { toast(`No text was recognised on ${where}. Text recognition is for scanned pages and photos of text; a page that already has real text does not need it.`); status('Text recognition found nothing'); return; }
    // say what happened and show it: green boxes mark every recognised line until the panel is closed
    S.showOcr = true; goPage(idx[0]); if (S.tool === 'edit') setTool('edit'); else visible.forEach(drawObjs);
    toast(`Text recognised in ${$('#ocrLang').selectedOptions[0].textContent}: ${total} line${total === 1 ? '' : 's'} on ${where} (green boxes). The picture of the page is unchanged, but its text can now be found with Find, and changed or deleted with Edit. Saving keeps it as hidden, searchable text.`,
      [['search', 'Find in it', () => { $('#q').focus(); $('#q').select(); }], ['edit', 'Edit the text', () => openGroup('edit')]]);
    status(`Text recognition: ${total} line(s) on ${where}`);
  } catch (e) { closeToast(); fail(e); }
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
  document.body.dataset.view = v; $('#tabHome').classList.toggle('on', v === 'home'); $('#tabTools').classList.toggle('on', v === 'tools'); renderTabs();
}
function openGroup(g, keepTool) {
  commitEdit();
  if (g === 'combine') { g = 'organize'; $(S.pages.length ? '#fInsert' : '#fOpen').click(); }
  const G = GROUPS.find(x => x.g === g); S.group = G ? g : ''; document.body.dataset.g = S.group; $('#bar2').hidden = !G; $('#gname').textContent = G ? G.name : ''; if (G) { $('#gicon').style.background = G.color; $('#gicon').innerHTML = icon(G.icon); }
  document.querySelectorAll('[data-open]').forEach(b => b.classList.toggle('on', b.dataset.open === S.group));
  if (g === 'organize') document.body.classList.add('nav-open');
  if (S.group !== 'comment') toggleComments(false); renderComments();
  if (G) setView('doc');
  if (!keepTool) setTool(G && G.tool ? G.tool : 'select');
}
$('#rpList').innerHTML = $('#tcGrid').innerHTML = GROUPS.map(G => `<button data-open="${G.g}" title="${G.name}"><i style="background:${G.color}"><svg viewBox="0 0 24 24">${ICONS[G.icon]}</svg></i><span>${G.name}</span></button>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openGroup(b.closest('#rp') && b.dataset.open === S.group ? null : b.dataset.open); }); // in the right pane, a second click on the open tool closes its bar
$('#rpSearch').oninput = e => { const q = e.target.value.toLowerCase(); $('#rpList').querySelectorAll('button').forEach(b => b.hidden = !b.textContent.toLowerCase().includes(q)); };
// everything the Comment tools make, page by page; click an entry to go to it
const isComment = o => !o.key && !o.pdf && o.t !== 'image' && o.t !== 'path' && !(o.t === 'rect' && !o.blend && o.stroke === 'none');
const cmKind = o => o.t === 'note' ? ['note', 'Sticky note'] : o.t === 'text' ? ['text', 'Text'] : o.blend ? ['highlight', 'Highlight'] : o.t === 'ink' ? ['draw', 'Drawing'] : o.t === 'line' ? (o.arrow ? ['arrow', 'Arrow'] : ['line', 'Line']) : o.t === 'ellipse' ? ['ellipse', 'Ellipse'] : ['rect', 'Box'];
// the comment list is a drop-down under the Comments button of the Comment tool bar; it closes on a click elsewhere or Esc
function toggleComments(show) {
  const p = $('#cmPane'); show = show == null ? p.hidden : show; if (show === !p.hidden) return; p.hidden = !show; $('#cmBtn').classList.toggle('on', show);
  if (show) { const r = $('#cmBtn').getBoundingClientRect(); p.style.left = clamp(r.left, 6, innerWidth - 346) + 'px'; p.style.top = r.bottom + 6 + 'px'; renderComments(); }
}
addEventListener('pointerdown', e => { if (!$('#cmPane').hidden && !e.target.closest('#cmPane, #cmBtn')) toggleComments(false); }, true);
let cmTimer = 0;
function touchComments() { clearTimeout(cmTimer); cmTimer = setTimeout(renderComments, 120); }
function renderComments() {
  const total = S.pages.reduce((a, p) => a + p.objs.filter(isComment).length, 0); $('#cmBadge').textContent = total || ''; // the count on the Comments button
  if ($('#cmPane').hidden) return; const list = $('#cmList'), q = $('#cmSearch').value.toLowerCase(); list.replaceChildren(); let n = 0;
  S.pages.forEach((p, i) => {
    const os = p.objs.filter(o => isComment(o) && (cmKind(o)[1] + ' ' + (o.text || '')).toLowerCase().includes(q)); if (!os.length) return;
    h('h5', '', list).textContent = 'Page ' + (i + 1);
    for (const o of os) {
      n++; const [ic, kind] = cmKind(o), row = h('div', 'cm' + (S.sel && S.sel.items.includes(o) ? ' on' : ''), list);
      row.innerHTML = icon(ic) + `<span></span><button title="Delete this comment">${icon('trash')}</button>`;
      const sp = row.querySelector('span'); sp.textContent = (o.text && o.text.trim()) || tr(o.t === 'note' ? 'Empty note' : kind); // the user's own words are never translated, these stand-ins are
      const hasText = !!(o.text && o.text.trim()), info = [hasText || o.t === 'note' ? tr(kind) : '', o.author, o.date ? new Date(o.date).toLocaleDateString() : ''].filter(Boolean).join(' - '); // the kind is not repeated when it already is the title
      if (info) h('small', '', sp).textContent = info; row.firstChild.style.color = o.t === 'text' ? '' : o.stroke && o.stroke !== 'none' ? o.stroke : o.blend ? o.fill : ''; // the icon in the comment's own colour
      row.onclick = e => {
        if (e.target.closest('button')) { setSel(i, [o]); deleteSel(); return; }
        if (S.tool !== 'select') setTool('select');
        const y = o.y != null ? o.y : o.y1 != null ? o.y1 : o.pts[1]; setCur(i); viewer.scrollTop = V[i].wrap.offsetTop + y * S.zoom - viewer.clientHeight / 3;
        setSel(i, [o]); if (o.t === 'note') openNote(i, o); renderComments();
      };
    }
  });
  $('#cmCount').textContent = n ? `${n} comment${n === 1 ? '' : 's'}` : q ? 'No comment matches.' : 'No comments yet. Pick a tool above and click or drag on the page.';
}

// ---------- clipboard for objects ----------
let clip = null, lastNudge = 0;
const isTyping = t => /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
const objOrigin = o => o.t === 'path' ? { x: o.x + o.bx, y: o.y + o.by } : o.t === 'line' ? { x: Math.min(o.x1, o.x2), y: Math.min(o.y1, o.y2) } : o.t === 'ink' ? { x: Math.min(...o.pts.filter((v, n) => n % 2 === 0)), y: Math.min(...o.pts.filter((v, n) => n % 2)) } : { x: o.x, y: o.t === 'text' ? o.y - o.size : o.y };
function pasteObjs(list, pi, pt) { // pt: paste with the first object's corner there; otherwise a little below-right of the original
  if (pi == null) pi = S.cur; const p = S.pages[pi]; if (!p || !list || !list.length) return; commitEdit(); snap();
  let dx = 12, dy = 12; if (pt) { const a = objOrigin(list[0]); dx = pt.x - a.x; dy = pt.y - a.y; }
  const out = list.map(src => { const o = cl(src); moveObj(o, src, dx, dy); delete o.key; delete o.editing; p.objs.push(o); return o; }); clip = out.map(cl); // the next paste steps on again
  if (S.tool !== 'select' && S.tool !== 'edit') setTool('select'); drawObjs(pi); setSel(pi, out);
}
function copyNow() { const os = selObjs(); if (!os.length) return false; clip = os.map(cl); try { navigator.clipboard.writeText(os.map(o => o.text || '').join('\n')).catch(() => {}); } catch (e) {} status('Copied'); return true; }
function zorder(front) { const o = selObj(); if (!o) return; snap(); const a = S.pages[S.sel.pi].objs; a.splice(a.indexOf(o), 1); front ? a.push(o) : a.unshift(o); drawObjs(S.sel.pi); }

// ---------- right-click menus (the browser's own menu is never shown) ----------
let area = 'doc'; // where the keyboard acts: the page area or the thumbnails
const ctx = h('div', '', document.body); ctx.id = 'ctx'; ctx.hidden = true;
const closeMenu = () => { ctx.hidden = true; };
// items: [icon, label, shortcut, action, enabled?] or '-' for a line; falsy entries are skipped
function menu(x, y, items) {
  ctx.replaceChildren();
  for (const it of items.filter(Boolean)) {
    if (it === '-') { if (ctx.lastChild && ctx.lastChild.tagName !== 'HR') h('hr', '', ctx); continue; }
    const b = h('button', '', ctx); b.innerHTML = icon(it[0]) + '<span></span><kbd></kbd>'; b.children[1].textContent = it[1]; b.children[2].textContent = it[2] || ''; b.disabled = it[4] === false;
    b.onpointerdown = e => e.preventDefault(); // the focus stays where it was (a text box, for Cut / Copy / Paste)
    b.onclick = () => { closeMenu(); it[3](); };
  }
  if (ctx.lastChild && ctx.lastChild.tagName === 'HR') ctx.lastChild.remove();
  if (!ctx.children.length) return; ctx.hidden = false; const r = ctx.getBoundingClientRect();
  ctx.style.left = clamp(x, 4, innerWidth - r.width - 4) + 'px'; ctx.style.top = clamp(y, 4, innerHeight - r.height - 4) + 'px';
}
addEventListener('pointerdown', e => { if (!e.target.closest('#ctx')) closeMenu(); if (e.target.closest('aside')) area = 'thumbs'; }, true);
addEventListener('blur', closeMenu); addEventListener('wheel', closeMenu, { passive: true, capture: true }); addEventListener('resize', closeMenu);
const isField = t => t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && /^(text|search|number|password)$/.test(t.type));
function pasteText(t) {
  if (DESKTOP) return window.desktop.paste();
  navigator.clipboard.readText().then(tx => { t.setRangeText(tx, t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input', { bubbles: true })); }).catch(() => status('The browser blocked the clipboard: press Ctrl+V instead', true));
}
addEventListener('contextmenu', e => {
  e.preventDefault(); const t = e.target, x = e.clientX, y = e.clientY;
  if (isField(t)) { // text boxes: the usual editing menu
    const has = t.type !== 'number' && t.selectionStart !== t.selectionEnd;
    return menu(x, y, [['cut', 'Cut', 'Ctrl+X', () => document.execCommand('cut'), has], ['copy', 'Copy', 'Ctrl+C', () => document.execCommand('copy'), has], ['paste', 'Paste', 'Ctrl+V', () => pasteText(t)], '-', ['selall', 'Select All', 'Ctrl+A', () => t.select()]]);
  }
  if ($('dialog[open]') || !S.pages.length) return;
  const th = t.closest('.thumb');
  if (th) { // page thumbnails
    const i = +th.dataset.i; area = 'thumbs'; if (!S.selPages.has(i)) { S.selPages.clear(); S.selPages.add(i); } S.cur = i; updateUI();
    const n = pagesSel().length, s = n > 1 ? ` ${n} Pages` : ' Page';
    return menu(x, y, [['blank', 'Insert Blank Page After', '', blankPage], ['insert', 'Insert PDF After…', 'Ctrl+Shift+I', () => $('#fInsert').click()], '-',
      ['rotl', 'Rotate Left', 'Ctrl+Shift+-', () => rotate(-90)], ['rotr', 'Rotate Right', 'Ctrl+Shift++', () => rotate(90)], '-',
      ['extract', 'Extract' + s + ' as PDF', '', extractPages], ['png', 'Export' + s + ' as PNG', '', exportPng], '-', ['trash', 'Delete' + s, 'Del', delPages, n < S.pages.length]]);
  }
  if (!t.closest('#viewer')) return;
  const view = [['zoomin', 'Zoom In', 'Ctrl++', () => setZoom(S.zoom * 1.2, x, y)], ['zoomout', 'Zoom Out', 'Ctrl+-', () => setZoom(S.zoom / 1.2, x, y)], ['fit', 'Fit Width', 'Ctrl+2', fitWidth], ['fitp', 'Fit Page', 'Ctrl+0', fitPage]];
  const wrap = t.closest('.page'); if (!wrap) return menu(x, y, view);
  const i = +wrap.dataset.i, p = S.pages[i], pt = toPt(e, i), oe = t.closest('.obj'), ht = t.closest('.hint'), hints = V[i].hints; area = 'doc';
  if (t.closest('.npop')) return;
  const tsel = getSelection(); // selected page text (Select tool)
  if (tsel && !tsel.isCollapsed && viewer.contains(tsel.anchorNode)) return menu(x, y, [['copy', 'Copy Text', 'Ctrl+C', () => document.execCommand('copy')], ['highlight', 'Highlight Selection', 'U', highlightSelection]]);
  commitEdit(); setCur(i);
  const inBox = b => b && pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h;
  let item = oe ? p.objs[+oe.dataset.k] : ht && hints ? hintOf(ht, hints) : null;
  if (!item || item.key) item = [...p.objs].reverse().find(o => !o.key && inBox(itemBox(i, o))) || null; // tools in which objects are not clickable
  if (item && !(S.sel && S.sel.pi === i && S.sel.items.includes(item))) { if (S.tool !== 'select' && S.tool !== 'edit') setTool('select'); setSel(i, [item]); }
  else if (!item && S.sel) setSel(null);
  if (!item) return menu(x, y, [['paste', 'Paste Here', 'Ctrl+V', () => pasteObjs(clip, i, pt), !!clip], ['text', 'Add Text Here', 'T', () => addTextAt(i, pt)], ['note', 'Add Sticky Note Here', 'N', () => addNoteAt(i, pt)],
    ['selall', 'Select All on This Page', 'Ctrl+A', selectAll], '-', ...view, '-', ['rotl', 'Rotate Page Left', 'Ctrl+Shift+-', () => { S.selPages.clear(); rotate(-90); }], ['rotr', 'Rotate Page Right', 'Ctrl+Shift++', () => { S.selPages.clear(); rotate(90); }]]);
  const one = S.sel.items.length === 1 ? item : null, os = selObjs().length > 0;
  menu(x, y, [one && (one.t === 'text' || isLine(one)) && ['edit', 'Edit Text', 'Enter', () => openItem(i, one, pt, false)], one && one.t === 'note' && ['note', 'Open Note', 'Enter', () => openNote(i, one)],
    one && one.t === 'image' && ['image', 'Replace Image…', '', () => { signFor = 0; $('#fImg').click(); }], '-',
    ['cut', 'Cut', 'Ctrl+X', () => { if (copyNow()) deleteSel(); }, os], ['copy', 'Copy', 'Ctrl+C', copyNow, os], ['paste', 'Paste Here', 'Ctrl+V', () => pasteObjs(clip, i, pt), !!clip], ['dup', 'Duplicate', 'Ctrl+D', () => pasteObjs(selObjs()), os],
    ['trash', 'Delete', 'Del', deleteSel], '-', one && isObj(one) && ['front', 'Bring to Front', ']', () => zorder(true)], one && isObj(one) && ['back', 'Send to Back', '[', () => zorder(false)]]);
});

// ---------- appearance and settings ----------
function applyTheme() {
  const dark = CFG.theme === 'dark' || (CFG.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.body.dataset.theme = dark ? 'dark' : 'light'; const b = $('#theme'); b.firstChild.outerHTML = icon(dark ? 'sun' : 'moon'); b.querySelector('span').textContent = dark ? 'Light' : 'Dark';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
function openSettings() {
  $('#setOcr').innerHTML = $('#ocrLang').innerHTML;
  $('#setLang').value = CFG.lang; $('#setTheme').value = CFG.theme; $('#setZoom').value = CFG.openZoom; $('#setAuthor').value = CFG.author; $('#setHl').value = CFG.hl; $('#setOcr').value = CFG.ocrLang; $('#setDlg').showModal();
}
function saveSettings() {
  setLang($('#setLang').value);
  Object.assign(CFG, { theme: $('#setTheme').value, openZoom: $('#setZoom').value, author: $('#setAuthor').value.trim(), hl: $('#setHl').value, ocrLang: $('#setOcr').value || CFG.ocrLang });
  $('#ocrLang').value = CFG.ocrLang; applyTheme(); savePrefs(); $('#setDlg').close(); status('Settings saved');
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
on('fit', fitWidth); on('fitp', fitPage); on('findPrev', () => search(-1));
$('#zsel').onchange = e => { const v = e.target.value; if (v === 'fitw') fitWidth(); else if (v === 'fitp') fitPage(); else if (v) setZoom(v / 100); e.target.value = ''; };
on('tabHome', () => setView('home')); on('tabTools', () => setView('tools'));
on('navThumbs', () => document.body.classList.toggle('nav-open')); on('rpToggle', () => document.body.classList.toggle('rp-closed'));
on('gclose', () => openGroup(null)); on('cmBtn', () => toggleComments()); $('#cmSearch').oninput = renderComments;
on('theme', () => { CFG.theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(); savePrefs(); });
on('settings', openSettings); on('setOk', saveSettings); on('setCancel', () => $('#setDlg').close());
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
$('#pnum').onchange = e => { goPage(+e.target.value - 1); updateUI(); }; // a number outside the file snaps to the first or last page
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') search(e.shiftKey ? -1 : 1); });
let qTimer = 0; $('#q').addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(() => search(1), 300); }); // results while typing
document.querySelectorAll('button[data-tool]').forEach(b => b.addEventListener('click', () => { if (b.dataset.tool === 'highlight' && highlightSelection()) return; setTool(b.dataset.tool === S.tool ? 'select' : b.dataset.tool); })); // a second click on the active tool goes back to Select
// Style boxes (colour, width, size): the selected object follows while a value changes ('input'); one undo step per change
// ('change' ends it). Selected PDF text or a PDF drawing is turned into an object first, so it can be styled directly.
let liveSnapped = false;
const LIMITS = { size: [4, 300], sw: [0.5, 24] }; // points: text size and line width stay in the range other PDF editors allow
const limit = (id, v) => clamp(+v || LIMITS[id][0], LIMITS[id][0], LIMITS[id][1]);
function styleObj() {
  let o = selObj(); const it = !o && S.sel && S.sel.items.length === 1 ? S.sel.items[0] : null;
  if (it && (isLine(it) || it.path)) { if (!liveSnapped) { snap(); liveSnapped = true; } const i = S.sel.pi; o = isLine(it) ? makeLine(i, it) : makePath(i, it); S.sel.items = [o]; drawObjs(i); updateProps(); }
  return o;
}
function liveStyle(id, val) {
  S[id] = val; const o = styleObj(); if (!o) return; if (!liveSnapped) { snap(); liveSnapped = true; }
  if (id === 'color') { if (o.t === 'text') o.color = val; else if (o.stroke && o.stroke !== 'none') o.stroke = val; else if (o.fill && o.fill !== 'none') o.fill = val; }
  else if (id === 'sw') { if (o.sw && +val > 0) o.sw = limit('sw', val); }
  else if (o.t === 'text' && +val > 0) o.size = limit('size', val);
  if (activeRestyle) activeRestyle(); else refreshObj(S.sel.pi, o);
}
for (const id of ['color', 'sw', 'size']) {
  $('#' + id).addEventListener('input', e => liveStyle(id, e.target.value));
  $('#' + id).addEventListener('change', e => { // a typed value outside the limits is brought back into them
    if (LIMITS[id]) { const v = String(limit(id, e.target.value)); if (v !== e.target.value) { e.target.value = v; liveStyle(id, v); } S[id] = v; }
    liveSnapped = false; savePrefs();
  });
  if (LIMITS[id]) { $('#' + id).min = LIMITS[id][0]; $('#' + id).max = LIMITS[id][1]; $('#' + id).value = S[id] = String(limit(id, S[id])); }
}
// Number boxes: no browser spin buttons. Two small arrows appear over the box on hover (hold to repeat); the wheel works while it has the focus.
document.querySelectorAll('input[type=number]').forEach(inp => {
  const box = document.createElement('span'); box.className = 'num'; inp.replaceWith(box); box.append(inp);
  const bump = d => { const step = +inp.step || 1, min = inp.min === '' ? -1e9 : +inp.min, max = inp.max === '' ? 1e9 : +inp.max, v = String(Math.round(clamp((+inp.value || 0) + d * step, min, max) * 100) / 100); if (v !== inp.value) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); } };
  for (const d of [1, -1]) {
    const b = h('button', d > 0 ? 'up' : 'dn', box); b.type = 'button'; b.tabIndex = -1; b.innerHTML = icon(d > 0 ? 'up2' : 'dn2'); let t = 0, r = 0, held = false;
    const stop = () => { clearTimeout(t); clearInterval(r); if (held) { held = false; inp.dispatchEvent(new Event('change', { bubbles: true })); backToText(); } };
    // press = one step; keep it pressed = it repeats (the button keeps the pointer, so sliding off it does not stop the repeat)
    b.onpointerdown = e => { if (e.button !== 0) return; e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (err) {} stop(); held = true; bump(d); t = setTimeout(() => { r = setInterval(() => bump(d), 55); }, 320); };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop;
  }
  inp.addEventListener('wheel', e => { if (document.activeElement !== inp) return; e.preventDefault(); bump(e.deltaY < 0 ? 1 : -1); inp.dispatchEvent(new Event('change', { bubbles: true })); }, { passive: false });
});
// Number boxes: hold the left button on the box or its label and move sideways to change the value (Shift = 10x). A plain click still types.
document.querySelectorAll('#sw, #size').forEach(inp => {
  const grip = inp.closest('.pf') || inp; grip.classList.add('scrub');
  grip.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const x0 = e.clientX, v0 = +inp.value || 0, step = +inp.step || 1, min = inp.min === '' ? -1e9 : +inp.min, max = inp.max === '' ? 1e9 : +inp.max; let on = false;
    const move = ev => {
      const dx = ev.clientX - x0; if (!on) { if (Math.abs(dx) < 4) return; on = true; inp.blur(); getSelection().removeAllRanges(); document.body.classList.add('scrubbing'); }
      ev.preventDefault(); const v = String(Math.round(clamp(v0 + Math.round(dx / 5) * step * (ev.shiftKey ? 10 : 1), min, max) * 100) / 100);
      if (inp.value !== v) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); }
    };
    const up = () => { removeEventListener('pointermove', move, true); removeEventListener('pointerup', up, true); if (on) { document.body.classList.remove('scrubbing'); inp.dispatchEvent(new Event('change', { bubbles: true })); backToText(); } };
    addEventListener('pointermove', move, true); addEventListener('pointerup', up, true);
  });
});
// cursors that show what the pointer will do: the tool's icon with a white edge, hot spot at its tip
const cursorOf = (name, x, y) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#fff" stroke-width="4.5">${ICONS[name]}</g><g stroke="#111" stroke-width="1.8">${ICONS[name]}</g></svg>`)}") ${x} ${y}`;
for (const [k, v] of Object.entries({ pipette: ['pipette', 4, 20], draw: ['edit', 4, 20], highlight: ['highlight', 7, 18], note: ['note', 4, 21] })) document.documentElement.style.setProperty('--cur-' + k, cursorOf(...v));
// for Esc: the value a box had when it was entered (noted on entering it, or at the latest just before the first change)
const noteWas = e => { const t = e.target; if (isField(t) && (e.type === 'focusin' || t.dataset.was == null)) t.dataset.was = t.value; };
addEventListener('focusin', noteWas); addEventListener('beforeinput', noteWas, true); addEventListener('focusout', e => { if (isField(e.target)) delete e.target.dataset.was; });
const TOOL_KEYS = { v: 'select', h: 'hand', e: 'edit', t: 'text', u: 'highlight', n: 'note', d: 'draw', r: 'rect', o: 'ellipse', l: 'line', a: 'arrow', w: 'whiteout', b: 'blackout' };
document.querySelectorAll('button[data-tool]').forEach(b => { const k = Object.keys(TOOL_KEYS).find(k => TOOL_KEYS[k] === b.dataset.tool); if (k) b.title += ` (${k.toUpperCase()})`; });
addEventListener('keydown', e => {
  const typing = isTyping(e.target), mod = e.ctrlKey || e.metaKey, sh = e.shiftKey, k = e.key.toLowerCase(), o = selObj();
  if (k === 'escape' && auto) { stopAuto(); return; }
  // Esc in a box, step by step: a search box is emptied first; other boxes get back the value they had when you entered them; the next Esc leaves the box
  if (k === 'escape' && typing && !e.target.closest('.ted, .npop, #cpick')) {
    const t = e.target; e.preventDefault();
    if (t.type === 'search' && t.value) { t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })); if (t.id === 'q') search(1); }
    else if (t.type !== 'search' && t.tagName !== 'SELECT' && t.dataset.was != null && t.value !== t.dataset.was) { t.value = t.dataset.was; t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true })); }
    else if ($('dialog[open]') && t.closest('dialog')) $('dialog[open]').close(); else { t.blur(); backToText(); }
    return;
  }
  if (k === 'escape' && !ctx.hidden) { closeMenu(); return; }
  if (k === 'escape' && !typing && !$('#cmPane').hidden) { toggleComments(false); return; }
  if ($('dialog[open]')) return;
  const go = fn => { e.preventDefault(); fn(); };
  // work everywhere, also while typing
  if (mod && k === 'o') go(() => $('#fOpen').click()); else if (mod && k === 's') go(save); else if (mod && k === 'p') go(printDoc);
  else if (mod && k === 'w') go(() => closeDoc());
  else if (e.ctrlKey && k === 'tab') go(() => { if (DOCS.length > 1) switchDoc(DOCS[(DOCS.indexOf(curDoc) + (sh ? DOCS.length - 1 : 1)) % DOCS.length]); }); else if (mod && k === 'k') go(openSettings);
  else if (mod && !sh && k === 'f') go(() => { setView('doc'); $('#q').focus(); $('#q').select(); });
  else if (k === 'f3' || (mod && k === 'g')) go(() => search(sh ? -1 : 1));
  else if (mod && sh && k === 'n') go(() => { $('#pnum').focus(); $('#pnum').select(); });
  else if (mod && sh && (k === '+' || k === '=')) go(() => rotate(90)); else if (mod && sh && (k === '-' || k === '_')) go(() => rotate(-90));
  else if (mod && sh && k === 'd') go(delPages); else if (mod && sh && k === 'i') go(() => $('#fInsert').click());
  else if (mod && (k === '=' || k === '+')) go(() => setZoom(S.zoom * 1.2)); else if (mod && k === '-') go(() => setZoom(S.zoom / 1.2));
  else if (mod && k === '0') go(fitPage); else if (mod && k === '1') go(() => setZoom(1)); else if (mod && k === '2') go(fitWidth);
  else if (k === 'f4') go(() => document.body.classList.toggle(sh ? 'rp-closed' : 'nav-open'));
  else if (k === 'f1') go(() => $('#helpDlg').showModal());
  else if (mod && o && o.t === 'text' && (k === ']' || k === '[' || (sh && /^[<>.,]$/.test(k)))) go(() => bumpSize(k === ']' || k === '>' || k === '.' ? 1 : -1));
  else if (typing) return;
  else if (mod && k === 'z') go(() => sh ? redo() : undo()); else if (mod && k === 'y') go(redo);
  else if (mod && k === 'd') go(() => pasteObjs(selObjs()));
  else if (mod && sh && k === 'a') go(() => { setSel(null); S.selPages.clear(); updateUI(); });
  else if (mod && k === 'a') go(() => { if (area === 'thumbs') { S.pages.forEach((p, i) => S.selPages.add(i)); updateUI(); } else selectAll(); });
  else if (mod || e.altKey) return;
  else if (k === 'delete' || k === 'backspace') { if (area === 'thumbs' && S.pages.length) go(delPages); else if (S.sel) go(deleteSel); }
  else if (k === 'escape') { if (S.sel) setSel(null); else if (S.tool !== 'select') setTool('select'); else if (S.group) openGroup(null); }
  else if ((k === 'enter' || k === 'f2') && S.sel && S.sel.items.length === 1) go(() => openItem(S.sel.pi, S.sel.items[0]));
  else if (k.startsWith('arrow') && S.sel && area !== 'thumbs') { // nudge everything selected; one undo step per burst
    e.preventDefault(); const n = sh ? 10 : 1, now = performance.now(); if (now - lastNudge > 800) snap(); lastNudge = now;
    const dx = k === 'arrowleft' ? -n : k === 'arrowright' ? n : 0, dy = k === 'arrowup' ? -n : k === 'arrowdown' ? n : 0;
    materialize().catch(fail).then(() => { if (!S.sel) return; selObjs().forEach(x => moveObj(x, cl(x), dx, dy)); drawObjs(S.sel.pi); });
  }
  else if (k.startsWith('arrow') && S.pages.length && (area === 'thumbs' || k === 'arrowleft' || k === 'arrowright')) go(() => { // pages
    const n = clamp(S.cur + (k === 'arrowleft' || k === 'arrowup' ? -1 : 1), 0, S.pages.length - 1);
    if (area === 'thumbs') { if (!sh) S.selPages.clear(); S.selPages.add(n); } goPage(n); updateUI();
  });
  else if ((k === ']' || k === '[') && o) zorder(k === ']');
  else if (k === 'pagedown') go(() => goPage(S.cur + 1)); else if (k === 'pageup') go(() => goPage(S.cur - 1));
  else if (k === 'home') go(() => goPage(0)); else if (k === 'end') go(() => goPage(S.pages.length - 1));
  else if (k === '?') go(() => $('#helpDlg').showModal());
  else if (k === 'i' && S.pages.length) $('#addImg').click(); else if (k === 's' && S.pages.length) $('#sign').click();
  else if (TOOL_KEYS[k] && S.pages.length) setTool(TOOL_KEYS[k]);
});
addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); document.body.classList.add('drop'); } });
addEventListener('dragleave', () => document.body.classList.remove('drop'));
addEventListener('drop', e => {
  document.body.classList.remove('drop'); const f = [...e.dataTransfer.files]; if (!f.length) return; e.preventDefault();
  if (/^image\//.test(f[0].type)) readImage(f[0], 0); else if (S.pages.length && e.target.closest('aside')) insertFiles(f); else openFile(f[0]);
});
addEventListener('beforeunload', e => { if (DOCS.some(docDirty)) { e.preventDefault(); e.returnValue = ''; } });
// ---------- colour picker: opens instead of the Windows colour dialog for every colour box ----------
const PALETTE = ['#000000', '#434343', '#666666', '#999999', '#cccccc', '#ffffff', '#e11d48', '#f03e3e', '#f76707', '#f59f00', '#ffe600', '#94d82d',
  '#2f9e44', '#0ca678', '#1098ad', '#1c7ed6', '#1473e6', '#4263eb', '#7048e8', '#ae3ec9', '#d6336c', '#862e9c', '#5c3d2e', '#a47148'];
const rgbToHex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
const hexToRgb = x => { const n = parseInt(x.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
function rgbToHsv(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); let q = 0; if (d) q = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(q * 60 + 360) % 360, mx ? d / mx : 0, mx]; }
function hsvToRgb(q, sat, val) { const f = n => { const k = (n + q / 60) % 6; return (val - val * sat * Math.max(0, Math.min(k, 4 - k, 1))) * 255; }; return [f(5), f(3), f(1)]; }
const cp = document.createElement('div'); cp.id = 'cpick'; cp.setAttribute('popover', 'manual');
cp.innerHTML = `<canvas class="sv" width="232" height="130"></canvas><input class="hue" type="range" min="0" max="359" value="0" title="Hue">
<div class="cprow"><i class="cpprev"></i><input class="cphex" type="text" maxlength="7" spellcheck="false" title="Colour code, e.g. #1473e6"><button type="button" class="cpdrop" title="Take a colour from anywhere on the screen">${icon('pipette')}<span>Pick a colour</span></button></div>
<div class="cplabel">Colours</div><div class="cpgrid cppal"></div><div class="cplabel">Recently used</div><div class="cpgrid cprecent"></div>
<div class="cprow"><span class="sp"></span><button type="button" class="cpcancel">${icon('close')}<span>Cancel</span></button><button type="button" class="cpok primary">${icon('check')}<span>Done</span></button></div>`;
const cpq = c => cp.querySelector(c), cpSv = cpq('.sv'), cpCtx = cpSv.getContext('2d');
let cpS = null; // open picker: { input, q (hue), sat, val }
const cpHex = () => rgbToHex(...hsvToRgb(cpS.q, cpS.sat, cpS.val));
function cpDraw(keepHex) {
  const w = cpSv.width, hh = cpSv.height; cpCtx.fillStyle = `hsl(${cpS.q} 100% 50%)`; cpCtx.fillRect(0, 0, w, hh);
  let g = cpCtx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); cpCtx.fillStyle = g; cpCtx.fillRect(0, 0, w, hh);
  g = cpCtx.createLinearGradient(0, 0, 0, hh); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); cpCtx.fillStyle = g; cpCtx.fillRect(0, 0, w, hh);
  cpCtx.beginPath(); cpCtx.arc(cpS.sat * w, (1 - cpS.val) * hh, 5, 0, 7); cpCtx.lineWidth = 2; cpCtx.strokeStyle = cpS.val > 0.6 && cpS.sat < 0.5 ? '#000' : '#fff'; cpCtx.stroke();
  cpq('.hue').value = Math.round(cpS.q); cpq('.cpprev').style.background = cpHex(); if (!keepHex) cpq('.cphex').value = cpHex();
  const inp = cpS.input, hex = cpHex(); if (inp.value !== hex) { inp.value = hex; inp.dispatchEvent(new Event('input', { bubbles: true })); } // live: what uses this colour changes now
}
function cpSet(hex, keepHex) { const [q, sat, val] = rgbToHsv(...hexToRgb(hex)); if (sat && val) cpS.q = q; cpS.sat = sat; cpS.val = val; cpDraw(keepHex); } // grey keeps the hue slider where it was
function cpClose() { if (!cpS) return; cpS = null; try { cp.hidePopover(); } catch (e) {} }
function cpUse(hex) { // finish with the colour shown (or the one given)
  if (!cpS) return; const inp = cpS.input; hex = hex || cpHex(); cpClose();
  CFG.recent = [hex, ...CFG.recent.filter(c => c !== hex)].slice(0, 12);
  if (inp.value !== hex) { inp.value = hex; inp.dispatchEvent(new Event('input', { bubbles: true })); }
  inp.dispatchEvent(new Event('change', { bubbles: true })); savePrefs(); backToText();
}
function cpCancel() { // back to the colour it had when the picker opened
  if (!cpS) return; const inp = cpS.input, was = cpS.orig; cpClose();
  if (inp.value !== was) { inp.value = was; inp.dispatchEvent(new Event('input', { bubbles: true })); }
  inp.dispatchEvent(new Event('change', { bubbles: true })); backToText();
}
// Pipette: the pointer becomes a pipette, the colour under it shows at once (also on the selected object), a click takes it.
// Desktop program: any pixel of the window (from a picture of the window). Browsers: the system pipette, or the pages only.
let picking = false;
async function startPipette() {
  const st = cpS; if (!st || picking) return;
  if (!DESKTOP && window.EyeDropper) { try { const m = /#([0-9a-f]{6})/i.exec((await new EyeDropper().open()).sRGBHex); if (m && cpS) cpUse('#' + m[1].toLowerCase()); } catch (e) {} return; }
  picking = true; cp.hidePopover(); let shot = null, k = 1;
  if (DESKTOP) try {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); // the picker is off the screen before the picture is taken
    const im = new Image(); im.src = await window.desktop.capture(); await im.decode();
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; shot = c.getContext('2d', { willReadFrequently: true }); shot.drawImage(im, 0, 0); k = c.width / innerWidth;
  } catch (e) { console.warn(e); shot = null; }
  const ov = document.createElement('div'); ov.id = 'pipette'; ov.setAttribute('popover', 'manual'); ov.innerHTML = '<i hidden></i>'; (st.input.closest('dialog') || document.body).append(ov); ov.showPopover();
  const tip = ov.firstChild;
  const at = e => {
    if (shot) { const d = shot.getImageData(clamp(Math.round(e.clientX * k), 0, shot.canvas.width - 1), clamp(Math.round(e.clientY * k), 0, shot.canvas.height - 1), 1, 1).data; return rgbToHex(d[0], d[1], d[2]); }
    ov.style.pointerEvents = 'none'; const el = document.elementFromPoint(e.clientX, e.clientY); ov.style.pointerEvents = ''; const w = el && el.closest('.page'); if (!w) return null;
    const i = +w.dataset.i, pt = toPt(e, i), c = V[i].canvas, q = c.width / S.pages[i].w;
    try { const d = c.getContext('2d').getImageData(clamp(pt.x * q, 0, c.width - 1), clamp(pt.y * q, 0, c.height - 1), 1, 1).data; return rgbToHex(d[0], d[1], d[2]); } catch (err) { return null; }
  };
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); cpCancel(); status('Colour pick cancelled'); } };
  const end = () => { picking = false; ov.remove(); removeEventListener('keydown', onKey, true); };
  ov.onpointermove = e => { const hex = at(e); tip.hidden = !hex; Object.assign(tip.style, { left: e.clientX + 18 + 'px', top: e.clientY + 18 + 'px', background: hex || 'none' }); if (hex && cpS) cpSet(hex); };
  ov.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); const hex = at(e); end(); if (hex) { cpUse(hex); status('Colour taken: ' + hex); } else { cpCancel(); status('No colour there'); } };
  addEventListener('keydown', onKey, true);
  status(shot ? 'Move over any colour in the window and click to take it. Esc cancels.' : 'Move over a page and click to take its colour. Esc cancels.');
}
function openPicker(inp) {
  cpClose(); (inp.closest('dialog') || document.body).append(cp); // inside an open dialog, or the dialog would block it
  const sw = (box, list) => { box.replaceChildren(); for (const c of list) { const b = h('button', '', box); b.type = 'button'; b.style.background = c; b.title = c; b.onclick = () => cpUse(c); } };
  sw(cpq('.cppal'), PALETTE); sw(cpq('.cprecent'), CFG.recent); cpq('.cprecent').previousElementSibling.hidden = !CFG.recent.length;
  cpS = { input: inp, orig: inp.value, q: 0, sat: 0, val: 0 }; cpSet(inp.value); cp.showPopover();
  const r = inp.getBoundingClientRect(), b = cp.getBoundingClientRect();
  cp.style.left = clamp(r.left, 6, innerWidth - b.width - 6) + 'px'; cp.style.top = (r.bottom + b.height + 8 < innerHeight ? r.bottom + 6 : Math.max(6, r.top - b.height - 6)) + 'px';
}
{
  const svAt = e => { const r = cpSv.getBoundingClientRect(); cpS.sat = clamp((e.clientX - r.left) / r.width, 0, 1); cpS.val = 1 - clamp((e.clientY - r.top) / r.height, 0, 1); cpDraw(); };
  cpSv.addEventListener('pointerdown', e => { cpSv.setPointerCapture(e.pointerId); svAt(e); });
  cpSv.addEventListener('pointermove', e => { if (cpSv.hasPointerCapture(e.pointerId)) svAt(e); });
  cpq('.hue').addEventListener('input', e => { cpS.q = +e.target.value; cpDraw(); });
  cpq('.cphex').addEventListener('input', e => { const m = /^#?([0-9a-f]{6})$/i.exec(e.target.value.trim()); if (m) cpSet('#' + m[1].toLowerCase(), true); });
  cpq('.cpok').onclick = () => cpUse(); cpq('.cpcancel').onclick = cpCancel;
  cp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); cpCancel(); } else if (e.key === 'Enter') { e.preventDefault(); cpUse(); } });
  cpq('.cpdrop').onclick = startPipette;
  addEventListener('click', e => { const t = e.target; if (t.tagName === 'INPUT' && t.type === 'color') { e.preventDefault(); openPicker(t); } }, true); // instead of the system colour dialog
  addEventListener('pointerdown', e => { if (cpS && !picking && !e.target.closest('#cpick') && e.target !== cpS.input) cpUse(); }, true); // a click elsewhere keeps the colour shown
}

// ---------- side panes: drag the edge to resize, double-click it for the default width ----------
// The thumbnails grow with their pane (up to 300 px); the tools pane changes shape by its width (icons only / list / tiles), see app.css.
const PANES = { nav: { v: '--navw', def: 168, min: 120, max: 360 }, rp: { v: '--rpw', def: 240, min: 56, max: 480 } };
function setPane(k, w) { const p = PANES[k]; w = clamp(Math.round(w) || p.def, p.min, p.max); CFG[k + 'w'] = w; document.body.style.setProperty(p.v, w + 'px'); }
document.querySelectorAll('.rz').forEach(rz => {
  const k = rz.dataset.rz;
  rz.addEventListener('pointerdown', e => {
    if (e.button !== 0) return; e.preventDefault(); rz.setPointerCapture(e.pointerId); rz.classList.add('on'); const x0 = e.clientX, w0 = CFG[k + 'w'];
    const move = ev => setPane(k, w0 + (k === 'nav' ? 1 : -1) * (ev.clientX - x0));
    const up = () => { rz.removeEventListener('pointermove', move); rz.removeEventListener('pointerup', up); rz.classList.remove('on'); savePrefs(); };
    rz.addEventListener('pointermove', move); rz.addEventListener('pointerup', up);
  });
  rz.addEventListener('dblclick', () => { setPane(k, PANES[k].def); savePrefs(); });
});
setPane('nav', CFG.navw); setPane('rp', CFG.rpw);

// every search box gets a button that empties it (shown by CSS only while there is text)
document.querySelectorAll('input[type=search]').forEach(inp => {
  const box = document.createElement('span'); box.className = 'sbox'; inp.replaceWith(box); box.append(inp);
  const b = h('button', 'clr', box); b.type = 'button'; b.title = 'Clear'; b.innerHTML = icon('close');
  b.onclick = () => { inp.value = ''; inp.dispatchEvent(new Event('input', { bubbles: true })); if (inp.id === 'q') search(1); inp.focus(); };
});
{ const st = document.createElement('select'); st.id = 'fstyle'; st.title = 'Font style'; st.hidden = true; $('#font').after(st); st.addEventListener('change', e => applyFont(e.target.value)); }
$('#font').addEventListener('change', async e => {
  let v = e.target.value;
  if (v === 'load') { await loadSystemFonts(); setFontUI(S.font); return; }
  if (v.startsWith('fam:')) { const faces = [...SYS].filter(([k, f]) => f.family === v.slice(4)); v = (faces.find(([k, f]) => /^(regular|normal|roman|book)$/i.test(f.style)) || faces[0])[0]; }
  applyFont(v);
});
fillFonts();
loadSystemFonts(true).then(async ok => { // asked quietly at start; where the browser wants a click first, the Font box offers it
  if (ok && S.wantFont && SYS.has(S.wantFont) && await ensureFont(S.wantFont) === S.wantFont) { S.font = S.wantFont; setFontUI(S.font); }
});
setLang(CFG.lang); applyTheme(); setTool('select'); setView('home'); updateUI();
if (DESKTOP) {
  [...$('#ocrLang').options].forEach(o => { if (!/^(eng|tur|eng\+tur)$/.test(o.value)) o.remove(); }); // only the bundled languages
  $('#ocr').title = 'Recognise text on the selected pages (works offline)';
  window.desktop.onOpenFile((name, bytes) => openFile({ name, arrayBuffer: async () => bytes })); // "Open with PaperKit"
  window.desktop.ready();
}
if ([...$('#ocrLang').options].some(o => o.value === CFG.ocrLang)) $('#ocrLang').value = CFG.ocrLang;
$('#ocrLang').addEventListener('change', e => { CFG.ocrLang = e.target.value; savePrefs(); });
window.PK = { S, CFG, SYS, DOCS, setPane, setLang, tr, switchDoc, closeDoc, loadSystemFonts, ensureFont, openBytes, buildPdf, setTool, search, setSel, selectAll, deleteSel, openGroup }; // for the console and tests
})();

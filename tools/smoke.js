// Build check run inside the desktop program's page (see Smoke in shell/Program.cs and the README). Returns a result object.
(async () => {
  const $ = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms)), S = PK.S, R = {};
  R.turkishByDefault = PK.CFG.lang === 'tr' && document.querySelector('#open2').textContent.trim(); PK.setLang('en'); // the checks below read English status texts
  R.desktop = !!window.desktop; R.origin = location.origin; R.promptReplaced = !!$('#askDlg');
  R.ocrLanguages = [...$('#ocrLang').options].map(o => o.value);
  // a "scanned" page: text as a picture
  const c = document.createElement('canvas'); c.width = 1200; c.height = 600; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 600); x.fillStyle = '#000'; x.font = '48px Georgia';
  x.fillText('Scanned invoice number 4821', 60, 150); x.fillText('Toplam tutar: 315 lira', 60, 300);
  const d = await PDFLib.PDFDocument.create(); d.addPage([600, 300]).drawImage(await d.embedPng(c.toDataURL()), { x: 0, y: 0, width: 600, height: 300 });
  await PK.openBytes(await d.save(), 'scan.pdf'); R.opened = S.pages.length === 1;
  R.realWorker = !window.pdfjsWorker; // PDF parsing off the main thread
  $('#ocr').click();
  for (let k = 0; k < 100; k++) { await wait(1000); if (/Text recognition: [0-9]|found nothing|Error/.test($('#status').textContent)) break; }
  R.ocrStatus = $('#status').textContent; R.ocrText = S.pages[0].ocr.map(l => l.text);
  S.pages[0].objs.push({ t: 'text', x: 40, y: 250, size: 18, color: '#c2255c', font: 'sans', text: 'Eklenen yazı: ğüşiöç' });
  // fonts of this computer: list them, write text in Arial Bold, and match a PDF's own Times Bold when editing
  try { R.windowPicture = (await window.desktop.capture()).length > 2000; } catch (e) { R.windowPicture = String(e); }
  R.fontsRead = await PK.loadSystemFonts(true); R.fontFaces = PK.SYS.size; R.eyeDropper = !!window.EyeDropper;
  const arial = [...PK.SYS].find(([k, f]) => f.family === 'Arial' && /^bold$/i.test(f.style));
  if (arial && await PK.ensureFont(arial[0]) === arial[0]) { R.arialBold = arial[0]; S.pages[0].objs.push({ t: 'text', x: 40, y: 280, size: 14, color: '#000000', font: arial[0], text: 'Arial kalın: ğüşiöç İı' }); }
  const out = await PK.buildPdf(), pdf = await pdfjsLib.getDocument({ data: out }).promise;
  R.savedText = (await (await pdf.getPage(1)).getTextContent()).items.map(i => i.str).filter(t => t.trim());
  { // which fonts ended up in the saved file
    const pg = await pdf.getPage(1), c2 = document.createElement('canvas'), vp = pg.getViewport({ scale: 1 }); c2.width = vp.width; c2.height = vp.height;
    await pg.render({ canvasContext: c2.getContext('2d'), viewport: vp }).promise; const tc = await pg.getTextContent();
    R.savedFonts = [...new Set(tc.items.map(i => { try { return pg.commonObjs.get(i.fontName).name; } catch (e) { return '?'; } }))];
  }
  { // editing text of a PDF set in Times Bold should pick this computer's Times New Roman Bold
    const d2 = await PDFLib.PDFDocument.create(), f2 = await d2.embedFont(PDFLib.StandardFonts.TimesRomanBold); d2.addPage([400, 200]).drawText('Bold Times heading', { x: 30, y: 150, size: 18, font: f2 });
    S.dirty = false; await PK.openBytes(await d2.save(), 'times.pdf'); PK.openGroup('edit');
    for (let k = 0; k < 60 && !document.querySelector('.hint'); k++) await wait(500);
    await wait(1500); const hint = document.querySelector('.hint');
    if (hint) { const r = hint.getBoundingClientRect(), ev = (ty, tg) => tg.dispatchEvent(new PointerEvent(ty, { bubbles: true, clientX: r.left + 20, clientY: r.top + r.height / 2, button: 0 })); ev('pointerdown', hint); ev('pointerup', window); for (let k = 0; k < 40 && !document.querySelector('.ted'); k++) await wait(250); const o = S.pages[0].objs.find(x => x.t === 'text'); R.matchedFont = o && o.font; R.editorFont = document.querySelector('.ted') && getComputedStyle(document.querySelector('.ted')).fontFamily; }
    else R.matchedFont = 'no hint (window hidden?)';
  }
  R.savedBytes = out.length;
  return R;
})()

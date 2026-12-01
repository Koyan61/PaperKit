// Build check run inside the desktop program's page (see smokeTest in desktop/main.js). Returns a result object.
(async () => {
  const $ = s => document.querySelector(s), wait = ms => new Promise(r => setTimeout(r, ms)), S = PK.S, R = {};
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
  for (let k = 0; k < 100; k++) { await wait(1000); if (/found|Error/.test($('#status').textContent)) break; }
  R.ocrStatus = $('#status').textContent; R.ocrText = S.pages[0].ocr.map(l => l.text);
  S.pages[0].objs.push({ t: 'text', x: 40, y: 250, size: 18, color: '#c2255c', font: 'sans', text: 'Eklenen yazı: ğüşiöç' });
  const out = await PK.buildPdf(), pdf = await pdfjsLib.getDocument({ data: out }).promise;
  R.savedText = (await (await pdf.getPage(1)).getTextContent()).items.map(i => i.str).filter(t => t.trim());
  R.savedBytes = out.length;
  return R;
})()

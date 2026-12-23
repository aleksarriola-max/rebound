/* A printable recovery card the clinic hands over: an original design, a QR to the patient's plan, the confirmed
   dates on the back and when to call the clinic. Two A6 sides on one A4 page, cut along the line. */
import QRCode from 'qrcode';

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function cardHtml({ qrSvg, proc, lines, words = '' }) {
  const items = lines.map(l => `<li>${esc(l)}</li>`).join('');
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>REBOUND recovery card</title><style>
@page{size:A4;margin:12mm}body{font-family:Helvetica,Arial,sans-serif;color:#0E1B2B;margin:0}
.side{width:148mm;height:105mm;box-sizing:border-box;border:1px dashed #9aa7b4;border-radius:6mm;padding:9mm 10mm;margin:0 auto 10mm;position:relative;overflow:hidden}
.front{background:#0E1B2B;color:#fff;display:flex;gap:8mm;align-items:center}
.wm{letter-spacing:.3em;color:#5FD0DC;font-weight:700;font-size:10pt}
h1{font-size:20pt;line-height:1.15;margin:3mm 0 2mm}.sub{font-size:10pt;color:#B9C6D6;margin:0}
.qr{background:#fff;border-radius:4mm;padding:3mm;width:46mm;flex:none}.qr svg{display:block;width:100%;height:auto}
.ring{position:absolute;right:-18mm;bottom:-18mm;width:56mm;height:56mm;border-radius:50%;border:5mm solid #1E3148;border-top-color:#5FD0DC}
h2{font-size:12pt;margin:0 0 3mm}ul{margin:0 0 4mm 5mm;padding:0;font-size:10pt;line-height:1.5}.call{font-size:10pt;background:#FFF1F0;border-radius:3mm;padding:3mm 4mm}
.fine{position:absolute;bottom:5mm;left:10mm;right:10mm;font-size:7.5pt;color:#5A6778}
</style></head><body>
<div class="side front"><div><div class="wm">REBOUND</div><h1>Your recovery<br>starts here.</h1><p class="sub">${esc(proc)} · scan before you leave the clinic. Your plan opens with your clinician's dates.</p></div><div class="qr">${qrSvg}</div><div class="ring"></div></div>
<div class="side"><h2>Your dates</h2><ul>${items}</ul>${words ? `<p style="font-size:10pt;margin:0 0 3mm">Clinic seal: <b>${esc(words)}</b>. Your phone should show the same four words.</p>` : ''}
<div class="call"><b>Call your clinic the same day</b> for worsening pain, spreading swelling, oozing, blisters or fever.</div>
<p class="fine">Prototype with demo data. Education and support only, never a medical assessment. Your clinician's instructions always come first.</p></div>
</body></html>`;
}
export async function printCard({ url, proc, lines, words }) {
  const qrSvg = await QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0E1B2B', light: '#FFFFFF' } });
  const w = window.open('', '_blank'); if (!w) return false;
  w.document.open(); w.document.write(cardHtml({ qrSvg, proc, lines, words })); w.document.close();
  setTimeout(() => { try { w.focus(); w.print(); } catch (e) { /* printing blocked */ } }, 300);
  return true;
}

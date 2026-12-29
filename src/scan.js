/* Reads a barcode from a video or a picture. The phone's own reader when it has one; a small library otherwise, loaded only when someone scans. */
let lib = null;
async function reader() {
  if (lib) return lib;
  try { if (typeof BarcodeDetector !== 'undefined' && (await BarcodeDetector.getSupportedFormats()).includes('ean_13')) { const d = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); return (lib = async cv => { const r = await d.detect(cv); return r[0] ? r[0].rawValue : null; }); } } catch (e) { /* use the library */ }
  const z = await import('@zxing/library'), h = new Map([[z.DecodeHintType.POSSIBLE_FORMATS, [z.BarcodeFormat.EAN_13, z.BarcodeFormat.EAN_8, z.BarcodeFormat.UPC_A, z.BarcodeFormat.UPC_E]], [z.DecodeHintType.TRY_HARDER, true]]), m = new z.MultiFormatReader(); m.setHints(h);
  return (lib = async cv => { try { return m.decode(new z.BinaryBitmap(new z.HybridBinarizer(new z.HTMLCanvasElementLuminanceSource(cv)))).getText(); } catch (e) { return null; } });
}
export async function readCode(src, w, h) { const k = Math.min(1, 1280 / Math.max(w, h)), cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext('2d', { willReadFrequently: true }).drawImage(src, 0, 0, cv.width, cv.height); return (await reader())(cv); }
export async function readFile(file) { const u = URL.createObjectURL(file), i = new Image(); try { await new Promise((y, n) => { i.onload = y; i.onerror = n; i.src = u; }); return await readCode(i, i.naturalWidth, i.naturalHeight); } finally { URL.revokeObjectURL(u); } }

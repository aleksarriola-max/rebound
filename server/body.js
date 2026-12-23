/* Reads a JSON body and stops as soon as it is larger than max, whether or not the sender declared its size. */
export async function readJson(request, max) {
  if ((+request.headers.get('content-length') || 0) > max) return { status: 413, error: 'too_large' };
  const rd = request.body && request.body.getReader(), dec = new TextDecoder(); let n = 0, s = '';
  if (rd) for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    n += value.byteLength; if (n > max) { rd.cancel().catch(() => {}); return { status: 413, error: 'too_large' }; }
    s += dec.decode(value, { stream: true });
  }
  try { return { value: JSON.parse(s + dec.decode()) }; } catch { return { status: 400, error: 'invalid_json' }; }
}

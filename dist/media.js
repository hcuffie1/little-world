/** Local media limits and cancellation. No network or persistence. */
export const MAX_FILE_BYTES = 12 * 1024 * 1024;
export const MAX_PIXELS = 16_000_000;
export function validateDimensions(width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
      width > 8192 || height > 8192 || width * height > MAX_PIXELS)
    throw new Error("Choose a photo up to 16 megapixels and 8192 pixels per side.");
  return { width, height };
}
export function inspectImage(bytes) {
  const b = new Uint8Array(bytes), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (b.length > MAX_FILE_BYTES || b.length < 24) throw new Error("Choose a JPEG or PNG up to 12 MB.");
  if ([137,80,78,71,13,10,26,10].every((n,i) => b[i] === n)) {
    if (v.getUint32(8) !== 13 || String.fromCharCode(...b.slice(12,16)) !== "IHDR")
      throw new Error("Invalid PNG header.");
    return { type: "image/png", ...validateDimensions(v.getUint32(16),v.getUint32(20)) };
  }
  if (b[0] === 255 && b[1] === 216) {
    let pos = 2;
    while (pos + 3 < b.length) {
      if (b[pos++] !== 255) break;
      while (b[pos] === 255) pos++;
      const marker = b[pos++];
      if (marker === 217 || marker === 218) break;
      if (marker === 1 || (marker >= 208 && marker <= 215)) continue;
      if (pos + 2 > b.length) break;
      const length = v.getUint16(pos);
      if (length < 2 || pos + length > b.length) break;
      if ([192,193,194].includes(marker)) {
        if (length < 8) break;
        return { type: "image/jpeg", ...validateDimensions(v.getUint16(pos+5),v.getUint16(pos+3)) };
      }
      pos += length;
    }
  }
  throw new Error("Choose a valid JPEG or PNG. Convert HEIC, SVG, GIF, or WebP first.");
}
export function createMediaSession() {
  let version = 0;
  const cleanups = new Set();
  return {
    cancel() { version++; for (const fn of cleanups) fn(); cleanups.clear(); return version; },
    current(ticket) { return ticket === version; },
    cleanup(fn) { cleanups.add(fn); return () => cleanups.delete(fn); },
  };
}
export function stopTracks(stream) { stream?.getTracks().forEach(track => track.stop()); }

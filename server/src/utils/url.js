// server/src/utils/url.js
export function absoluteUrl(req, filePath) {
  if (!filePath) return null;
  // ถ้าเป็น URL เต็มอยู่แล้ว
  if (/^https?:\/\//i.test(filePath)) return filePath;

  const proto = req.headers['x-forwarded-proto'] || req.protocol;
  const host  = req.headers['x-forwarded-host']  || req.get('host');

  const base = `${proto}://${host}`.replace(/\/+$/, '');
  const p    = String(filePath).replace(/^\/+/, '/');
  return base + p;
}

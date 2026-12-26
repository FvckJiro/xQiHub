const crypto = require('node:crypto');
const redis = require('../lib/store');

const MAX_BYTES = 900 * 1024;
const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const admin = process.env.ADMIN_PASSWORD;
  if (!admin) return res.status(500).json({ error: 'ADMIN_PASSWORD is not set' });

  try {
    const { password, code } = req.body || {};
    if (!crypto.timingSafeEqual(hash(password), hash(admin)))
      return res.status(401).json({ error: 'Wrong password' });
    if (typeof code !== 'string' || !code.trim())
      return res.status(400).json({ error: 'Script is empty' });
    if (Buffer.byteLength(code) > MAX_BYTES)
      return res.status(413).json({ error: 'Script is over 900 KB' });
    await redis('SET', 'script:main', code);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

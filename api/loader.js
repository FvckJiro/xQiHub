const crypto = require('node:crypto');
const redis = require('../lib/store');
const blocked = require('../lib/blocked');

const ALLOWED_UA = (process.env.ALLOWED_UA || 'roblox').toLowerCase();

const bootstrap = (host, token) => `local function hooked(f)
  if type(isfunctionhooked) ~= "function" then return false end
  local ok, r = pcall(isfunctionhooked, f)
  return ok and r
end
if hooked(loadstring) or hooked(game.HttpGet) then return warn("[loader] blocked: hook detected") end
return loadstring(game:HttpGet("https://${host}/loader?t=${token}"))(...)`;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'User-Agent');

  const ua = String(req.headers['user-agent'] || '');
  if (!ua.toLowerCase().includes(ALLOWED_UA)) {
    console.log('blocked user-agent:', ua);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(blocked);
  }

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  const fail = (msg) => res.status(200).send(`warn("[loader] ${msg}")`);
  try {
    const { t } = req.query;
    if (t) {
      // single use: the code is deleted as it is read
      const id = /^[a-f0-9]{32}$/.test(t) ? await redis('GETDEL', `token:${t}`) : null;
      const code = id ? await redis('GET', `script:${id}`) : null;
      return code == null ? fail('link expired') : res.status(200).send(code);
    }
    const id = String(req.query.id || '');
    const host = String(req.headers.host || '');
    if (!/^(main|[a-f0-9]{24})$/.test(id) || !/^[\w.-]+$/.test(host) || !(await redis('EXISTS', `script:${id}`)))
      return fail('script not found');
    const token = crypto.randomBytes(16).toString('hex');
    await redis('SET', `token:${token}`, id, 'EX', 30);
    res.status(200).send(bootstrap(host, token));
  } catch (e) {
    console.error(e);
    fail('server error, check Vercel logs');
  }
};

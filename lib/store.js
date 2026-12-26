const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

function assertConfigured() {
  if (URL_ && TOKEN) return;
  const seen = Object.keys(process.env).filter((k) => /REDIS|KV_|UPSTASH|STORAGE/i.test(k));
  throw new Error(`database env vars are not set; matching names seen: ${seen.join(', ') || 'none'}`);
}

async function post(path, body) {
  assertConfigured();
  const r = await fetch(URL_ + path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const j = await r.json();
  if (!r.ok) throw new Error((j && j.error) || `database HTTP ${r.status}`);
  return j;
}

async function redis(...cmd) {
  const j = await post('', cmd);
  if (j.error) throw new Error(j.error);
  return j.result;
}

// several commands, one network round trip; returns the results in order
redis.pipeline = async (...cmds) => {
  const arr = await post('/pipeline', cmds);
  return arr.map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result;
  });
};

// GETDEL token:<t>, then GET script:<id>, atomically in one round trip
const TAKE_SCRIPT = `local id = redis.call('GETDEL', KEYS[1])
if not id then return false end
return redis.call('GET', 'script:' .. id)`;
redis.takeScript = (token) => redis('EVAL', TAKE_SCRIPT, 1, `token:${token}`);

module.exports = redis;

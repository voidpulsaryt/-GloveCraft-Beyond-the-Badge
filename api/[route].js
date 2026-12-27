// Passes the website's questions to the Badge Link mod. Change the address in data/site.json, or set BADGELINK_URL in Vercel if the mod has its own port.
const site = require('../data/site.json');
const BASE = (process.env.BADGELINK_URL || 'http://' + site.server + (/:\d+$/.test(site.server) ? '' : ':25565')).replace(/\/$/, '') + '/btb/';
module.exports = async (req, res) => {
  const route = String(req.query.route || ''), q = req.query, say = (n, o) => { res.setHeader('Cache-Control', 'no-store'); res.status(n).json(o); };
  let path = route, cache = 'no-store'; const headers = { 'X-Badge-Visitor': String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim().slice(0, 64) || 'unknown' };
  if (process.env.BADGELINK_KEY) headers['X-Badge-Key'] = process.env.BADGELINK_KEY.trim();
  if (route === 'live') cache = 'public, max-age=0, s-maxage=10, stale-while-revalidate=30';
  else if (route === 'map') cache = 'public, max-age=0, s-maxage=20, stale-while-revalidate=60';
  else if (route === 'shops') cache = 'public, max-age=0, s-maxage=20, stale-while-revalidate=60';
  else if (route === 'player') { const n = String(q.n || ''); if (n && !/^[A-Za-z0-9_.]{1,32}$/.test(n)) return say(404, { error: 'player' }); if (n) path += '?n=' + n; cache = 'public, max-age=0, s-maxage=20, stale-while-revalidate=60'; }
  else if (route === 'players') cache = 'public, max-age=0, s-maxage=2, stale-while-revalidate=4';
  else if (route === 'tile') {
    if (!/^[a-z0-9_]{1,60}$/.test(q.w || '') || !/^-?\d{1,6}\.-?\d{1,6}$/.test(q.t || '')) return say(400, { error: 'tile' });
    path += `?w=${q.w}&t=${q.t}` + (/^[012b]$/.test(q.l || '') ? `&l=${q.l}&k=${q.k === 'd' ? 'd' : 'c'}` : `&far=${q.far === '1' ? 1 : 0}`); cache = 'public, max-age=3600, s-maxage=86400';
  } else if (route === 'login') {
    if (req.method !== 'POST') return say(405, { error: 'method' });
    const code = String((req.body && req.body.code) || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 8) return say(403, { error: 'code' });
    path += '?code=' + code;
  } else if (['me', 'logout', 'pc', 'chat', 'say'].includes(route)) {
    const m = /^Bearer ([0-9a-f]{64})$/.exec(req.headers.authorization || ''); if (!m) return say(401, { error: 'signin' }); headers.Authorization = 'Bearer ' + m[1];
    if (route === 'chat') path += '?since=' + (/^\d{1,16}$/.test(q.since || '') ? q.since : 0);
    if (route === 'say') {
      if (req.method !== 'POST') return say(405, { error: 'method' });
      const text = String((req.body && req.body.text) || '').trim().slice(0, 200); if (!text) return say(400, { error: 'empty' });
      headers['X-Badge-Say'] = Buffer.from(text, 'utf8').toString('base64url');
    }
  } else return say(404, { error: 'route' });
  try {
    const r = await fetch(BASE + path, { headers, signal: AbortSignal.timeout(7000), redirect: 'error' }), type = r.headers.get('content-type') || '';
    if (!/^(application\/json|image\/png)/.test(type)) return say(502, { error: 'offline' });
    res.setHeader('Cache-Control', r.ok ? cache : 'no-store'); res.setHeader('Content-Type', type); res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(r.status).send(Buffer.from(await r.arrayBuffer()));
  } catch { say(502, { error: 'offline' }); }
};

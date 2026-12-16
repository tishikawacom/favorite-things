import { createRemoteJWKSet, jwtVerify } from 'jose';

const CLIENT_ID = '327521197874-aqltg1d35fjk153a50pqg0hvkbnaninn.apps.googleusercontent.com';
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const json = (value, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/ranking') return env.ASSETS.fetch(request);
    if (!['GET', 'PUT'].includes(request.method)) return json({error:'Method not allowed'},405);
    const token = request.headers.get('Authorization')?.match(/^Bearer (.+)$/)?.[1];
    if (!token || token.length > 8192) return json({error:'Unauthorized'},401);
    let user;
    try {
      const result = await jwtVerify(token, keys, { audience: CLIENT_ID, issuer: ['https://accounts.google.com', 'accounts.google.com'] });
      user = result.payload.sub;
      if (!user) throw new Error('Missing subject');
    } catch { return json({error:'Unauthorized'},401); }
    try {
      if (request.method === 'GET') {
        const row = await env.DB.prepare('SELECT data, version FROM rankings WHERE user_id = ?').bind(user).first();
        return json(row ? {user,data:JSON.parse(row.data), version:row.version} : {user,data:null,version:0});
      }
      if (request.headers.get('Origin') !== url.origin) return json({error:'Forbidden'},403);
      const reader = request.body?.getReader();
      if (!reader) return json({error:'Invalid data'},400);
      let size = 0, text = '';
      const decoder = new TextDecoder();
      for (;;) {
        const {done,value} = await reader.read();
        if (done) break;
        size += value.length;
        if (size > 300000) { await reader.cancel(); return json({error:'Request too large'},413); }
        text += decoder.decode(value,{stream:true});
      }
      text += decoder.decode();
      let payload;
      try { payload = JSON.parse(text); } catch { return json({error:'Invalid data'},400); }
      if (!payload || !Number.isSafeInteger(payload.version) || payload.version < 0 || !payload.data || !Array.isArray(payload.data.categories) || typeof payload.data.active !== 'string') return json({error:'Invalid data'},400);
      const body = JSON.stringify(payload.data);
      if (new TextEncoder().encode(body).length > 250000) return json({error:'Request too large'},413);
      let result;
      if (payload.version === 0) {
        result = await env.DB.prepare('INSERT INTO rankings (user_id, data, version) VALUES (?, ?, 1) ON CONFLICT(user_id) DO NOTHING').bind(user,body).run();
      } else {
        result = await env.DB.prepare('UPDATE rankings SET data = ?, version = version + 1 WHERE user_id = ? AND version = ?').bind(body,user,payload.version).run();
      }
      if (!result.meta.changes) return json({error:'Conflict'},409);
      return json({version:payload.version+1});
    } catch (error) {
      console.error(JSON.stringify({message:'ranking API failed',error:String(error)}));
      return json({error:'Unable to save'},500);
    }
  }
};

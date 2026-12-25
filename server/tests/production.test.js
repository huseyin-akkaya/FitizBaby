import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../app.js';
import { pool } from '../db/pool.js';

const enabled = process.env.NODE_ENV === 'production' && Boolean(process.env.FITIZBABY_TEST_DATABASE_URL);
test('Production: rejects plain HTTP and uses Secure host-only session cookies behind trusted TLS proxy', { skip: !enabled }, async t => {
  const realFetch = globalThis.fetch;
  const email = 'production-' + Date.now() + '@example.test';
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (url.startsWith('http://127.0.0.1:')) return realFetch(url, options);
    assert.equal(options.headers.Origin, 'https://localhost');
    const data = JSON.parse(options.body);
    assert.equal(data.email, email);
    if (url.endsWith('/email-otp/send-verification-otp')) {
      assert.deepEqual(data, { email, type: 'sign-in' });
      return Response.json({ success: true });
    }
    assert.ok(url.endsWith('/sign-in/email-otp'));
    assert.deepEqual(Object.keys(data), ['email', 'otp']);
    if (data.otp === '111111') throw new Error('network');
    if (data.otp === '222222') return Response.json({user:{email:'wrong@example.test',emailVerified:true}});
    if (data.otp === '333333') return Response.json({user:{email,emailVerified:false}});
    if (data.otp !== '123456') return Response.json({}, {status:400});
    return Response.json({user:{email,emailVerified:true}});
  });
  const server = createApp(pool).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    assert.equal((await fetch(base + '/api/v1/auth/me')).status, 400);
    const post = (path, data) => fetch(base + '/api/v1/auth/' + path, {method:'POST', headers:{Origin:'https://localhost','Content-Type':'application/json','X-Forwarded-Proto':'https'}, body:JSON.stringify(data)});
    const register = code => post('register', { name: 'Şule Işık', email, password:'Only-test-production-passphrase!', code });
    assert.equal((await register()).status, 400);
    assert.equal((await post('registration-code', {email})).status, 200);
    assert.equal((await post('registration-code', {email})).status, 429);
    assert.equal((await register('000000')).status, 400);
    for (const code of ['111111','222222','333333']) assert.equal((await register(code)).status, 503);
    const response = await register('123456');
    assert.equal(response.status, 201);
    const cookie = response.headers.get('set-cookie');
    assert.match(cookie, /^__Host-fitizbaby_session=/);
    assert.match(cookie, /; Secure/); assert.match(cookie, /; HttpOnly/); assert.match(cookie, /SameSite=Lax/);
    assert.ok(!/Domain=/i.test(cookie));
    // A mobile client signs in separately after registering in the web browser.
    const user = (await response.json()).user;
    assert.equal(user.emailVerified, true);
    const login = await fetch(base + '/api/v1/auth/login', {
      method: 'POST',
      headers: { Origin: 'https://localhost', 'Content-Type': 'application/json', 'X-Forwarded-Proto': 'https' },
      body: JSON.stringify({ email: user.email, password: 'Only-test-production-passphrase!' }),
    });
    assert.equal(login.status, 200);
    const headers = {
      'X-Forwarded-Proto': 'https',
      'X-FitizBaby-Account': user.id,
      Cookie: login.headers.get('set-cookie').split(';')[0],
    };
    const guest = await fetch(base + '/api/v1/products/catalog', { headers: { 'X-Forwarded-Proto': 'https' } });
    assert.equal(guest.status, 401);
    const catalog = await fetch(base + '/api/v1/products/catalog', { headers });
    assert.equal(catalog.status, 200);
    const { products, userId } = await catalog.json();
    assert.equal(userId, user.id);
    assert.ok(products.length > 0);
    for (const path of ['products', 'favorites']) {
      const result = await fetch(base + '/api/v1/' + path, { headers });
      assert.equal(result.status, 200);
      assert.equal((await result.json()).userId, user.id);
    }
    const status=await fetch(base+'/api/v1/auth/recovery-status',{headers:{'X-Forwarded-Proto':'https'}});
    assert.equal((await status.json()).delivery,'disabled');
    const forgot=await fetch(base+'/api/v1/auth/forgot-password',{method:'POST',headers:{Origin:'https://localhost','Content-Type':'application/json','X-Forwarded-Proto':'https'},body:JSON.stringify({email:'production-missing@example.test'})});
    assert.equal(forgot.status,503);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
test('Registered addresses never request or consume a Neon code', { skip: !enabled }, async t => {
  const email = 'existing-' + Date.now() + '@example.test';
  const inserted = await pool.query('INSERT INTO users (display_name, email, password_hash) VALUES ($1, $2, $3) RETURNING id', ['Original', email, 'fixture']);
  const realFetch = globalThis.fetch;
  const provider = t.mock.method(globalThis, 'fetch', async () => Response.json({success: true}));
  const server = createApp(pool).listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const base = 'http://127.0.0.1:' + server.address().port + '/api/v1/auth/';
    const headers = { Origin:'https://localhost', 'Content-Type':'application/json', 'X-Forwarded-Proto':'https' };
    for (const address of [email, '  ' + email.toUpperCase() + '  ']) {
      const signup = {name:'Another', email:address, password:'Another-production-passphrase!'};
      for (const [path, body] of [['registration-code',{email:address}], ['register',signup], ['register',{...signup,code:'123456'}]]) {
        const response = await realFetch(base + path, {method:'POST', headers, body:JSON.stringify(body)});
        assert.equal(response.status, 409);
        assert.equal((await response.json()).error.code, 'EMAIL_ALREADY_REGISTERED');
        assert.equal(response.headers.has('set-cookie'), false);
      }
    }
    assert.equal(provider.mock.callCount(), 0);
    const account = await pool.query('SELECT id, display_name, password_hash FROM users WHERE email=$1', [email]);
    assert.deepEqual(account.rows, [{id:inserted.rows[0].id, display_name:'Original', password_hash:'fixture'}]);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test.after(async () => { await pool?.end(); });

import { once } from 'node:events';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';
import { mountSite } from '../site.js';

test('Built SPA: direct registration, assets, API routing and private files', async () => {
  const app = createApp(null); // Deliberately unavailable database
  mountSite(app);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    const root = await fetch(base + '/');
    assert.equal(root.status, 200);
    const html = await root.text();
    const script = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
    assert.ok(script);
    assert.equal((await fetch(base + script)).status, 200);
    const reader = await fetch(base + '/ocr/worker.min.js');
    assert.equal(reader.status, 200);
    assert.match(reader.headers.get('content-security-policy'), /wasm-unsafe-eval/);
    assert.doesNotMatch(root.headers.get('content-security-policy'), /wasm-unsafe-eval/);
    assert.equal((await fetch(base + '/ocr/tur.traineddata.gz')).status, 200);
    for (const path of ['/etiket', '/register', '/login', '/today', '/products/1']) {
      assert.equal(await (await fetch(base + path)).text(), html);
    }
    for (const path of ['/.env', '/.env.mail', '/server/config.js', '/assets/missing.js']) {
      assert.equal((await fetch(base + path)).status, 404);
    }
    const missing = await fetch(base + '/api/unknown');
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).error.code, 'NOT_FOUND');
    assert.equal((await fetch(base + '/api/v1/products/catalog')).status, 503);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

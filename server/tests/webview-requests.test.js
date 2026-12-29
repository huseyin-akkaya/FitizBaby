import test from 'node:test';
import assert from 'node:assert/strict';
import {timedJson} from '../../src/services/timedJson.js';
import {favoritesRequest} from '../../src/services/favoritesApi.js';
import {productsRequest} from '../../src/services/productsApi.js';

test('K1 · account requests work without static AbortSignal helpers', async t => {
  const descriptors = Object.getOwnPropertyDescriptors(AbortSignal);
  t.after(() => Object.defineProperties(AbortSignal,descriptors));
  for (const key of ['any','timeout']) Object.defineProperty(AbortSignal,key,{value:undefined, configurable:true});
  const controller = new AbortController();
  const calls = [];
  t.mock.method(globalThis,'fetch', async (url, options) => {
    assert.equal(options.credentials,'same-origin');
    assert.equal(options.headers['X-FitizBaby-Account'],'member');
    calls.push(url);
    return Response.json({userId:'member',productIds:['7'],products:[]});
  });
  assert.deepEqual(await favoritesRequest('member',undefined,false,controller.signal),[7]);
  assert.deepEqual((await productsRequest('member','','GET',undefined,controller.signal)).products,[]);
  assert.deepEqual(calls,['/api/v1/favorites','/api/v1/products']);
  controller.abort();
  await assert.rejects(favoritesRequest('member',undefined,false,controller.signal),{name:'AbortError'});
  assert.equal(calls.length,2);
});

test('K1 · pending requests stop on account change or timeout without a second write', async t => {
  const controller = new AbortController();
  const fn = t.mock.method(globalThis,'fetch', (_, {signal})=>new Promise((_,reject)=>{
    signal.addEventListener('abort',()=>reject(signal.reason), {once:true});
  }));
  const pending = timedJson('/example',{signal:controller.signal,method:'POST'},10000);
  controller.abort();
  await assert.rejects(pending,{name:'AbortError'});
  await assert.rejects(timedJson('/example',{method:'POST'},5),{name:'TimeoutError'});
  assert.equal(fn.mock.callCount(),2);
});

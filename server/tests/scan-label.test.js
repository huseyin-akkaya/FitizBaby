import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../../src/data/products.js';
import { extractIngredients, inspectScan } from '../../src/utils/scanLabel.js';

const text = 'Domates, şeker, sirke, tuz, koruyucu (E211)';
test('extracts Turkish ingredients without nutrition table, keeps original codes', () => {
  assert.equal(extractIngredients('KETÇAP İÇİNDEKİLER: Domates, şeker,\nsirke, tuz, koruyucu (E211) Besin değerleri 100 g'), text);
  assert.equal(extractIngredients('Un, su, tuz'), 'Un, su, tuz');
});
test('checks the real catalog, preserves scan provenance and skips unverified products', () => {
  const result = inspectScan(text, 'Ketçap', products);
  assert.equal(result.label.rankable, false);
  assert.deepEqual(result.label.preservatives, ['Sodyum benzoat (E211)']);
  assert.ok(result.options.length && result.options.length <= 3);
  for (const {product, fewer, fewerPreservatives} of result.options) {
    assert.equal(product.family, 'Ketçap');
    assert.ok(product.ingredientSource.url);
    assert.equal(fewer, 1);
    assert.equal(fewerPreservatives, 1);
  }
});
test('neither metric can worsen and at least one must improve', () => {
  const make = ingredientsText => ({name:'Test',category:'Ekmek',family:'Lavaş',ingredientsText,ingredientSource:{url:'https://example.org'}});
  const same = make('Un, E211, E282');
  const more = make('Un, E211, E282, E330');
  const better = make('Un, E211, E330');
  const clean = make('Un, su');
  const candidates = [same,more,better,{...clean,ingredientSource:null},{...clean,userProvided:true},{...clean,family:'Süt'}];
  assert.deepEqual(inspectScan('Un, E211, E282', 'Lavaş', candidates).options.map(o=>o.product), [better]);
  assert.equal(inspectScan('Un, E330, E300, E322', 'Lavaş', candidates).options.length,0);
});
test('missing group, unknown codes, poor reading and excluded products never get a suggestion', () => {
  for (const input of ['Bira, E211','Tütün, E211', '???', 'Un, E211, E999', 'Un, E211, E2O2', 'Un, su']) {
    assert.equal(inspectScan(input,'Lavaş', products).options?.length || 0, 0);
  }
  assert.equal(inspectScan(text,'',products).options.length,0);
});

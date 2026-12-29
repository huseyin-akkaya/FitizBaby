import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../../src/data/products.js';
import { prepareParagraph } from '../../src/utils/labelParagraph.js';
import { extractIngredients, inspectScan, referenceLabel, reviewTokens } from '../../src/utils/scanLabel.js';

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
test('K35 · a multilingual wrapper keeps the Turkish trace warning, not the address or negative claim', () => {
  const tr = 'Yulaf Ezmesi, Çikolata, Emülgatör (Ayçiçek Lesitini), tuz. Eser miktarda Soya Ürünü ve Yumurta içerebilir.';
  const raw = 'TR İÇİNDEKİLER: ' + tr + ' AZ Tərkibi: yulaf, şokolad. Ürünlerimizin Hiçbir Çeşidine Alkol, Domuz Yağı ve Türevleri Katılmamıştır. Üretici Firma: Örnek';
  assert.equal(extractIngredients(raw),tr);
  const {label,options} = inspectScan(raw,'Granola',products);
  assert.deepEqual(label.items.map(item=>item.code),['E322']);
  assert.deepEqual(label.unknown,[]);
  assert.equal(options.length,3);
  assert.equal(options.every(o=>o.product.family==='Granola'),true);
  assert.equal(extractIngredients('Yulaf, erımiktarda Soya ve Yumurta içerebilir. Hemi ğ Ra ikinci dil Allergen xabardarlığı: ...'), 'Yulaf, erımiktarda Soya ve Yumurta içerebilir.');
});

test('K35 · scope still rejects excluded products and explicit ingredients', () => {
  for (const input of ['Bira İçindekiler: Su, malt', 'Tütün, E211', 'Su, alkol, şeker', 'Viski, alkol içermez']) {
    assert.match(inspectScan(input,'',products).error,/değerlendirme dışında/);
  }
  for (const input of ['Yulaf, tuz. Alkol içermez.', 'Un, şeker. Ürünlerimizin Hiçbir Çeşidine Alkol, Domuz Yağı vam yarra']) {
    assert.ok(inspectScan(input,'',products).label);
  }
});

test('K35 · a similar reference is never substituted for the scanned list', () => {
  const granola = products.find(product=>product.id===3168);
  const input = granola.ingredients.join(', ').replace('Ayçiçek Lesitini','E999').replace('%41','941');
  assert.equal(referenceLabel(input,products)?.id,granola.id);
  assert.equal(referenceLabel(input,[granola,{...granola,id:99}]),null);
  assert.equal(referenceLabel('Şeker, kakao',products),null);
  const result = inspectScan(input,'Granola',products);
  assert.deepEqual(result.label.unknown,['E999']);
  assert.equal(result.options.length,0);
});

test('K37 · flag ambiguous readings at their exact positions, keep percentages and clear codes', () => {
  const raw = 'Yulaf %41, E211, Çiya 962, Kinoa 962, E2O2';
  const flags = reviewTokens(raw);
  assert.deepEqual(flags.map(t=>t.value),['962','962','E2O2']);
  assert.ok(flags.every(({index,value})=>raw.slice(index,index+value.length)===value));
  assert.equal(prepareParagraph(new Uint8Array(400*300),400,300),null);
});

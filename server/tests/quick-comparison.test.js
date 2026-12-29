import test from 'node:test';
import assert from 'node:assert/strict';
import {products} from '../../src/data/products.js';
import {quickComparison} from '../../src/utils/quickComparison.js';

const p = id => products.find(x => String(x.id) === String(id));
const compare = (...ids) => quickComparison(ids.map(p));
test('K38 · UNO vs Aly has a clear winner independently of selection order', () => {
  for (const pair of [[25,3158],[3158,25]]) {
    const result = compare(...pair);
    assert.equal(result.winner.product, p(3158));
    assert.equal(result.reason,'3 daha az katkı · Koruyucu sayısı aynı');
    assert.equal(result.rows.length,1);
  }
  assert.equal(compare(25,3161,3158,3162).winner.product, p(3158));
});
test('K39 · tied leaders, different families, references and unverified labels', () => {
  assert.equal(compare(25,3158,3159).leaders.length,2);
  assert.equal(compare(3158,3159).title,'Berabere');
  for (const override of [{family:'Süt'},{serving:'50 g'},{userProvided:true},{ingredientSource:null}]) {
    assert.equal(quickComparison([p(25),{...p(3158),...override}]).winner,undefined);
  }
});
test('K39 · a higher preservative count blocks a win, a lower one breaks an additive tie', () => {
  const a = {...p(25), ingredients:['Un, E211']};
  const b = {...p(3158), ingredients:['Un, E300, E330']};
  assert.equal(quickComparison([a,b]).winner,undefined);
  assert.equal(quickComparison([a,{...b,ingredients:['Un, E330']}]).winner.product.id,b.id);
});
test('K29 · the reason includes a mismatch between grams and millilitres', () => {
  const lor = products.find(p=>p.brand==='Teksüt' && p.name==='Lor Peyniri');
  const pepsi = products.find(p=>p.brand==='Pepsi' && p.name==='Kola 1 L');
  assert.match(quickComparison([lor,pepsi]).reason,/ölçüleri farklı/);
});
test('K38 · named E500 is counted once across the three tortilla labels', () => {
  const result = compare(3159,3160,3161);
  assert.equal(result.title,'Berabere');
  assert.deepEqual(result.leaders.map(row=>row.product.id),[3159,3160]);
  assert.deepEqual(result.rows.map(({label})=>[label.items.length,label.preservatives.length]),[[8,2],[8,2],[11,2]]);
  const ambiguous = {...p(3160),ingredients:['Un','E500','Sodyum Bikarbonat']};
  assert.equal(quickComparison([p(3159),ambiguous]).leaders,undefined);
  assert.equal(quickComparison([p(3159),ambiguous]).rows[1].label.rankable,false);
});

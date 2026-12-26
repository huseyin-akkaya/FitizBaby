import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../../src/data/products.js';
import { fewerAlternative, reviewLabel, byAdditives, labelVerdict } from '../../src/utils/labelReview.js';

const [uno,epmek] = products.filter(p=>p.category==='Ekmek ve Lavaş');
const custom = ingredientsText=>reviewLabel({ingredientsText,userProvided:true});

test('K13 · preservatives by name and code, deduplication and negation',()=>{
  const label=custom('KORUYUCULAR: Potasyum Sorbat (E 202), E-282, KALSİYUM PROPİYONAT');
  assert.deepEqual(label.preservatives,['Potasyum sorbat (E202)','Kalsiyum propiyonat (E282)']);
  assert.equal(label.items.length,2);
  assert.equal(label.rankable,false);
  assert.equal(custom('Koruyucu içermez, emülgatör (E322)').declared,false);
  assert.equal(custom('Katkısız, koruyucusuz').declared,false);
  assert.equal(custom('Koruyucu (E211)').declared,true);
  assert.equal(custom('Kabartıcı (E 500 (ii), sodyum bikarbonat)').items.length,1);
  assert.equal(custom('Koruyucu içermez. Potasyum sorbat içermez.').items.length,0);
  assert.equal(custom('Koruyucu: E9999').unknown[0],'E9999');
  assert.equal(custom('Koruyucu (adı bilinmiyor)').declared,true);
  assert.equal(custom('Süt, E vitamini, maya ekstraktı, aroma verici').items.length,0);
});

test('K14 · comparison and sorting use independent ingredient labels',()=>{
  assert.equal(reviewLabel(uno).items.length,11);
  assert.equal(reviewLabel(uno).preservatives.length,2);
  assert.equal(reviewLabel(epmek).items.length,0);
  assert.equal(epmek.calories,null);
  assert.equal(fewerAlternative(uno,products),epmek);
  assert.equal(fewerAlternative(epmek,products),null);
  assert.equal(fewerAlternative(uno,[{...epmek,userProvided:true}]),null);
  assert.match(labelVerdict([uno,epmek]),/Epmek/);
  assert.match(labelVerdict([uno,uno]),/aynı/);
  assert.match(labelVerdict([uno,products[0]]),/Farklı/);
  assert.equal(reviewLabel(products.find(p=>p.id===7)).preservatives.length,1);
  assert.equal(reviewLabel(products.find(p=>p.id===13)).items.length,9);
  assert.ok(products.every(p=>reviewLabel(p)?.rankable));
});

test('K15 · missing and self-reported labels cannot lead',()=>{
  assert.equal(reviewLabel({}),null);
  for (const other of [{...epmek,ingredients:[]},{...epmek,userProvided:true},{...epmek,ingredientSource:null},{...epmek,ingredients:['E9999']}]) {
    assert.match(labelVerdict([uno,other]),/sıralama yapılmadı/);
    assert.deepEqual([other,uno,epmek].sort(byAdditives),[epmek,uno,other]);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { products } from '../../src/data/products.js';
import { inScope } from '../../src/data/productScope.js';
import { getComparisonResult } from '../../src/utils/comparison.js';
import { similarProducts, passesExclusions, fewerAlternative, reviewLabel, byAdditives, labelVerdict } from '../../src/utils/labelReview.js';

const uno=products.find(p=>p.id===25);
const aly=products.find(p=>p.id===3158);
const heinz=products.find(p=>p.id===1102);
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
  assert.equal(reviewLabel(aly).items.length,8);
  assert.equal(reviewLabel(heinz).items.length,0);
  assert.ok(Number.isFinite(aly.calories));
  assert.equal(fewerAlternative(uno,products),aly);
  assert.equal(fewerAlternative(aly,products),null);
  assert.equal(fewerAlternative(uno,[{...aly,userProvided:true}]),null);
  assert.match(labelVerdict([uno,aly]),/Aly/);
  assert.match(labelVerdict([uno,uno]),/aynı/);
  assert.match(labelVerdict([uno,products[0]]),/Farklı/);
  assert.equal(reviewLabel(products.find(p=>p.id===7)).preservatives.length,1);
  assert.equal(reviewLabel(products.find(p=>p.id===13)).items.length,9);
  assert.ok(products.filter(p=>p.id<=26).every(p=>reviewLabel(p)?.rankable));
});

test('K15 · missing and self-reported labels cannot lead',()=>{
  assert.equal(reviewLabel({}),null);
  for (const other of [{...aly,ingredients:[]},{...aly,userProvided:true},{...aly,ingredientSource:null},{...aly,ingredients:['E9999']}]) {
    assert.match(labelVerdict([uno,other]),/sıralama yapılmadı/);
    assert.deepEqual([other,uno,aly].sort(byAdditives),[aly,uno,other]);
  }
});

test('K16 · each catalog entry has five distinct peers, no unrelated substitutes',()=>{
  assert.ok(products.length>=500);
  for (const field of [p=>p.id,p=>p.ingredientSource.url,p=>p.brand+' '+p.name]) {
    assert.equal(new Set(products.map(field)).size,products.length);
  }
  for (const p of products) {
    assert.ok(inScope(p) && p.family && reviewLabel(p),p.name);
    const peers=similarProducts(p,products);
    assert.ok(new Set(peers.map(q=>q.id)).size>=5,p.name);
    assert.ok(peers.every(q=>q.id!==p.id && p.family===q.family));
    const recommended=fewerAlternative(p,products);
    if(recommended) assert.ok(peers.includes(recommended) && reviewLabel(recommended).rankable);
  }
  for(const name of ['BİRA','Kırmızı Şarap','Sigara','Tütün','Elektronik sigara']) assert.equal(inScope({name,category:'Diğer'}),false);
  assert.ok(inScope({name:'Şarap sirkesi',category:'Sirke'}));
});

test('K17 · notices use positive declarations and the stated role of sulphites',()=>{
  const warnings=custom('Palm yağı, şeker, kafein, aroma verici, E250, E955, E120, E621');
  for(const key of ['Tatlandırıcı','Kafein','Şeker veya şurup','Aroma verici','Nitrit veya nitrat','Lezzet artırıcı','Renklendirici','Palm yağı']) assert.ok(warnings.signals.includes(key),key);
  assert.deepEqual(custom('Şeker içermez, palm yağı yoktur, tatlandırıcı içermez, laktoz').signals,[]);
  for(const prefix of ['Un işlem maddesi','Antioksidan']) {
    const label=custom(prefix+' (sodyum metabisülfit)');
    assert.ok(label.signals.includes('Sülfit'));
    assert.equal(label.declared,false);
  }
  assert.equal(custom('Koruyucu (E223)').declared,true);
});

test('K18 · exclusions and comparison respect missing data, family and reference',()=>{
  assert.ok(!passesExclusions(uno,['Koruyucu']));
  assert.ok(passesExclusions(heinz,['Koruyucu','Palm yağı']));
  const partial=products.find(p=>!reviewLabel(p)?.rankable);
  assert.ok(partial && !passesExclusions(partial,['Kafein']));
  assert.match(labelVerdict([uno,partial]),/sıralama yapılmadı/);
  for(const other of [{...uno,id:9999,family:'Tost ekmeği'},{...uno,id:9999,serving:'100 ml'}]){
    assert.deepEqual(getComparisonResult([uno,other]).applicable,[]);
  }
});

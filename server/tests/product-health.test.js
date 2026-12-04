import test from 'node:test';
import assert from 'node:assert/strict';
import {getProductHealth,ingredientExplanation,portionNutrition} from '../../src/utils/productHealth.js';
import {healthEvidence} from '../../src/data/healthEvidence.js';
import {products} from '../../src/data/products.js';
const fixture=(extra={})=>({name:'Sentetik test ürünü',serving:'100 g',calories:200,protein:0,carbs:20,sugar:0,fat:2,saturatedFat:0,fiber:0,salt:0,ingredients:[],allergenInfo:{contains:[],mayContain:null},...extra});
const ids=result=>result.cautions.map(item=>item.id);

test('Every catalog finding has a registered official source, a label observation and explicit limits',()=>{
 const allowed=new Set(['www.who.int','www.efsa.europa.eu','www.nhs.uk','eur-lex.europa.eu','www.gov.scot','www.gov.uk','www.fda.gov']);
 for(const product of [...products,fixture({ingredients:['Maltitol','Aspartam','Koruyucu E200']})]){
  const result=getProductHealth(product);
  for(const item of result.findings){assert.ok(item.id&&item.observation&&item.text&&item.limitation&&item.checkedAt);assert.ok(item.sources.length);for(const source of item.sources){assert.ok(Object.values(healthEvidence).includes(source));assert.ok(allowed.has(new URL(source.url).hostname));assert.ok(source.section&&source.kind);}}
  assert.equal(Object.hasOwn(result,'healthScore'),false);
 }
});
test('Food and drink bands use separate official cutoffs with exact boundary and null handling',()=>{
 const bands={'100 g':{fat:[3,17.5],sugar:[5,22.5],salt:[.3,1.5],saturatedFat:[1.5,5]},'100 ml':{fat:[1.5,8.75],sugar:[2.5,11.25],salt:[.3,.75],saturatedFat:[.75,2.5]}};
 for(const [serving,fields] of Object.entries(bands))for(const [key,[low,high]] of Object.entries(fields)){
  for(const [value,expected] of [[0,[]],[low,[]],[low+.0001,['medium-'+key]],[high,['medium-'+key]],[high+.0001,['high-'+key]],[null,[]],[undefined,[]],[NaN,[]]]){
   const result=getProductHealth(fixture({fat:0,sugar:0,salt:0,saturatedFat:0,serving,category:serving==='100 ml'?'İçecekler':'Kahvaltılık',[key]:value}));assert.deepEqual(ids(result),expected,serving+' '+key+' '+value);
  }
 }
 for(const serving of ['1 paket',''])assert.deepEqual(ids(getProductHealth(fixture({serving,fat:30,sugar:30,salt:3,saturatedFat:9}))),[]);
 assert.deepEqual(ids(getProductHealth(fixture({category:'Kahvaltılık',serving:'100 ml',fat:10}))),[]);
 assert.deepEqual(ids(getProductHealth(fixture({category:'İçecekler',serving:'100 g',sugar:30,fat:30}))),[]);
});
test('Tiny nonzero protein does not generate a muscle benefit; protein and fibre use explicit reference criteria',()=>{
 assert.equal(getProductHealth(fixture({protein:.1})).benefits.length,0);
 assert.equal(getProductHealth(fixture({calories:0,protein:10})).benefits.length,0);
 assert.equal(getProductHealth(fixture({calories:1,protein:10})).benefits.length,0);
 assert.ok(getProductHealth(fixture({calories:200,protein:6})).benefits.some(item=>item.id==='protein'));
 assert.ok(getProductHealth(fixture({fiber:3})).benefits.some(item=>item.id==='fiber'));
 assert.ok(getProductHealth(fixture({serving:'100 ml',calories:50,fiber:.75})).benefits.some(item=>item.id==='fiber'));
 assert.equal(getProductHealth(fixture({ingredients:['Yulaf ezmesi'],fiber:null})).benefits.length,0);
});
test('Milk sugar and negative/substring ingredient matches do not invent free sugars or additives',()=>{
 for(const ingredients of [['Balık'],['Şeker ilavesiz'],['Şeker içermez'],['Süt şekeri (laktoz)'],['Emülgatör içermez'],['Koruyucu yoktur']])assert.deepEqual(ids(getProductHealth(fixture({ingredients}))),[]);
 for(const name of ['Şeker','Bal','Glikoz şurubu','Fruktoz','Meyve suyu konsantresi'])assert.ok(ids(getProductHealth(fixture({ingredients:[name]}))).includes('free-sugar'),name);
 const milk=products.find(item=>item.id===1);assert.ok(!ids(getProductHealth(milk)).includes('free-sugar'));
});
test('Polyols, PKU and additives have separate scopes; E numbers are not a general harm finding',()=>{
 const result=getProductHealth(fixture({ingredients:['E420','E951','E 322']}));
 assert.ok(ids(result).includes('polyols'));assert.ok(ids(result).includes('pku'));
 assert.ok(result.context.some(item=>item.id==='additives'));
 const lecithin=getProductHealth(fixture({ingredients:['Emülgatör E322']}));assert.deepEqual(ids(lecithin),[]);
 assert.ok(lecithin.context.some(item=>item.id==='additives'));
 assert.equal(ingredientExplanation('Ballı olmayan balık').source,null);
});
test('Allergen warnings preserve contains/traces and never claim safe portions or absence',()=>{
 const result=getProductHealth(fixture({allergenInfo:{contains:['Süt'],mayContain:['Fındık']}}));
 const warning=result.cautions.find(item=>item.id==='allergy');assert.match(warning.observation,/Süt/);assert.match(warning.observation,/Fındık/);assert.match(warning.limitation,/güvenli kabul edilemez/);
 assert.equal(getProductHealth(fixture()).traces.length,0);assert.equal(getProductHealth(fixture()).cautions.length,0);
});
test('Red meat is not inferred from brand/name and its evidence is distinct from processed meat',()=>{
 assert.ok(!ids(getProductHealth(fixture({name:'Dana heykeli',ingredients:['Soya']}))).includes('red-meat'));
 const warning=getProductHealth(fixture({ingredients:['Dana eti']})).cautions.find(item=>item.id==='red-meat');assert.match(warning.text,/2A/);assert.match(warning.limitation,/İşlenmiş et ayrı/);
});
test('Portion math keeps null and zero distinct, does not convert g/ml and rejects invalid amounts',()=>{
 const product=fixture({serving:'100 ml',calories:43,protein:5.2,salt:0,fiber:null});
 const portion=portionNutrition(product,250);assert.equal(portion.calories,107.5);assert.equal(portion.protein,13);assert.equal(portion.salt,0);assert.equal(portion.fiber,null);
 for(const amount of [0,-1,'',null,Infinity,100001])assert.equal(portionNutrition(product,amount),null);
 assert.equal(portionNutrition({...product,serving:'Bir bardak'},100),null);
 assert.deepEqual(getProductHealth(fixture({protein:null,salt:null})).missing,['protein','salt']);
});


test('Crisps expose multiple real label-based cautions; Noutos data is filled from the verified label',()=>{
 const doritos=getProductHealth(products.find(item=>item.id===13));
 assert.deepEqual(ids(doritos),['high-fat','medium-salt','medium-saturatedFat','free-sugar','allergy']);
 assert.ok(doritos.context.some(item=>item.id==='msg'));assert.ok(!ids(doritos).includes('child-colours'));assert.ok(!ids(doritos).includes('heat-process'));
 const noutos=products.find(item=>item.id===12),result=getProductHealth(noutos);
 assert.equal(noutos.salt,1.51);assert.equal(noutos.saturatedFat,2.8);assert.equal(noutos.fiber,7.2);
 for(const id of ['high-fat','medium-sugar','high-salt','medium-saturatedFat','allergy','heat-process'])assert.ok(ids(result).includes(id),id);
 assert.ok(!ids(result).includes('free-sugar'));assert.ok(result.cautions.find(item=>item.id==='heat-process').limitation.includes('ölçümü yok'));
});
test('Unknown salt/saturated fat are disclosed from exact ingredients, never assigned numeric bands',()=>{
 const result=getProductHealth(fixture({salt:null,saturatedFat:null,ingredients:['Tuz','Palm yağı']}));
 assert.deepEqual(ids(result),['salt-unknown','saturated-unknown']);
 assert.deepEqual(ids(getProductHealth(fixture({salt:null,saturatedFat:null,ingredients:['Tuz içermez','Palm yağı içermez']}))),[]);
 assert.deepEqual(ids(getProductHealth(fixture({salt:null,saturatedFat:null,ingredients:['Tuz aroması','Tereyağı aroması','Krema aroma vericisi']}))),[]);
});
test('Trans fat is triggered by declared positive values or partial hydrogenation, not full hydrogenation or ordinary oils',()=>{
 for(const ingredient of ['Kısmen hidrojenize yağ','Partially hydrogenated oil','Kısmi hidrojenize edilmiş yağ'])assert.ok(ids(getProductHealth(fixture({ingredients:[ingredient]}))).includes('trans-fat'),ingredient);
 for(const ingredient of ['Tam hidrojenize palm yağı','Hidrojenize yağ','Ayçiçek yağı','Kızartılmış mısır','Kısmen hidrojenize yağ içermez'])assert.ok(!ids(getProductHealth(fixture({ingredients:[ingredient]}))).includes('trans-fat'),ingredient);
 assert.ok(ids(getProductHealth(fixture({transFat:.01}))).includes('trans-fat'));
 for(const transFat of [0,null,undefined])assert.ok(!ids(getProductHealth(fixture({transFat}))).includes('trans-fat'));
 assert.ok(!ids(getProductHealth(products.find(item=>item.id===19))).includes('trans-fat'));
});
test('Only six named colours trigger the child warning; neighbouring E codes and negation do not',()=>{
 for(const code of ['E102','E 104','E110','E122','E124','E129','Tartrazin','Allura red AC'])assert.ok(ids(getProductHealth(fixture({ingredients:[code]}))).includes('child-colours'),code);
 for(const code of ['E1020','E1299','E150a','Paprika ekstraktı','Anatto biksin','Sade karamel','E102 içermez','Beta karoten'])assert.ok(!ids(getProductHealth(fixture({ingredients:[code]}))).includes('child-colours'),code);
 assert.ok(!ids(getProductHealth(fixture({ingredients:['E4200']}))).includes('polyols'));
});
test('Caffeine requires an explicit ingredient declaration; flavouring, decaf or category are not dose evidence',()=>{
 assert.ok(ids(getProductHealth(fixture({ingredients:['Kafein']}))).includes('caffeine'));
 for(const ingredients of [['Kafeinsiz kahve'],['Kafein içermez'],['Çikolata aroma vericisi'],['Kahve aroması']])assert.ok(!ids(getProductHealth(fixture({ingredients}))).includes('caffeine'));
 const caution=getProductHealth(fixture({ingredients:['Kafein']})).cautions.find(item=>item.id==='caffeine');assert.match(caution.limitation,/doz bilinmediği/);
});
test('Heat-process potential requires documented processing plus starch and never asserts measured acrylamide',()=>{
 const info={method:'baked',temperatureC:null,source:{label:'Synthetic processing label',url:'https://manufacturer.example/product'}};
 const result=getProductHealth(fixture({ingredients:['Pirinç unu'],processingInfo:info}));
 const caution=result.cautions.find(item=>item.id==='heat-process');assert.ok(caution);assert.match(caution.title,/olasılığı/);assert.match(caution.limitation,/ölçümü yok/);assert.match(caution.limitation,/sonucuna varılmaz/);
 for(const extra of [{ingredients:['Nohut unu']},{ingredients:['Tuz'],processingInfo:info},{ingredients:['Nohut unu'],processingInfo:{...info,source:null}},{ingredients:['Nohut unu'],processingInfo:{...info,source:{url:'javascript:alert(1)'}}},{ingredients:['Nohut unu'],processingInfo:{...info,temperatureC:80}},{ingredients:['Nohut unu'],processingInfo:{...info,method:'boiled'}}])assert.ok(!ids(getProductHealth(fixture(extra))).includes('heat-process'));
});
test('Real fruit juice/pekmezi forms are matched without treating whole or dried fruit as free sugars',()=>{
 for(const ingredient of ['Elma suyu konsantresi','Hurma suyu konsantresi','Hurma suyu','Hurma pekmezi'])assert.ok(ids(getProductHealth(fixture({ingredients:[ingredient]}))).includes('free-sugar'),ingredient);
 for(const ingredient of ['Hurma','Kurutulmuş hurma','Kurutulmuş meyve','Hurma özü'])assert.ok(!ids(getProductHealth(fixture({ingredients:[ingredient]}))).includes('free-sugar'),ingredient);
 for(const id of [8,17,18])assert.ok(ids(getProductHealth(products.find(item=>item.id===id))).includes('free-sugar'),String(id));
});

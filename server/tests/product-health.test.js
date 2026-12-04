import test from 'node:test';
import assert from 'node:assert/strict';
import {getProductHealth,ingredientExplanation,portionNutrition} from '../../src/utils/productHealth.js';
import {healthEvidence} from '../../src/data/healthEvidence.js';
import {products} from '../../src/data/products.js';
const fixture=(extra={})=>({name:'Sentetik test ürünü',serving:'100 g',calories:200,protein:0,carbs:20,sugar:0,fat:2,saturatedFat:0,fiber:0,salt:0,ingredients:[],allergenInfo:{contains:[],mayContain:null},...extra});
const ids=result=>result.cautions.map(item=>item.id);

test('Every catalog finding has a registered official source, a label observation and explicit limits',()=>{
 const allowed=new Set(['www.who.int','www.efsa.europa.eu','www.nhs.uk','eur-lex.europa.eu']);
 for(const product of [...products,fixture({ingredients:['Maltitol','Aspartam','Koruyucu E200']})]){
  const result=getProductHealth(product);
  for(const item of result.findings){assert.ok(item.id&&item.observation&&item.text&&item.limitation&&item.checkedAt);assert.ok(item.sources.length);for(const source of item.sources){assert.ok(Object.values(healthEvidence).includes(source));assert.ok(allowed.has(new URL(source.url).hostname));assert.ok(source.section&&source.kind);}}
  assert.equal(Object.hasOwn(result,'healthScore'),false);
 }
});
test('NHS solid thresholds are strict and do not migrate to drinks, unknown units or absent values',()=>{
 assert.deepEqual(ids(getProductHealth(fixture({sugar:22.5,salt:1.5,saturatedFat:5}))),[]);
 assert.deepEqual(ids(getProductHealth(fixture({sugar:22.6,salt:1.6,saturatedFat:5.1}))),['high-sugar','high-salt','high-saturatedFat']);
 for(const serving of ['100 ml','1 paket',''])assert.deepEqual(ids(getProductHealth(fixture({serving,sugar:30,salt:3,saturatedFat:9}))),[]);
 assert.deepEqual(ids(getProductHealth(fixture({salt:null,sugar:undefined,saturatedFat:NaN}))),[]);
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

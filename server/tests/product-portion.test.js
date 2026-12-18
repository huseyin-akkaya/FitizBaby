import test from 'node:test';
import assert from 'node:assert/strict';
import {products} from '../../src/data/products.js';
import {getProductHealth} from '../../src/utils/productHealth.js';
import {getProductDecision,decisionFocuses} from '../../src/utils/productDecision.js';
import {getPortionInfo,getPortionValues,getPortionCaption,parsePortion} from '../../src/utils/productPortion.js';
const product=id=>products.find(item=>item.id===id);
test('Verified amounts are product-specific: 32g and 33g services; one 55g package is not a universal serving',()=>{
 assert.equal(getPortionInfo(product(16)).defaultAmount,'32');assert.equal(getPortionInfo(product(10)).defaultAmount,'33');
 assert.equal(getPortionInfo(product(12)).defaultAmount,'55');assert.equal(getPortionInfo(product(12)).kind,'package');
 for(const item of products.filter(item=>![10,12,16].includes(item.id)))assert.equal(getPortionInfo(item).defaultAmount,'');
 for(const overrides of [{userProvided:true},{serving:'100 ml'},{nutritionSource:{url:'https://example.test/other'}}])assert.equal(getPortionInfo({...product(16),...overrides}).defaultAmount,'');
 assert.equal(getPortionInfo({...product(12),packageSize:60}).defaultAmount,'');
});
test('Real consumed amounts are calculated without reapplying 100g thresholds or rounding intermediate data',()=>{
 const powder=product(16),chips=product(12),base=getProductHealth(powder);
 assert.ok(Math.abs(getPortionValues(powder,'32').fat-1.1)<1e-10);
 assert.ok(Math.abs(getPortionValues(powder,'30').fat-1.03125)<1e-10);
 assert.ok(Math.abs(getPortionValues(chips,'55').fat-9.9)<1e-10);
 assert.ok(Math.abs(getPortionValues(chips,'27.5').fat-4.95)<1e-10);
 for(const amount of ['0.1','16','32','64','100']){
  const decision=getProductDecision(powder,'general',base,amount),fat=decision.primary.find(item=>item.id==='medium-fat');
  assert.ok(fat);assert.equal(fat.title,'Yağ: orta düzey');assert.equal(fat.referenceTitle,'Yağ: orta düzey');
  assert.equal(fat.pill,'Porsiyon miktarı');assert.ok(!/orta|yüksek|düşük/.test(fat.displayTitle));
 }
 assert.equal(getProductDecision(powder).primary.find(item=>item.id==='medium-fat').displayTitle,'Yağ: 1,1 g');
});
test('Tiny portions never remove allergy, PKU or ingredient-based cautions in any focus',()=>{
 const item={...product(16),ingredients:['Aspartam','Şeker','Kafein'],allergenInfo:{contains:['Süt'],mayContain:['Soya']}};
 const result=getProductHealth(item);
 for(const {id} of decisionFocuses)for(const amount of ['0.1','32','100','', 'invalid']){
  const decision=getProductDecision(item,id,result,amount),all=[...decision.primary.filter(point=>point.kind==='caution'),...decision.otherCautions];
  assert.deepEqual(all.map(point=>point.id).sort(),result.cautions.map(point=>point.id).sort());
  assert.deepEqual(decision.primary.slice(0,2).map(point=>point.id),['allergy','pku']);
 }
});
test('Unknown quantity, null nutrients and unsupported references never become zeros or invented doses',()=>{
 const item={...product(16),userProvided:true,fat:null,protein:null};
 assert.equal(getPortionInfo(item).defaultAmount,'');assert.equal(getPortionValues(item,'32').fat,null);
 assert.equal(getPortionValues({...item,serving:'1 paket'},'32'),null);
 for(const input of ['',0,-1,'abc','Infinity','1e3','0.01','100001',null,[],{}]){assert.equal(parsePortion(input),null);assert.equal(getPortionValues(item,input),null);}
 assert.equal(parsePortion('32,5'),32.5);assert.equal(parsePortion(' 30 '),30);
 assert.equal(getPortionCaption(item,''),'Miktarını seç');
});
test('g/ml references are never interconverted, and mixing liquids are not included in powder calculations',()=>{
 const milk=product(1);assert.equal(getPortionCaption(milk,'200'),'200 ml için');
 assert.ok(Math.abs(getPortionValues(milk,'200').fat-.6)<1e-10);
 assert.equal(getPortionValues(product(16),'32').calories,118);
 assert.equal(getPortionValues(product(16),'32').protein,24);
});

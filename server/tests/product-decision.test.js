import test from 'node:test';
import assert from 'node:assert/strict';
import {products} from '../../src/data/products.js';
import {getProductHealth} from '../../src/utils/productHealth.js';
import {decisionFocuses,getProductDecision} from '../../src/utils/productDecision.js';
const fixture=(extra={})=>({serving:'100 g',calories:300,protein:20,carbs:40,sugar:30,fat:20,saturatedFat:6,fiber:5,salt:2,ingredients:['Şeker'],allergenInfo:{contains:['Süt'],mayContain:['Fındık']},...extra});

test('All focuses preserve every catalog caution and original proof with at most three primary points',()=>{
 for(const product of products){
  const result=getProductHealth(product),before=JSON.stringify({product,result});
  for(const {id} of decisionFocuses){
   const decision=getProductDecision(product,id,result);
   assert.ok(decision.primary.length<=3);
   const cautions=[...decision.primary.filter(item=>item.kind==='caution'),...decision.otherCautions];
   assert.deepEqual(cautions.map(item=>item.id).sort(),result.cautions.map(item=>item.id).sort());
   for(const point of [...decision.primary,...decision.otherCautions]){
    const original=result.findings.find(item=>item.id===point.id);
    for(const key of ['title','observation','text','limitation','sources','checkedAt'])assert.deepEqual(point[key],original[key]);
   }
   assert.equal(new Set(decision.primary.map(item=>item.id)).size,decision.primary.length);
   assert.equal(Object.hasOwn(decision,'healthScore'),false);
  }
  assert.equal(JSON.stringify({product,result}),before);
 }
});
test('Allergy and PKU stay first when a protein focus promotes a contribution',()=>{
 const product=fixture({ingredients:['Aspartam']});const decision=getProductDecision(product,'nourish',getProductHealth(product),'100');
 assert.deepEqual(decision.primary.map(item=>item.id),['allergy','pku','protein']);
 assert.match(decision.primary[0].fact,/Süt/);assert.match(decision.primary[0].fact,/Fındık/);
 assert.ok(decision.otherCautions.some(item=>item.id==='high-salt'));
 assert.match(decision.focusNote,/Protein: 20 g \(100 g için\)/);
});
test('Sugar and salt alter display order, retain extra sugar findings and do not imply personal suitability',()=>{
 const product=fixture(),sugar=getProductDecision(product,'sugar');
 assert.equal(getProductDecision(product,'general').primary[1].id,'high-salt');
 assert.equal(sugar.primary[1].id,'high-sugar');
 assert.ok(!sugar.primary.some(item=>item.id==='free-sugar'));
 assert.ok(sugar.otherCautions.some(item=>item.id==='free-sugar'));
 assert.equal(getProductDecision(product,'salt').primary[1].id,'high-salt');
 assert.match(sugar.focusNote,/Toplam şeker, ilave şeker miktarı değildir/);
 assert.equal(getProductDecision(product,'unrecognized').focus,'general');
});
test('Missing data and unsupported units stay unknown without producing a safety verdict',()=>{
 const product=fixture({serving:'1 paket',protein:null,fiber:null,sugar:null,salt:null,fat:null,saturatedFat:null,ingredients:[],allergenInfo:{contains:[],mayContain:null}});
 for(const focus of ['sugar','salt','nourish']){
  const decision=getProductDecision(product,focus);
  assert.deepEqual(decision.primary,[]);assert.deepEqual(decision.otherCautions,[]);
  assert.match(decision.focusNote,/bilinmiyor/);assert.ok(!decision.focusNote.includes('0 g'));
 }
});
test('Moderate values retain their classification and process-related possibilities remain explicitly unmeasured',()=>{
 const moderateProduct=fixture({protein:0,fiber:0,sugar:0,fat:0,saturatedFat:0,salt:1,ingredients:[],allergenInfo:{contains:[],mayContain:null}});
 const moderate=getProductDecision(moderateProduct,'general',getProductHealth(moderateProduct),'30');
 assert.equal(moderate.primary[0].id,'medium-salt');assert.equal(moderate.primary[0].pill,'Porsiyon miktarı');assert.equal(moderate.primary[0].referenceTitle,'Tuz: orta düzey');
 const product=fixture({ingredients:['Pirinç unu'],processingInfo:{method:'baked',source:{url:'https://example.test/process'}},allergenInfo:{contains:[],mayContain:null}});
 const decision=getProductDecision(product),heat=[...decision.primary,...decision.otherCautions].find(item=>item.id==='heat-process');
 assert.equal(heat.pill,'Koşula bağlı');assert.equal(heat.fact,'Üründe ölçüm yok');assert.match(heat.limitation,/sonucuna varılmaz/);
});

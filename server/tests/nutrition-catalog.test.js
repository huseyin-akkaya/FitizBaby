import {productSchema} from '../products/validation.js';
import {validateProduct} from '../../src/data/catalogStore.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {products} from '../../src/data/products.js';
import {requiredNutrients,hasFullNutrition} from '../../src/data/nutritionPolicy.js';
import {getProductHealth,portionNutrition} from '../../src/utils/productHealth.js';
import {nutritionUpdates} from '../../src/data/labels/nutrition.js';

test('K19 · every published label has the seven required values and a source',()=>{
  assert.deepEqual(requiredNutrients,['calories','protein','carbs','sugar','fat','saturatedFat','salt']);
  assert.equal(new Set(nutritionUpdates.map(p=>p.id)).size,nutritionUpdates.length);
  for(const row of nutritionUpdates) assert.ok(products.some(p=>p.id===row.id));
  for(const product of products) {
    assert.ok(hasFullNutrition(product),product.id+' '+product.name);
    assert.deepEqual(getProductHealth(product).missing,[]);
    assert.equal(new URL(product.nutritionSource.url).protocol,'https:');
    assert.ok(product.nutritionSource.checkedAt && product.nutritionSource.label);
  }
  for(const key of requiredNutrients){
    for(const value of [null,undefined,NaN,-1,'0']) assert.ok(!hasFullNutrition({...products[0],[key]:value}));
  }
  assert.ok(!hasFullNutrition({...products[0],saturatedFat:4,fat:1}));
  assert.ok(!hasFullNutrition({...products[0],carbs:2,sugar:3}));
  assert.ok(!products.some(p=>p.id===26 || p.id===21));
});

test('K20 · optional declarations keep exact zero distinct from absence',()=>{
  const sample={...products[0],fiber:null,transFat:null};
  assert.ok(hasFullNutrition(sample));
  assert.equal(portionNutrition(sample,50).fiber,null);
  assert.equal(portionNutrition(sample,50).transFat,null);
  assert.equal(portionNutrition({...sample,transFat:0},50).transFat,0);
  assert.equal(portionNutrition({...sample,fiber:3},50).fiber,1.5);
  assert.equal(products.find(p=>p.id===7).salt,1.5);
  assert.equal(products.find(p=>p.id===3229).calories,59);
  assert.equal(products.find(p=>p.id===3204).calories,0);
});

test('K21 · both editors and API require seven values, including real zeros',()=>{
  const valid={name:'Örnek',brand:'Örnek',category:'Süt',serving:'100 ml',calories:60,protein:3,carbs:5,sugar:5,fat:3,saturatedFat:1.8,salt:0,ingredientsText:'Süt'};
  assert.ok(!validateProduct(valid));
  assert.ok(productSchema.safeParse(valid).success);
  for (const key of requiredNutrients) {
    const incomplete={...valid,[key]:''};
    assert.ok(validateProduct(incomplete));
    assert.equal(productSchema.safeParse(incomplete).success,false);
    assert.ok(!validateProduct(incomplete,{legacy:true}));
  }
  assert.ok(!productSchema.safeParse({...valid,transFat:9}).success);
});
test('K33 · reject inconsistent personal labels in both the browser and API',()=>{
  const product={name:'Deneme',brand:'Örnek',category:'Kahvaltılık',serving:'100 g',calories:85,protein:5,carbs:5,sugar:1,fat:5,saturatedFat:2,salt:0,ingredientsText:'Süt'};
  for(const invalid of [{sugar:6},{saturatedFat:6},{protein:-1},{protein:96},{ingredientsText:'  '}]){
    const draft={...product,...invalid};
    assert.ok(validateProduct(draft));
    assert.equal(productSchema.safeParse(draft).success,false);
  }
});

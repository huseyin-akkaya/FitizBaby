import {captureNutrition} from './mealSnapshots.js';
import {emptyDay,summarizeDay} from './todaySummary.js';
export function scaledRecipeEntries(recipe,portions=1){
 if(!Number.isInteger(Number(recipe.servings))||Number(recipe.servings)<1||Number(recipe.servings)>50||!Number.isFinite(Number(portions))||Number(portions)<.1||Number(portions)>50)throw new Error('Tarif 1–50 porsiyon, yediğin miktar 0,1–50 porsiyon arasında olmalı.');
 return recipe.ingredients.map(item=>{const amount=Number((Number(item.amount)*Number(portions)/Number(recipe.servings)).toPrecision(12));if(!Number.isFinite(amount)||amount<=0||amount>100000)throw new Error('Porsiyona düşen malzeme miktarını kontrol et.');return{id:item.id,productId:item.productId,mode:'custom',amount,packageSize:'',packageCount:1};});
}
export function recipePreview(recipe,catalog,portions=1){
 const unavailable=[],unitChanged=[],byId=new Map(catalog.map(item=>[String(item.id),item]));
 const entries=scaledRecipeEntries(recipe,portions).map((entry,index)=>{const ingredient=recipe.ingredients[index],product=byId.get(String(entry.productId));if(!product)unavailable.push(ingredient.snapshot?.name||String(entry.productId));else if(product.serving!==ingredient.serving)unitChanged.push(product.name);return{...entry,snapshot:product&&product.serving===ingredient.serving?captureNutrition(product):null};});
 const day=emptyDay();day.breakfast=entries;
 return{...summarizeDay(day,catalog),entries,unavailable,unitChanged,labels:recipe.ingredients.map(item=>captureNutrition(byId.get(String(item.productId)))).filter(Boolean)};
}

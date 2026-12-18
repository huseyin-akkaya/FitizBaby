import {catalogPortions} from '../data/productPortions.js';
import {knownNutrient,portionNutrition} from './productHealth.js';

export const portionNumber=value=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(value);
export function parsePortion(value){
 if(typeof value!=='string'&&typeof value!=='number')return null;
 const text=String(value).trim().replace(',','.');
 if(text.length>20||!/^\d*(?:\.\d*)?$/.test(text)||!text||text==='.')return null;
 const number=Number(text);return Number.isFinite(number)&&number>=.1&&number<=100000?number:null;
}
export function getPortionInfo(product){
 const unit=product.serving==='100 g'?'g':product.serving==='100 ml'?'ml':null;
 const entry=!product.userProvided&&catalogPortions[product.id];
 const verified=entry&&entry.unit===unit&&entry.source.url===product.nutritionSource?.url&&(entry.kind!=='package'||entry.amount===product.packageSize)?entry:null;
 const packageAmount=unit&&knownNutrient(product.packageSize)&&product.packageSize>0&&product.packageSize<=100000?product.packageSize:null;
 const options=verified?.kind==='serving'?[{amount:verified.amount/2,label:'½ servis'},{amount:verified.amount,label:'1 servis'},{amount:verified.amount*2,label:'2 servis'}]:packageAmount?[{amount:packageAmount/2,label:'½ paket'},{amount:packageAmount,label:'Paketin tamamı'}]:[];
 return {unit,defaultAmount:verified?String(verified.amount):'',source:verified?.source||null,kind:verified?.kind||null,options};
}
export function getPortionValues(product,amount){
 const parsed=parsePortion(amount);return parsed===null?null:portionNutrition(product,parsed);
}
export function getPortionCaption(product,amount){
 const info=getPortionInfo(product),parsed=parsePortion(amount);
 return parsed!==null&&info.unit?portionNumber(parsed)+' '+info.unit+' için':'Miktarını seç';
}

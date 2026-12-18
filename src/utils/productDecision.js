import {getProductHealth,nutrientLabels} from './productHealth.js';
import {getPortionInfo,getPortionValues,getPortionCaption,portionNumber} from './productPortion.js';

export const decisionFocuses=[
 {id:'general',label:'Genel bakış'},
 {id:'sugar',label:'Daha az şeker'},
 {id:'salt',label:'Daha az tuz'},
 {id:'nourish',label:'Protein ve lif'},
];

// Editorial display order, not a medical risk ranking or product health score.
const order=['allergy','pku','trans-fat','high-salt','high-saturatedFat','high-sugar','high-fat','child-colours','caffeine','free-sugar','red-meat','polyols','salt-unknown','saturated-unknown','heat-process','medium-salt','medium-saturatedFat','medium-sugar','medium-fat'];
const rank=id=>{const index=order.indexOf(id);return index<0?order.length:index;};
const relevant=(id,focus)=>focus==='sugar'?['high-sugar','medium-sugar','free-sugar'].includes(id):focus==='salt'?['high-salt','medium-salt','salt-unknown'].includes(id):focus==='nourish'?['protein','fiber'].includes(id):false;
const pinned=id=>id==='allergy'||id==='pku';
const group=id=>['high-sugar','medium-sugar','free-sugar'].includes(id)?'sugar':id;
const shortNames=values=>values.slice(0,2).join(', ')+(values.length>2?' +'+(values.length-2):'');

function present(item,kind,product,result,amount){
 const key=/^(?:high|medium)-(fat|sugar|salt|saturatedFat)$/.exec(item.id)?.[1]||(['protein','fiber'].includes(item.id)?item.id:null);
 const values=getPortionValues(product,amount),caption=getPortionCaption(product,amount);
 const numeric=key&&values&&values[key]!==null?portionNumber(values[key])+' g':'';
 let pill=kind==='benefit'?'Besleyici katkı':item.id.startsWith('high-')?'Miktar yüksek':item.id.startsWith('medium-')?'Orta düzey':'İçerik beyanı';
 let fact=numeric;
 if(item.id==='allergy'){pill='İlgili alerjin varsa';fact=[result.contains.length?'İçerir: '+shortNames(result.contains):'',result.traces.length?'Eser miktar: '+shortNames(result.traces):''].filter(Boolean).join(' · ');}
 if(item.id==='pku')pill='PKU için';
 if(item.id==='heat-process'){pill='Koşula bağlı';fact='Üründe ölçüm yok';}
 if(['salt-unknown','saturated-unknown','caffeine','polyols'].includes(item.id))pill='Miktar bilinmiyor';
 if(item.id==='child-colours')pill='Çocuklar için dikkat';
 const displayTitle=key?(numeric?nutrientLabels[key]+': '+numeric:nutrientLabels[key]+': miktarını seç'):item.title;
 if(key){pill=numeric?'Porsiyon miktarı':'Porsiyon gerekli';fact=numeric?caption:'';}
 return {...item,kind,pill,fact,displayTitle,referenceTitle:key?item.title:null,portionKey:key};
}

export function getProductDecision(product,requestedFocus='general',result=getProductHealth(product),amount=getPortionInfo(product).defaultAmount){
 const focus=decisionFocuses.some(item=>item.id===requestedFocus)?requestedFocus:'general';
 const cautions=result.cautions.map(item=>present(item,'caution',product,result,amount));
 const benefits=result.benefits.map(item=>present(item,'benefit',product,result,amount));
 const candidates=[...cautions,...benefits].sort((a,b)=>{
  const tier=item=>pinned(item.id)?0:relevant(item.id,focus)?1:item.kind==='caution'?2:3;
  return tier(a)-tier(b)||rank(a.id)-rank(b.id);
 });
 const primary=[],groups=new Set();
 for(const item of candidates){if(primary.length===3)break;if(groups.has(group(item.id)))continue;primary.push(item);groups.add(group(item.id));}
 const primaryIds=new Set(primary.map(item=>item.id));
 const otherCautions=cautions.filter(item=>!primaryIds.has(item.id)).sort((a,b)=>rank(a.id)-rank(b.id));
 const values=getPortionValues(product,amount);
 const field=key=>nutrientLabels[key]+': '+(values?(values[key]===null?'bilinmiyor':portionNumber(values[key])+' g ('+getPortionCaption(product,amount)+')'):'porsiyon miktarı gerekli; tüketilen miktar bilinmiyor');
 const focusNote=focus==='sugar'?field('sugar')+'. Toplam şeker, ilave şeker miktarı değildir.':focus==='salt'?field('salt')+'.':focus==='nourish'?field('protein')+' · '+field('fiber')+'.':'';
 return {focus,primary,otherCautions,focusNote};
}

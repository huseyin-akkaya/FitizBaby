import {supplement} from './supplement.js';
import {nutritionUpdates} from './nutrition.js';
import {hasFullNutrition} from '../nutritionPolicy.js';
import { drinks } from './drinks.js';
import { meals } from './meals.js';
import { snacks } from './snacks.js';
import { staples } from './staples.js';
import { extra } from './extra.js';

// Preserve the identifiers used by existing favourites, diaries and comparisons.
const originalFamilies = ["Süt","Yulaf ezmesi","Protein bar","Yoğurt","Bitkisel içecek","Yer fıstığı ezmesi","Lor peyniri","Granola","Ton balığı","Protein tozu","Kefir","Cips","Cips","Granola","Aromalı süt","Protein tozu","Protein bar","Protein bar","Protein bar","Tavuk fileto","Tavuk fileto","Dana kavurma","Dana kavurma","Bitkisel içecek","Lavaş","Lavaş"];
const aliases = {
  "Şeftalili soğuk çay": "Soğuk çay",
  "Portakal suyu": "Meyve suyu",
  "Soğuk latte": "Soğuk kahve",
  "Portakallı gazoz": "Gazoz",
  "Sade süt": "Süt",
  "Kakaolu süt": "Aromalı süt",
  "Kornişon turşusu": "Turşu",
  "Spagetti": "Makarna",
  "Fesleğenli domates sosu": "Makarna sosu",
  "Barbekü sosu": "Sofralık sos",
  "Burger sosu": "Sofralık sos",
  "Bitter çikolata": "Çikolata",
  "Sütlü çikolata": "Çikolata",
  "Sade patates cipsi": "Cips",
  "Mısır gevreği": "Gevrek",
  "Vişne reçeli": "Reçel",
  "Petibör bisküvi": "Bisküvi",
  "Sade dondurma": "Dondurma",
  "Çubuk kraker": "Kraker",
  "Çikolatalı gofret": "Gofret",
  "Dana Macar salam": "Salam",
  "Dana kokteyl sosis": "Sosis",
  "Piliç nugget": "Nugget",
  "Kavrulmuş badem": "Badem",
  "Çiğ badem": "Badem",
  "Baldo pirinç": "Pirinç",
  "Yeşil mercimek": "Mercimek",
  "Pilavlık bulgur": "Bulgur",
  "Yeşil zeytin": "Zeytin",
  "Siyah zeytin": "Zeytin",
  "Dondurulmuş bezelye": "Bezelye",
  "Dondurulmuş çilek": "Dondurulmuş meyve",
  "Orman meyveleri": "Dondurulmuş meyve",
  "Mısır ve pirinç patlağı": "Patlak",
  "Kuru kayısı": "Kuru meyve"
};
const display = { 'Mısır konservesi':'Tane mısır', Nugget:'Pane piliç', Patlak:'Tahıl patlağı', Gevrek:'Kahvaltılık gevrek' };

// Keep a declaration such as “Koruyucular (A, B)” together in the ingredient explorer.
function groupIngredients(parts) {
  const list = [];
  let depth = 0;
  for (const part of parts) {
    if (depth>0) list[list.length-1] += ', '+part;
    else list.push(part);
    depth = Math.max(0,depth+(part.match(/\(/g)?.length||0)-(part.match(/\)/g)?.length||0));
  }
  return list;
}

function fromLabel({source,url,contains,traces,...row}) {
  const family = aliases[row.family] ?? row.family;
  const reference = {label:source,url,checkedAt:row.checkedAt ?? '2026-12-26'};
  return {
    ...row, ingredients:groupIngredients(row.ingredients), family:display[family] ?? family,
    ingredientSource:reference, nutritionSource:[row.calories,row.protein,row.carbs,row.fat].some(v=>v!=null) ? reference : null,
    nutritionKind:row.serving==='100 ml' && ['Süt Ürünleri','İçecekler'].includes(row.category) ? 'drink' : 'food',
    allergenInfo:{contains:contains ?? [], mayContain:traces ?? null, status:contains || traces ? 'declared' : 'unknown'},
    image:'/images/products/photos/'+row.id+'.webp', imageAlt:row.brand+' · '+row.name,
    accent:'from-emerald-50 to-lime-100',
    description:'Ambalaj değişebilir. İçeriği ve alerjenleri güncel ambalajla kontrol et.',
    nutritionNote:row.calories == null ? 'Besin tablosu doğrulanamadı. Ambalajı kontrol et.' : null,
  };
}

// Unpublished labels retain their original identifiers. Never reuse an old ID for
// another product, since favourites and historical diary entries reference them.
const retired = new Set([21,26,1347,3004,3045,3075,3088,3114,3125,3126,3134,3136,3144,3149,3150,3153,3186,3187,3188,3198,3203,3205,3228,3234,3259,3293,3304]);
const updates = new Map(nutritionUpdates.map(row=>[row.id,row]));

function applyNutrition(product) {
  const update = updates.get(product.id);
  if (!update) return product;
  const {url,label,note,...values} = update;
  const changedUnit=values.serving && values.serving!==product.serving;
  return {
    ...product, ...values, nutritionNote:note ?? null,
    ...(changedUnit ? {packageSize:null,nutritionKind:'food'} : {}),
    nutritionSource:{url,label,checkedAt:'2026-12-27'},
  };
}

export function extendCatalog(base) {
  const catalog = [
    ...base.map(product=>({...product, family:originalFamilies[product.id-1]})),
    ...[...drinks,...meals,...snacks,...staples,...extra,...supplement].map(fromLabel),
  ].filter(p=>!retired.has(p.id)).map(applyNutrition).map(product => ({
    ...product, thumbnail:'/images/products/thumbs/'+product.id+'.webp',
  }));
  // A newly incomplete row must fail validation, never vanish silently.
  const invalid=catalog.filter(p=>!hasFullNutrition(p));
  if (invalid.length) throw new Error('Eksik veya tutarsız besin değerleri · '+invalid.map(p=>p.id).join(', '));
  return catalog;
}

import {healthEvidence, evidenceCheckedAt, analysisVersion} from '../data/healthEvidence.js';

export const nutrientLabels = {calories:'Kalori',protein:'Protein',carbs:'Karbonhidrat',sugar:'Şeker',fat:'Yağ',saturatedFat:'Doymuş yağ',fiber:'Lif',salt:'Tuz'};
export const healthNumber = value => new Intl.NumberFormat('tr-TR',{maximumFractionDigits:4}).format(value);
export const knownNutrient = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const folded = value => String(value || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
const word = expression => new RegExp('(?<![a-z])(?:'+expression+')(?![a-z])','u');
const negative = /icermez|icermeyen|bulunmaz|yoktur|yok\b|ilavesiz|sekersiz|tuzsuz|katkisiz/;
const patterns = {
  freeSugar:word('seker|sakkaroz|glikoz(?: surubu)?|glukoz(?: surubu)?|fruktoz(?: surubu)?|dekstroz|bal|pekmez|meyve suyu(?: konsantresi)?'),
  polyol:word('maltitol|sorbitol|eritritol|ksilitol|mannitol|laktitol|izomalt|e\u0020?420|e\u0020?421|e\u0020?953|e\u0020?965|e\u0020?966|e\u0020?967|e\u0020?968'),
  aspartame:word('aspartam|aspartame|e\u0020?951'),
  additive:word('koruyucu|stabilizor|emulgator|renklendirici|tatlandirici|asitlik duzenleyici|antioksidan|e\u0020?\\d{3,4}(?:[a-z])?'),
  redMeat:word('dana eti|sigir eti|kuzu eti|koyun eti|domuz eti|dana kavurma'),
};
function matchedIngredients(product,pattern){
  return (product.ingredients || []).filter(text => String(text).split(/[,;\n]/).some(part => {
    const normalized=folded(part);
    if(pattern===patterns.freeSugar&&/sut sekeri|laktoz/.test(normalized))return false;
    return !negative.test(normalized)&&pattern.test(normalized);
  }));
}
export function portionNutrition(product,amount){
  if(!['100 g','100 ml'].includes(product.serving)||!Number.isFinite(Number(amount))||Number(amount)<=0||Number(amount)>100000)return null;
  return Object.fromEntries(Object.keys(nutrientLabels).map(key=>[key,knownNutrient(product[key])?product[key]*Number(amount)/100:null]));
}
export function getProductHealth(product){
  const benefits=[],cautions=[],context=[];
  const validUnit=['100 g','100 ml'].includes(product.serving),solid=product.serving==='100 g';
  const add=(list,id,title,observation,text,limitation,sourceIds)=>{
    const sources=sourceIds.map(key=>healthEvidence[key]);
    if(sources.some(source=>!source))throw new Error('Bilinmeyen bilimsel kaynak.');
    list.push({id,title,observation,text,limitation,sources,source:{label:sources[0].authority,url:sources[0].url},checkedAt:evidenceCheckedAt});
  };
  const label=key=>healthNumber(product[key])+' g / '+product.serving;
  const proteinShare=validUnit&&knownNutrient(product.protein)&&knownNutrient(product.calories)&&product.calories>0?product.protein*4/product.calories:null;
  if(proteinShare>=.12&&proteinShare<=1.01)add(benefits,'protein','Protein katkısı','Etiket: '+label('protein')+'. Proteinden gelen enerji yaklaşık %'+healthNumber(proteinShare*100)+'.','Protein, kas kütlesinin korunmasına katkıda bulunur.','%12 enerji ölçütü AB rehberinden alınmıştır; bu gösterim Türkiye için beyan onayı veya bu ürüne ait klinik fayda kanıtı değildir.',['protein','claims']);
  const fiberSource=validUnit&&knownNutrient(product.fiber)&&(solid&&product.fiber>=3||knownNutrient(product.calories)&&product.calories>0&&product.fiber/product.calories*100>=1.5);
  if(fiberSource)add(benefits,'fiber','Lif katkısı','Etiket: '+label('fiber')+'.','Besin lifi, dengeli beslenmede yer alır.','AB ölçütü: 100 g’da en az 3 g veya 100 kcal’de en az 1,5 g lif. Bileşen adından lif miktarı tahmin edilmez.',['diet','claims']);
  if(solid){
    for(const [key,threshold,title,general,source] of [
      ['sugar',22.5,'Şeker miktarına dikkat','Bu sınıflama toplam şekere aittir; ilave veya serbest şeker miktarını göstermez.','labels'],
      ['salt',1.5,'Tuz miktarına dikkat','Fazla tuz tüketimi kan basıncını artırabilir.','diet'],
      ['saturatedFat',5,'Doymuş yağ miktarına dikkat','WHO, doymuş yağ yerine doymamış yağlara yer verilmesini önerir.','diet'],
    ])if(knownNutrient(product[key])&&product[key]>threshold)add(cautions,'high-'+key,title,'Etiket: '+label(key)+'. NHS katı gıda eşiği: 100 g’da '+threshold+' g’dan fazla.',general,'Bu, Birleşik Krallık etiket rehberiyle miktar sınıflamasıdır; tek porsiyonun zarar verdiğini veya kişisel hastalık riskini göstermez. Porsiyonunu miktar alanından değiştirebilirsin.',source==='labels'?['labels']:['labels',source]);
  }
  const sugar=matchedIngredients(product,patterns.freeSugar);
  if(sugar.length)add(cautions,'free-sugar','Serbest şeker kaynağı var','İçerik eşleşmesi: '+sugar.join(' · '),'Serbest şekerin fazla tüketimi diş çürüğü riskini artırır.','İçerik listesi bu üründeki serbest şekerin gramını veya kişisel riski hesaplamak için yeterli değildir.',['sugars']);
  const contains=Array.isArray(product.allergenInfo?.contains)?product.allergenInfo.contains:[],traces=Array.isArray(product.allergenInfo?.mayContain)?product.allergenInfo.mayContain:[];
  if(contains.length||traces.length)add(cautions,'allergy','Alerjisi olanlar için dikkat','İçerir: '+(contains.join(', ')||'beyan belirtilmemiş')+'. Eser miktar: '+(traces.join(', ')||'kaynakta bildirilmemiş')+'.','Gıda alerjisi bazı kişilerde ciddi reaksiyona yol açabilir.','Bu uyarı ilgili alerjisi olanlar içindir. Küçük porsiyon güvenli kabul edilemez; güncel ambalajı kontrol et.',['allergy']);
  const polyols=matchedIngredients(product,patterns.polyol);
  if(polyols.length)add(cautions,'polyols','Polioller ve sindirim','İçerik eşleşmesi: '+polyols.join(' · '),'Poliollerin yüksek miktarda tüketimi müshil etkisi yapabilir.','Bu üründeki poliol dozu bilinmediğinden etki veya kişisel güvenli miktar hesaplanmaz.',['sweeteners']);
  const aspartame=matchedIngredients(product,patterns.aspartame);
  if(aspartame.length)add(cautions,'pku','Fenilketonürisi olanlar için dikkat','İçerik eşleşmesi: '+aspartame.join(' · '),'Aspartam fenilketonürisi (PKU) olanlar için uygun değildir.','Bu durum herkese yönelik bir zarar hükmü değildir; ambalajdaki fenilalanin uyarısını kontrol et.',['sweeteners']);
  const meat=matchedIngredients(product,patterns.redMeat);
  if(meat.length)add(cautions,'red-meat','Kırmızı et ve tüketim sıklığı','İçerik eşleşmesi: '+meat.join(' · '),'IARC, kırmızı eti Grup 2A olarak değerlendirir; insanlardaki kanıt sınırlıdır.','İşlenmiş et ayrı bir kategoridir. Yalnızca ürün adından işlenmiş et sınıflaması veya kişisel kanser riski hesaplanmaz.',['meat']);
  if(matchedIngredients(product,patterns.additive).length||polyols.length||aspartame.length)add(context,'additives','Katkı maddesini tanı','İçerik listesinde katkı maddesi terimi veya E kodu eşleşti.','EFSA katkıları kullanım koşulları ve maruziyetle birlikte değerlendirir.','E kodu tek başına zarar kanıtı değildir; katkı dozu bilinmeden bu ürün için güvenli/zararlı sonucu verilmez.',['additives']);
  if(validUnit&&knownNutrient(product.sugar))add(context,'total-sugar','Toplam şeker ile serbest şeker farklıdır','Etiket: '+label('sugar')+'.','WHO’nun serbest şeker tanımı, toplam şekerle aynı değildir.','Etiketteki toplam şekeri doğrudan ilave şekere çevirmeyiz.',['diet']);
  const missing=Object.keys(nutrientLabels).filter(key=>!knownNutrient(product[key]));
  const findings=[...benefits,...cautions,...context];
  return {benefits,cautions,context,findings,missing,validUnit,contains,traces,version:analysisVersion,checkedAt:evidenceCheckedAt};
}

export function ingredientExplanation(ingredient){
  const stub={ingredients:[ingredient]};
  if(matchedIngredients(stub,patterns.polyol).length)return{title:'Poliol türü tatlandırıcı',text:'Yüksek tüketimde sindirim etkisi olabilir; miktar bilinmeden bu üründe etki hesaplanmaz.',source:healthEvidence.sweeteners};
  if(matchedIngredients(stub,patterns.aspartame).length)return{title:'Aspartam',text:'PKU olanlar ambalajdaki fenilalanin uyarısını dikkate almalıdır.',source:healthEvidence.sweeteners};
  if(matchedIngredients(stub,patterns.freeSugar).length)return{title:'Serbest şeker kaynağı',text:'WHO tanımındaki kaynaklardan biri eşleşti. İçerik sırası gram miktarını vermez.',source:healthEvidence.diet};
  if(matchedIngredients(stub,patterns.additive).length)return{title:'Katkı maddesi bilgisi',text:'Gıdada belirli bir işlev için kullanılabilir. Kullanım koşulu ve doz değerlendirilmeden zarar sonucu çıkarılmaz.',source:healthEvidence.additives};
  if(!negative.test(folded(ingredient))&&word('tuz|deniz tuzu').test(folded(ingredient)))return{title:'Tuz',text:'Sodyum alımına katkıda bulunur. Toplam alım önemlidir; içerik sırası tuzun gram miktarını vermez.',source:healthEvidence.diet};
  if(!negative.test(folded(ingredient))&&word('yulaf|tam bugday|nohut|mercimek').test(folded(ingredient)))return{title:'Tahıl veya baklagil bileşeni',text:'Bu ad, ürünün lif miktarını doğrulamaz. Lif katkısı yorumunda besin tablosundaki miktarı kullanırız.',source:healthEvidence.diet};
  return{title:'Etiketteki bileşen',text:'Bu bileşen için henüz ayrı bir kaynaklı açıklama eklenmedi. Adından yarar veya zarar sonucu çıkarılmadı.',source:null};
}

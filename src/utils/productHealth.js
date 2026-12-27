import {requiredNutrients} from '../data/nutritionPolicy.js';
import {healthEvidence, evidenceCheckedAt, analysisVersion} from '../data/healthEvidence.js';

export const nutrientLabels = {calories:'Kalori',protein:'Protein',carbs:'Karbonhidrat',sugar:'Şeker',fat:'Yağ',saturatedFat:'Doymuş yağ',fiber:'Lif',transFat:'Trans yağ',salt:'Tuz'};
export const healthNumber = value => new Intl.NumberFormat('tr-TR',{maximumFractionDigits:4}).format(value);
export const knownNutrient = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
const folded = value => String(value || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
const word = expression => new RegExp('(?<![a-z0-9])(?:'+expression+')(?![a-z0-9])','u');
const negative = /icermez|icermeyen|bulunmaz|yoktur|yok\b|ilavesiz|sekersiz|tuzsuz|katkisiz|kafeinsiz|decaffeinated/;
const patterns = {
  freeSugar:word('seker|sakkaroz|glikoz(?: surubu)?|glukoz(?: surubu)?|fruktoz(?: surubu)?|dekstroz|bal|pekmez(?:i)?|(?:meyve|elma|hurma|uzum|portakal|nar|limon|armut|visne|ananas) suyu(?: konsantresi)?'),
  polyol:word('maltitol|sorbitol|eritritol|ksilitol|mannitol|laktitol|izomalt|e\u0020?420|e\u0020?421|e\u0020?953|e\u0020?965|e\u0020?966|e\u0020?967|e\u0020?968'),
  aspartame:word('aspartam|aspartame|e\u0020?951'),
  additive:word('koruyucu|stabilizor|emulgator|renklendirici|tatlandirici|asitlik duzenleyici|antioksidan|e\u0020?\\d{3,4}(?:[a-z])?'),
  salt:word('tuz|deniz tuzu|sodyum klorur'),
  saturatedSource:word('tereyagi|krema|palm(?: yagi)?|palmiye yagi|hindistan cevizi yagi'),
  partialHydrogenated:word('kismen hidrojenize(?: edilmis)?(?: yag)?|kismi hidrojenize(?: edilmis)?(?: yag)?|partially hydrogenated(?: oil)?'),
  caffeine:word('kafein|caffeine'),
  colours:word('e ?(?:102|104|110|122|124|129)|tartrazin|tartrazine|kinolin sarisi|quinoline yellow|sunset yellow(?: fcf)?|karmoizin|karmoisin|carmoisine|azorubin|azorubine|ponso 4r|ponceau 4r|allura kirmizisi(?: ac)?|allura red(?: ac)?'),
  starch:word('patates|misir|pirinc|nohut|bugday|yulaf|arpa|cavdar|nisasta'),
  msg:word('monosodyum glutamat|monosodium glutamate|e ?621'),
  redMeat:word('dana eti|sigir eti|kuzu eti|koyun eti|domuz eti|dana kavurma'),
};
function validSource(source){try{return ['http:','https:'].includes(new URL(source?.url).protocol);}catch{return false;}}
function matchedIngredients(product,pattern){
  return (product.ingredients || []).filter(text => String(text).split(/[,;\n]/).some(part => {
    const normalized=folded(part);
    if(pattern===patterns.freeSugar&&/sut sekeri|laktoz/.test(normalized))return false;
    if((pattern===patterns.salt||pattern===patterns.saturatedSource)&&/aroma|lezzet|tadi/.test(normalized))return false;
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
  const isDrink=product.nutritionKind==='drink'||product.category==='İçecekler';
  const bands=solid&&!isDrink?{fat:[3,17.5],sugar:[5,22.5],salt:[.3,1.5],saturatedFat:[1.5,5]}:
    product.serving==='100 ml'&&isDrink?{fat:[1.5,8.75],sugar:[2.5,11.25],salt:[.3,.75],saturatedFat:[.75,2.5]}:null;
  if(bands){
    const labels={fat:'Yağ',sugar:'Toplam şeker',salt:'Tuz',saturatedFat:'Doymuş yağ'};
    const texts={fat:'Yağ miktarı enerji alımını etkiler; türü ve porsiyonu birlikte değerlendirilir.',sugar:'Toplam şeker, ilave veya serbest şeker miktarını tek başına göstermez.',salt:'Fazla tuz tüketimi kan basıncını artırabilir.',saturatedFat:'WHO, doymuş yağ yerine doymamış yağlara yer verilmesini önerir.'};
    for(const [key,[low,high]] of Object.entries(bands)){
      if(!knownNutrient(product[key])||product[key]<=low)continue;
      const isHigh=product[key]>high,level=isHigh?'yüksek':'orta düzey';
      const title=isHigh?(key==='fat'?'Yağ miktarına dikkat':key==='sugar'?'Şeker miktarına dikkat':key==='salt'?'Tuz miktarına dikkat':'Doymuş yağ miktarına dikkat'):labels[key]+': orta düzey';
      add(cautions,(isHigh?'high-':'medium-')+key,title,'Etiket: '+label(key)+'. '+(solid?'100 g katı gıda':'100 ml içecek')+' için '+level+' miktar bandı; düşük üst sınırı '+healthNumber(low)+' g, yüksek sınırı '+healthNumber(high)+' g.',texts[key],
        'Bu, Birleşik Krallık etiket rehberiyle miktar sınıflamasıdır. Orta düzey, yüksek veya tek başına zararlı demek değildir. Yağ türü, toplam beslenme ve porsiyon önemlidir; kişisel risk hesaplanmaz.',
        key==='sugar'?['trafficLights','labels']:['trafficLights','diet']);
    }
  }
  const saltIngredients=matchedIngredients(product,patterns.salt);
  if(saltIngredients.length&&!knownNutrient(product.salt))add(cautions,'salt-unknown','Tuz var; miktarı bilinmiyor','İçerik eşleşmesi: '+saltIngredients.join(' · '),'Tuz alımını değerlendirirken miktar ve toplam günlük tüketim önemlidir.','Sayısal tuz verisi yok; bu ürün düşük, orta veya yüksek tuzlu olarak sınıflanmadı.',['diet','labels']);
  const saturatedSources=matchedIngredients(product,patterns.saturatedSource);
  if(saturatedSources.length&&!knownNutrient(product.saturatedFat))add(cautions,'saturated-unknown','Doymuş yağ kaynağı; miktarı bilinmiyor','İçerik eşleşmesi: '+saturatedSources.join(' · '),'Bu bileşenler doymuş yağ alımına katkıda bulunabilir.','Bileşen adı gram miktarını vermez. Yüksek doymuş yağ veya trans yağ sonucu çıkarılmadı.',['diet']);
  const partial=matchedIngredients(product,patterns.partialHydrogenated);
  if(validUnit&&(knownNutrient(product.transFat)&&product.transFat>0||partial.length))add(cautions,'trans-fat',partial.length?'Kısmen hidrojenize yağ içeriyor':'Etikette trans yağ bildiriliyor',
    partial.length?'İçerik eşleşmesi: '+partial.join(' · '):'Etiket: '+label('transFat')+'.',
    'Trans yağ alımı kalp ve damar sağlığı açısından dikkat gerektirir.',
    'Kısmen hidrojenize yağ, tam hidrojenize yağla aynı değildir. Yağ türünden veya kızartma adından trans yağ miktarı tahmin edilmez. Etiket sıfırı da mutlak yokluk garantisi değildir.',['transFat']);
  const colours=matchedIngredients(product,patterns.colours);
  if(colours.length)add(cautions,'child-colours','Belirli renklendiriciler: çocuklarda dikkat','İçerik eşleşmesi: '+colours.join(' · '),
    'Bu altı renklendirici için bazı çocuklarda aktivite ve dikkat üzerinde olumsuz etki olasılığına ilişkin uyarı bulunur.',
    'Uyarı yalnızca E102, E104, E110, E122, E124 ve E129 içindir; tüm renklendiricilere yayılmaz ve kişisel etki tanısı koymaz.',['colours']);
  const caffeine=matchedIngredients(product,patterns.caffeine);
  if(caffeine.length)add(cautions,'caffeine','Kafein: uyku ve hassas gruplar','İçerik eşleşmesi: '+caffeine.join(' · '),
    'Kafeinin etkisi alınan doza, tüketim saatine ve kişinin durumuna bağlıdır.',
    'Etiketten doz bilinmediği için yüksek kafein veya kişisel güvenli miktar hesaplanmaz; gebelik/emzirme ve çocuklar için yetişkinlerle aynı değerlendirme yapılamaz.',['caffeine']);
  const process=product.processingInfo;
  if(validSource(process?.source)&&['baked','fried','roasted'].includes(process.method)&&matchedIngredients(product,patterns.starch).length&&
    (process.temperatureC==null||knownNutrient(process.temperatureC)&&process.temperatureC>=120))add(cautions,'heat-process','Isıl işlem: akrilamid oluşumu olasılığı',
      'Üretici işlem beyanı: '+({baked:'fırınlama',fried:'kızartma',roasted:'kavurma'}[process.method])+'. Nişastalı bileşen mevcut.',
      'Nişastalı gıdalarda yüksek sıcaklık ve düşük nem koşullarında akrilamid oluşabilir.',
      'Bu ürüne ait akrilamid ölçümü yok. İşlem sıcaklığı ve nemi bilinmiyorsa oluştuğu sonucuna varılmaz; bu başlık koşula bağlı bir olasılıktır, zararlı madde tespiti değildir.',['acrylamide']);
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
  const msg=matchedIngredients(product,patterns.msg);
  if(msg.length)add(context,'msg','MSG hakkında bilinenler','İçerik eşleşmesi: '+msg.join(' · '),'FDA, MSG kullanımını genel olarak güvenli kabul eder.','Bu, herkese uygunluk garantisi değildir. Adının veya E621 kodunun varlığından ürün için zarar sonucu çıkarılmaz; miktar bilinmiyor.',['msg']);
  if(validUnit&&knownNutrient(product.sugar))add(context,'total-sugar','Toplam şeker ile serbest şeker farklıdır','Etiket: '+label('sugar')+'.','WHO’nun serbest şeker tanımı, toplam şekerle aynı değildir.','Etiketteki toplam şekeri doğrudan ilave şekere çevirmeyiz.',['diet']);
  const missing=requiredNutrients.filter(key=>!knownNutrient(product[key]));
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

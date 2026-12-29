// Match declared names, not substrings in brand names, descriptions or claims.
// See EFSA Food additives and the EU food additive database for identifiers.
const fold = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı','i');
const definitions = {
  'Koruyucu': [
    ['Potasyum sorbat',202,'potassium sorbate','postasyum sorbat'], ['Kalsiyum propiyonat',282,'calcium propionate','kalsiyum propionat'],
    ['Sorbik asit',200], ['Propiyonik asit',280], ['Potasyum propiyonat',283], ['Sodyum sülfit',221], ['Benzoik asit',210], ['Sodyum benzoat',211,'sodium benzoate'],
    ['Potasyum benzoat',212], ['Kalsiyum benzoat',213], ['Sodyum propiyonat',281],
    ['Sodyum nitrit',250], ['Potasyum nitrit',249], ['Sodyum nitrat',251], ['Potasyum nitrat',252],
    ['Sodyum metabisülfit',223], ['Potasyum metabisülfit',224], ['Kükürt dioksit',220], ['Natamisin',235],
  ],
  'Kıvam ve doku': [
    ['Polifosfatlar',452,'sodyum polifosfat','polifosfat'], ['Difosfatlar',450,'sodyum difosfat','difosfat'],
    ['Trifosfatlar',451,'sodyum trifosfat','trifosfat'], ['Kalsiyum klorür',509],
    ['Gam arabik',414,'arabik gam','akasya gamı'], ['Tara gam',417,'tara gamı'], ['Pektin',440,'pektinler'],
    ['Ağaç reçinesinin gliserol esterleri',445],
    ['Guar gam',412,'guar gamı'], ['Selüloz',460], ['Selüloz gamı',466,'karboksimetil selüloz'],
    ['Keçiboynuzu gamı',410,'keçiboynuzu gam'], ['Jellan gam',418,'gellan gam'],
    ['Ksantan gam',415,'ksantan gamı'], ['Gliserol',422,'gliserin','bitkisel gliserin'], ['Karragenan',407,'karagenan'], ['Hidroksipropil metilselüloz',464],
  ],
  'Emülgatör': [
    ['Poligliserol polirisinoleat',476,'poligliserol polirisinolat','poligliserol polirisinoleatı'],
    ['Amonyum fosfatitler',442,'amonyum fosfatitleri'],
    ['Yağ asitlerinin mono ve digliseritlerinin mono ve diasetil tartarik asit esterleri','472e','mono ve diasetil tartarik asit esterleri'],
    ['Lesitin',322,'lesitinler','ayçiçeği lesitinleri','ayçiçeği lesitini','ayçiçek lesitini','ayçiçek lesitinleri','soya lesitini'],
    ['Yağ asitlerinin mono ve digliseritleri',471,'mono ve digliseritler','mono ve digliserit','yağ asitlerinin mono ve digliseridleri'],
    ['Sodyum stearoil laktilat',481,'sodyum stearol 2 laktilat','sodyum stearoil 2 laktilat'],
  ],
  'Kabartıcı': [['Sodyum bikarbonat','500ii','sodyum hidrojen karbonat','sodyum hidrojenkarbonat'],['Sodyum asit pirofosfat','450i','disodyum difosfat'], ['Amonyum hidrojen karbonat','503ii','amonyum bikarbonat'], ['Potasyum karbonatlar',501,'potasyum karbonat']],
  'Asitlik düzenleyici': [['Hidroklorik asit',507],['Asetik asit',260],['Sodyum asetatlar',262,'sodyum asetat'],['Sodyum laktat',325],
    ['Fosforik asit',338],['Sodyum sitratlar',331,'sodyum sitrat','trisodyum sitrat'],
    ['Potasyum sitratlar',332,'tripotasyum sitrat','potasyum sitrat'],['Sodyum hidroksit',524],['Malik asit',296],['Laktik asit',270],['Sitrik asit',330]],
  'Gazlandırıcı': [['Karbondioksit',290,'karbon dioksit']],
  'Antioksidan': [
    ['Sodyum askorbat',301],['Sodyum eritorbat',316],['Kalsiyum disodyum EDTA',385],
    ['Propil gallat',310], ['Askorbil palmitat','304i'], ['Tokoferolce zengin ekstrakt',306],
    ['Alfa tokoferol',307], ['Askorbik asit',300], ['Biberiye ekstraktları',392],
  ],
  'Tatlandırıcı': [
    ['Steviol glikozitleri',960,'steviol glikozitler','steviol glikozit','steviol glikozidleri'],
    ['Siklamat',952,'sodyum siklamat'],['Sakkarin',954,'sodyum sakkarin'],['Sukraloz',955], ['Aspartam',951], ['Asesülfam K',950], ['Maltitol','965i'],
    ['Maltitol şurubu','965ii'], ['Sorbitol',420], ['Mannitol',421], ['İzomalt',953], ['Laktitol',966], ['Eritritol',968], ['Ksilitol',967],
  ],
  'Renklendirici': [
    ['Amonyum sülfit karamel','150d','sülfit amonyum karamel','amonyum sülfit karamel sınıf iv'],
    ['Karmin',120,'karminler'],['Beta karoten','160a','betakaroten'],['Antosiyaninler',163,'antosiyanin'],
    ['Lutein','161b'],['Riboflavin',101],['Paprika ekstraktı','160c'], ['Anatto biksin','160b','annatto biksin'], ['Sade karamel','150a']],
  'Lezzet artırıcı': [['Monosodyum glutamat',621,'msg']],
  'Topaklanmayı önleyici': [['Silikon dioksit',551,'silisyum dioksit']],
};
const names = new Map();
for (const [group, entries] of Object.entries(definitions)) {
  for (const [name, code, ...aliases] of entries) {
    const item = {group, name, code:'E'+code};
    for (const key of [name, ...aliases, item.code]) names.set(fold(key), item);
  }
}
// Longest name first so "selüloz gamı" is not counted again as "selüloz".
const terms = [...names.keys()].sort((a,b) => b.length-a.length);
const scan = new RegExp('\\b(?:'+terms.join('|')+'|e\\d{3,4}[a-z]*)\\b','g');
const functions = /\b(koruyucu|stabilizator|stabilizor|emulgator|tatlandirici|renklendirici|antioksidan|asitlik duzenleyici|kabartici|kivam artt?irici|lezzet artt?irici|aroma artt?irici|topaklanmayi onleyici|nem tutucu)(?:lar|ler)?\b/;
const negative = /\b(icermez|icermeyen|bulunmaz|yoktur|yok|kullanilmamistir|ilave edilmemistir|eklenmemistir|icermemektedir)\b/;

export const signalOptions = ['Koruyucu','Tatlandırıcı','Renklendirici','Lezzet artırıcı','Palm yağı','Şeker veya şurup','Kafein','Aroma verici','Nitrit veya nitrat','Sülfit'];
const signalsByName = [
  ['Palm yağı', /\b(palm|palmiye|palmolein)\b/],
  ['Şeker veya şurup', /\b(seker|sekeri|sakkaroz|sukroz|dekstroz|glikoz|glukoz|fruktoz|invert seker|misir surubu|pirinc surubu)\b/],
  ['Kafein', /\b(kafein|kafeinli)\b/],
  ['Aroma verici', /\b(aroma(?:lar|si)?(?! artt?irici)|aroma vericiler)\b/],
];
export function passesExclusions(product, excluded) {
  if (!excluded.length) return true;
  const label = reviewLabel(product);
  return !!label?.rankable && !(label.declared && excluded.includes('Koruyucu')) &&
    !label.signals.some(s=>excluded.includes(s));
}

export function reviewLabel(product) {
  const text = (product.ingredients ?? []).join('; ') || product.ingredientsText || '';
  if (!text.trim() || /^(?:bilinmiyor|belirtilmedi|bilgi yok|[-.? ]+)$/i.test(fold(text.trim()))) return null;
  const found = new Map();
  const unknown = new Set();
  const signals = new Set();
  let unnamedPreservative = false;
  for (const line of text.split(/[;\n.]/)) {
    const clean = fold(line).replace(/[-‐–]/g,' ').replace(/\s+/g,' ')
      .replace(/\be\s*(\d{3,4})(?:\s*\((i{1,3}|iv)\))?/g,(_,id,suffix) => 'e'+id+(suffix||''))
      // A group number and its explicit name on one label describe a single ingredient.
      .replace(/\be500\s+(?=sodyum (?:bikarbonat|hidrojen ?karbonat)\b)/g, '');
    // A claim in one clause must not hide a separate declaration.
    const clauses = clean.split(/,|\bama\b|\bancak\b/).filter(part => !negative.test(part));
    const positive = clauses.join(',');
    if (/\bkoruyucu(?:lar)?\b/.test(positive)) unnamedPreservative = true;
    for (const [label,pattern] of signalsByName) if (pattern.test(positive)) signals.add(label);
    for (const [key,pattern] of [['Tatlandırıcı',/\btatlandirici(?:lar)?\b/],['Renklendirici',/\brenklendirici(?:ler)?\b/],['Lezzet artırıcı',/\b(lezzet|aroma) artt?irici/]]) {
      if (pattern.test(positive)) signals.add(key);
    }
    const matches = positive.match(scan) || [];
    for (const term of matches) {
      const item = names.get(term);
      if (!item) { unknown.add(term.toUpperCase()); continue; }
      if (['riboflavin','beta karoten','betakaroten','lutein'].includes(term) && !positive.includes('renklendirici')) continue;
      if (['Tatlandırıcı','Renklendirici','Lezzet artırıcı'].includes(item.group)) signals.add(item.group);
      if (/^E(249|25[012])$/.test(item.code)) signals.add('Nitrit veya nitrat');
      if (['E262','E325'].includes(item.code) && /\bkoruyucu(?:lar)?\b/.test(positive)) {
        found.set(item.code,{...item,group:'Koruyucu'});
        continue;
      }
      if (/^E22[0134]$/.test(item.code)) {
        signals.add('Sülfit');
        const group = positive.includes('un islem') ? 'Un işlem maddesi' : positive.includes('antioksidan') ? 'Antioksidan' : null;
        if (group) {
          if (!found.has(item.code)) found.set(item.code,{...item,group});
          continue;
        }
      }
      found.set(item.code,item);
    }
    if (functions.test(positive) && !matches.length) unknown.add('Adı eşleşmeyen katkı grubu');
  }
  const items = [...found.values()];
  const preservatives = items.filter(i => i.group === 'Koruyucu').map(i=>i.name+' ('+i.code+')');
  const declared = unnamedPreservative || preservatives.length>0;
  if (unnamedPreservative && !preservatives.length) unknown.add('Koruyucu adı eşleşmedi');
  const rankable = Boolean(product.ingredientSource?.url && !product.userProvided && !unknown.size);
  return {items, preservatives, declared, signals:signalOptions.filter(s=>signals.has(s)), unknown:[...unknown], rankable};
}

export function byAdditives(a,b) {
  const x=reviewLabel(a), y=reviewLabel(b);
  if (!x?.rankable || !y?.rankable) return Number(!!y?.rankable)-Number(!!x?.rankable);
  return x.items.length-y.items.length || x.preservatives.length-y.preservatives.length;
}

// A broad category (e.g. breakfast) alone does not imply substitutability.
export function similarProducts(product, catalog) {
  if (!product.family || product.userProvided) return [];
  const seen = new Set([String(product.id)]);
  return catalog.filter(other=>{
    if (other.family !== product.family || other.userProvided || seen.has(String(other.id))) return false;
    seen.add(String(other.id));
    return true;
  }).sort((a,b)=> Number(b.serving===product.serving)-Number(a.serving===product.serving)
    || byAdditives(a,b) || Number(a.brand===product.brand)-Number(b.brand===product.brand));
}

export function fewerAlternative(product, catalog) {
  const current=reviewLabel(product);
  if (!current?.rankable || !current.items.length) return null;
  return similarProducts(product,catalog).find(other=>{
    const label=reviewLabel(other);
    return label?.rankable && label.items.length<current.items.length &&
      label.preservatives.length<=current.preservatives.length;
  }) ?? null;
}

export function labelVerdict(products) {
  const labels=products.map(reviewLabel);
  if (labels.some(label=>!label?.rankable)) return 'Eksik veya doğrulanmamış etiketler için sıralama yapılmadı.';
  if (new Set(products.map(p=>p.family || p.category)).size>1) return 'Farklı türlerdeki ürünlerin etiketlerini ayrı ayrı inceleyebilirsin.';
  const min=Math.min(...labels.map(l=>l.items.length));
  const best=products.filter((_,i)=>labels[i].items.length===min);
  if (best.length===products.length) return 'Eşleşen katkı sayısı aynı. Koruyucu bilgilerini ayrıca kontrol et.';
  return 'En az katkı eşleşmesi · '+best.map(p=>p.brand+' '+p.name).join(' ve ');
}

// Match declared names, not substrings in brand names, descriptions or claims.
// See EFSA Food additives and the EU food additive database for identifiers.
const fold = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ı','i');
const definitions = {
  'Koruyucu': [
    ['Potasyum sorbat',202,'potassium sorbate'], ['Kalsiyum propiyonat',282,'calcium propionate','kalsiyum propionat'],
    ['Sorbik asit',200], ['Propiyonik asit',280], ['Potasyum propiyonat',283], ['Sodyum sülfit',221], ['Benzoik asit',210], ['Sodyum benzoat',211,'sodium benzoate'],
    ['Potasyum benzoat',212], ['Kalsiyum benzoat',213], ['Sodyum propiyonat',281],
    ['Sodyum nitrit',250], ['Potasyum nitrit',249], ['Sodyum nitrat',251], ['Potasyum nitrat',252],
    ['Sodyum metabisülfit',223], ['Potasyum metabisülfit',224], ['Kükürt dioksit',220], ['Natamisin',235],
  ],
  'Kıvam ve doku': [
    ['Guar gam',412,'guar gamı'], ['Selüloz',460], ['Selüloz gamı',466,'karboksimetil selüloz'],
    ['Keçiboynuzu gamı',410,'keçiboynuzu gam'], ['Jellan gam',418,'gellan gam'],
    ['Ksantan gam',415,'ksantan gamı'], ['Gliserol',422,'gliserin','bitkisel gliserin'], ['Karragenan',407,'karagenan'], ['Hidroksipropil metilselüloz',464],
  ],
  'Emülgatör': [
    ['Lesitin',322,'lesitinler','ayçiçeği lesitinleri','ayçiçeği lesitini','soya lesitini'],
    ['Yağ asitlerinin mono ve digliseritleri',471,'mono ve digliseritler','mono ve digliserit'],
    ['Sodyum stearoil laktilat',481,'sodyum stearol 2 laktilat','sodyum stearoil 2 laktilat'],
  ],
  'Kabartıcı': [['Sodyum bikarbonat','500ii','sodyum hidrojen karbonat','sodyum hidrojenkarbonat'],['Sodyum asit pirofosfat','450i']],
  'Asitlik düzenleyici': [['Malik asit',296],['Laktik asit',270],['Sitrik asit',330]],
  'Antioksidan': [
    ['Propil gallat',310], ['Askorbil palmitat','304i'], ['Tokoferolce zengin ekstrakt',306],
    ['Alfa tokoferol',307], ['Askorbik asit',300], ['Biberiye ekstraktları',392],
  ],
  'Tatlandırıcı': [
    ['Sukraloz',955], ['Aspartam',951], ['Asesülfam K',950], ['Maltitol','965i'],
    ['Maltitol şurubu','965ii'], ['Sorbitol',420], ['Mannitol',421], ['İzomalt',953], ['Laktitol',966], ['Eritritol',968], ['Ksilitol',967],
  ],
  'Renklendirici': [['Paprika ekstraktı','160c'], ['Anatto biksin','160b','annatto biksin'], ['Sade karamel','150a']],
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

export function reviewLabel(product) {
  const text = (product.ingredients ?? []).join('; ') || product.ingredientsText || '';
  if (!text.trim() || /^(?:bilinmiyor|belirtilmedi|bilgi yok|[-.? ]+)$/i.test(fold(text.trim()))) return null;
  const found = new Map();
  const unknown = new Set();
  let unnamedPreservative = false;
  for (const line of text.split(/[;\n.]/)) {
    const clean = fold(line).replace(/[-‐–]/g,' ').replace(/\s+/g,' ')
      .replace(/\be\s*(\d{3,4})(?:\s*\((i{1,3}|iv)\))?/g,(_,id,suffix) => 'e'+id+(suffix||''));
    // A claim in one clause must not hide a separate declaration.
    const clauses = clean.split(/,|\bama\b|\bancak\b/).filter(part => !negative.test(part));
    const positive = clauses.join(',');
    if (/\bkoruyucu(?:lar)?\b/.test(positive)) unnamedPreservative = true;
    const matches = positive.match(scan) || [];
    for (const term of matches) {
      const item = names.get(term);
      if (item) found.set(item.code,item);
      else unknown.add(term.toUpperCase());
    }
    if (functions.test(positive) && !matches.length) unknown.add('Adı eşleşmeyen katkı grubu');
  }
  const items = [...found.values()];
  const preservatives = items.filter(i => i.group === 'Koruyucu').map(i=>i.name+' ('+i.code+')');
  const declared = unnamedPreservative || preservatives.length>0;
  if (unnamedPreservative && !preservatives.length) unknown.add('Koruyucu adı eşleşmedi');
  const rankable = Boolean(product.ingredientSource?.url && !product.userProvided && !unknown.size);
  return {items, preservatives, declared, unknown:[...unknown], rankable};
}

export function byAdditives(a,b) {
  const x=reviewLabel(a), y=reviewLabel(b);
  if (!x?.rankable || !y?.rankable) return Number(!!y?.rankable)-Number(!!x?.rankable);
  return x.items.length-y.items.length || x.preservatives.length-y.preservatives.length;
}

// A broad category (e.g. breakfast) alone does not imply substitutability.
export function fewerAlternative(product, catalog) {
  const current=reviewLabel(product);
  if (!current?.rankable || !current.items.length) return null;
  const family = /\b(lavas|granola|protein bar|protein tozu|cipsi|badem icecegi|kavurma)\b/;
  const kind = fold(product.name).match(family)?.[0];
  if (!kind) return null;
  return catalog.filter(other=>{
    if (other.category!==product.category || other.serving!==product.serving ||
        fold(other.name).match(family)?.[0]!==kind) return false;
    const label=reviewLabel(other);
    return label?.rankable && label.items.length<current.items.length &&
      label.preservatives.length<=current.preservatives.length;
  }).sort(byAdditives)[0] ?? null;
}

export function labelVerdict(products) {
  const labels=products.map(reviewLabel);
  if (labels.some(label=>!label?.rankable)) return 'Eksik veya doğrulanmamış etiketler için sıralama yapılmadı.';
  if (new Set(products.map(p=>p.category)).size>1) return 'Farklı kategorilerdeki ürünlerin etiketlerini ayrı ayrı inceleyebilirsin.';
  const min=Math.min(...labels.map(l=>l.items.length));
  const best=products.filter((_,i)=>labels[i].items.length===min);
  if (best.length===products.length) return 'Eşleşen katkı sayısı aynı. Koruyucu bilgilerini ayrıca kontrol et.';
  return 'En az katkı eşleşmesi · '+best.map(p=>p.brand+' '+p.name).join(' ve ');
}

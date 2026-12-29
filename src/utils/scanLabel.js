import { inScope } from '../data/productScope.js';
import { reviewLabel } from './labelReview.js';

// Match folded Turkish headings but slice the original text, preserving codes,
// percentages and trace warnings. One input character stays one character.
function fold(value) {
  return value.replace(/[çÇğĞıİöÖşŞüÜéÉ]/g, letter =>
    letter === 'ı' ? 'i' : letter.normalize('NFD')[0]).toLowerCase();
}
const title = /\bicindekiler\s*[:：-]?\s*/;
const footers = [
  /besin degerleri|enerji ve besin|saklama kosullari|net miktar/,
  /tavsiye edilen tuketim|son tuketim tarihi|uretici firma|isletme kayit|parti\s*(?:no\b|numarasi)/,
  /muhafaza ediniz|urunlerimizin hicbir|allergen x[əae]b[əae]rdarligi/,
  /\bt[əae]rkibi\s*[:：]|\b(?:ingredients|zutaten)\s*[:：]/,
];

export function ingredientSection(value) {
  const text = value.replace(/\r/g,'').replace(/(\p{L})-\n(?=\p{Ll})/gu,'$1').replace(/\s+/g,' ').trim();
  const normalized = fold(text);
  const heading = title.exec(normalized);
  const start = heading ? heading.index + heading[0].length : 0;
  if (heading && !inScope({name:text.slice(0,start),category:''})) {
    return {text,heading:false,bounded:false};
  }
  const body = normalized.slice(start);
  let end = Math.min(body.length,...footers.map(pattern=>pattern.exec(body)?.index ?? body.length));
  // If the second language marker is garbled, keep the Turkish warning in full.
  const trace = /(?:\beser|miktarda|\balerjen)\b.{0,350}?\bicerebilir\b[.!]?/.exec(body);
  if (trace) {
    const after = trace.index + trace[0].length;
    if (after <= end && (end < body.length || /^\s*(?:az|en|de|fr)\b/.test(body.slice(after)))) end = after;
  }
  return {text:text.slice(start,start+end).trim(), heading:!!heading, bounded:end<body.length};
}

export function extractIngredients(value) {
  return ingredientSection(value).text;
}

// A lost percent sign can resemble 9 or 96. Never guess a dose or an E code.
const ambiguousCode = /\bE\s*[-:]?\s*(?:[0-9OIl]{1,2}|[0-9OIl]*[OIl][0-9OIl]+)\b/i;
export function reviewTokens(text) {
  const pattern = /E\s*[-:]?\s*[0-9OIl]*\d[0-9OIl]*|[*©]?\d+[.,]?[A-Z]?\d*|[A-Z]\d+/gi;
  const tokens = [];
  for (const match of text.matchAll(pattern)) {
    const value = match[0].replace(/[.,]$/,'');
    if (/^E/i.test(value) && !ambiguousCode.test(value)) continue;
    if (text.slice(0,match.index).trimEnd().endsWith('%')) continue;
    tokens.push({value,index:match.index});
    if (tokens.length === 12) break;
  }
  return tokens;
}

function words(text) {
  return new Set(fold(text).match(/[a-z]{3,}/g) || []);
}

// A catalog record is a reading aid only. Never replace the actual label or infer
// a brand from a short list of common ingredients shared by many products.
export function referenceLabel(text,catalog) {
  if (!inScope({name:text,category:''})) return null;
  const input = words(text);
  if (input.size < 12) return null;
  let best = null, score = 0, runnerUp = 0;
  for (const product of catalog) {
    if (!product.ingredientSource?.url || product.userProvided || !product.ingredients?.length || !inScope(product)) continue;
    const candidate = words(product.ingredients.join(' '));
    let shared = 0;
    for (const word of candidate) if (input.has(word)) shared++;
    if (shared < 10) continue;
    const similarity = 2*shared/(input.size+candidate.size);
    if (similarity > score) {
      runnerUp = score;
      best = product;
      score = similarity;
    } else runnerUp = Math.max(runnerUp,similarity);
  }
  return score >= .65 && score-runnerUp >= .10 ? best : null;
}

export function inspectScan(text, family, catalog) {
  if (text.length > 4000) return {error:'Yalnızca içindekiler bölümünü kullan.'};
  text = extractIngredients(text);
  // A negative packaging claim does not identify an alcoholic drink.
  const scopeText = text.replace(/\balkol\s+(?:[iİıI][çc]ermez|kat[ıi]lmam[ıi][şs]t[ıi]r|yoktur)\b/giu,'');
  if (!inScope({name:scopeText, category:family})) return {error:'Alkol ve tütün ürünleri değerlendirme dışında.'};
  if (!/\p{L}{2}/u.test(text)) return {error:'İçindekiler bölümünü yeniden çek veya metni elle düzelt.'};
  const label = reviewLabel({ingredientsText:text, userProvided:true});
  if (!label) return {error:'İçindekiler listesini kontrol et.'};
  const result = {label, options:[]};
  if (label.unknown.length || ambiguousCode.test(text)) {
    return {...result, reason:'Bazı katkı adları veya kodları belirsiz. Ambalajdan kontrol edip düzeltmeden öneri sunamıyoruz.'};
  }
  if (!family) return {...result, reason:'Benzer ürünlerle karşılaştırmak için ürün grubunu seçip tekrar incele.'};
  if (!label.items.length) return {...result, reason:'Daha az katkı eşleşmesine göre önerebileceğimiz bir ürün yok.'};
  for (const product of catalog) {
    if (product.family !== family || product.userProvided || !inScope(product)) continue;
    const other = reviewLabel(product);
    if (!other?.rankable) continue;
    const fewer = label.items.length - other.items.length;
    const fewerPreservatives = label.preservatives.length - other.preservatives.length;
    if (fewer >= 0 && fewerPreservatives >= 0 && fewer + fewerPreservatives > 0) {
      result.options.push({product, other, fewer, fewerPreservatives});
    }
  }
  result.options.sort((a,b) => b.fewer - a.fewer || b.fewerPreservatives - a.fewerPreservatives);
  result.options = result.options.slice(0,3);
  if (!result.options.length) result.reason = 'Bu grupta katkı veya koruyucu sayısı daha düşük olup diğer ölçütü artırmayan bir ürün bulamadık.';
  return result;
}

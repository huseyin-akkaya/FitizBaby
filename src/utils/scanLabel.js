import { inScope } from '../data/productScope.js';
import { reviewLabel } from './labelReview.js';

export function extractIngredients(value) {
  const text = value.replace(/\r/g, '').replace(/(\p{L})-\n(?=\p{Ll})/gu, '$1').replace(/\s+/g, ' ').trim();
  const heading = /[iİıI]ç[iİıI]ndek[iİıI]ler\s*[:：-]?\s*/iu.exec(text);
  const body = heading ? text.slice(heading.index + heading[0].length) : text;
  return body.split(/(?:bes[iİıI]n değerler[iİıI]|enerj[iİıI] ve bes[iİıI]n|saklama koşulları|net m[iİıI]ktar)/iu)[0].trim();
}

export function inspectScan(text, family, catalog) {
  if (!inScope({name:text, category:family})) return {error:'Alkol ve tütün ürünleri değerlendirme dışında.'};
  if (text.length > 4000 || !/\p{L}{2}/u.test(text)) return {error:'İçindekiler bölümünü yeniden çek veya metni elle düzelt.'};
  const label = reviewLabel({ingredientsText:text, userProvided:true});
  if (!label) return {error:'İçindekiler listesini kontrol et.'};
  const result = {label, options:[]};
  if (label.unknown.length || /\bE\s*[-:]?\s*(?:[0-9OIl]{1,2}|[0-9OIl]*[OIl][0-9OIl]+)\b/i.test(text)) {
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

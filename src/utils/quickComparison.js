import {reviewLabel} from './labelReview.js';

export function quickComparison(products) {
  const rows = products.map(product => ({product, label:reviewLabel(product)}));
  const skip = reason => ({rows, title:'Kazanan belirlenmedi', reason});
  if (products.length < 2) return skip('Bir ürün daha seç.');
  if (rows.some(row => !row.label?.rankable)) return skip('Eksik veya doğrulanmamış etiket var.');
  if (!products[0].family || products.some(p => p.family !== products[0].family)) return skip('Aynı gruptan ürünler seç.');
  if (!products[0].serving || products.some(p => p.serving !== products[0].serving)) return skip('Referans ölçüleri farklı.');
  const least = Math.min(...rows.map(row => row.label.items.length));
  const fewestPreservatives = Math.min(...rows.map(row => row.label.preservatives.length));
  const best = rows.filter(({label}) => label.items.length === least && label.preservatives.length === fewestPreservatives);
  if (!best.length) return skip('Daha az katkı içeren üründe daha çok koruyucu var.');
  if (best.length > 1) return {rows, title:'Berabere', reason: best.length === products.length ?
    'Katkı ve koruyucu sayıları aynı.' : best.length + ' ürün aynı sayılarla önde.', leaders:best};
  const winner = best[0];
  const others = rows.filter(row => row !== winner);
  const gap = Math.min(...others.map(row => row.label.items.length)) - least;
  const reason = others.length === 1 ?
    [gap ? gap + ' daha az katkı' : 'Katkı sayısı aynı',
      others[0].label.preservatives.length === fewestPreservatives ? 'Koruyucu sayısı aynı' :
      (others[0].label.preservatives.length - fewestPreservatives) + ' daha az koruyucu'].join(' · ') :
    gap ? 'En yakın üründen ' + gap + ' daha az katkı' : 'Katkı sayısı eşit olanlar arasında en az koruyucu';
  return {rows:others, winner, title:'Kazanan ürün', reason};
}

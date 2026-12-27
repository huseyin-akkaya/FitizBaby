import {hasFullNutrition} from '../../src/data/nutritionPolicy.js';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,sep} from 'node:path';
import {products} from '../../src/data/products.js';
import {getProductHealth,nutrientLabels} from '../../src/utils/productHealth.js';
const publicRoot=fileURLToPath(new URL('../../public/',import.meta.url));
const ids=new Set(),errors=[];
console.log('FitizBaby · yerel katalog kontrolü (ağ isteği ve veri yazma yok)');
console.log('Toplam ürün: '+products.length);
for(const category of [...new Set(products.map(product=>product.category))]){
 const items=products.filter(product=>product.category===category);
 console.log(category+': '+items.length+' ürün · 8 ürüne ulaşmak için '+Math.max(0,8-items.length)+' yeni, kaynaklı kayıt');
}
for(const product of products){
 if(ids.has(String(product.id)))errors.push('Tekrarlanan ürün kimliği: '+product.id);ids.add(String(product.id));
 const image=resolve(publicRoot,String(product.image||'').replace(/^\//,''));
 if(!image.startsWith(resolve(publicRoot)+sep)||!existsSync(image))errors.push('Yerel görsel bulunamadı: '+product.id);
 if(!['100 g','100 ml'].includes(product.serving))errors.push('Geçersiz referans: '+product.id);
 if(!hasFullNutrition(product))errors.push('Eksik besin tablosu veya kaynak: '+product.id);
 const result=getProductHealth(product);
 if(result.findings.some(finding=>!finding.sources.length||!finding.observation||!finding.limitation))errors.push('Eksik değerlendirme dayanağı: '+product.id);
 if(result.missing.length)console.log(product.id+' · '+product.brand+' '+product.name+' · Bilinmeyen: '+result.missing.map(key=>nutrientLabels[key]).join(', '));
 if(product.allergenInfo?.mayContain==null)console.log(product.id+' · Eser miktar bilgisi kaynakta bilinmiyor.');
}
if(errors.length){for(const error of errors)console.error(error);process.exitCode=1;}
else console.log('Kimlik, referans, yedi besin değeri, kaynak, yerel görsel ve değerlendirme dayanakları geçerli. Bilinmeyen alanlar sıfıra çevrilmedi.');

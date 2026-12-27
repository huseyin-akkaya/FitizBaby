// Original schematic illustrations, independent of the manufacturer's packaging.
import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
import {products} from '../src/data/products.js';
const dir='public/images/products/labels';
await mkdir(dir,{recursive:true});
const palette=['#175947','#983a29','#39517d','#675383','#21646a','#81532e','#9b3855','#344e31'];
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const text=(s,y,size,color)=>`<text x="200" y="${y}" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="${Math.min(size,310/s.length)}" fill="${color}">${escape(s)}</text>`;
function draw({brand,name,id,family,category,serving}) {
 const tone=palette[[...brand].reduce((n,c)=>n+c.charCodeAt(0),0)%palette.length];
 const jar=/salça|reçel|ezmesi|turşu|kreması|balı|mayonez|hardal/i.test(family);
 const tin=/Ton balığı|Tane mısır|Haşlanmış|Garnitür|Yaprak sarma|Barbunya/.test(family)||/Kutu/.test(name);
 const bottle=!tin&&!jar&&(/Ketçap|sos/.test(family)||serving==='100 ml');
 const shape=bottle?'M155 44H245V77Q245 88 276 109Q300 121 300 151V335Q300 360 276 360H124Q100 360 100 335V151Q100 121 124 109Q155 88 155 77Z':
   jar?'M94 98H306V115Q321 126 321 146V328Q321 350 298 350H102Q79 350 79 328V146Q79 126 94 115Z':
   tin?'M75 108Q200 95 325 108V327Q200 348 75 327Z':
   'M68 52Q200 41 332 52L319 91Q341 204 319 311L332 355Q200 342 68 355L81 311Q59 204 81 91Z';
 const lid=bottle?[150,27,100,32]:jar?[83,75,234,35]:tin?[71,100,258,14]:[71,55,258,6];
 const label=family.split(' '),split=family.length>14?label.findIndex((_,i)=>label.slice(0,i+1).join(' ').length>12):-1;
 const words=split>0?[label.slice(0,split).join(' '),label.slice(split).join(' ')]:[family];
 const detail=name.replace(new RegExp(family,'i'),'').trim().split(' ').filter(Boolean).slice(0,3).join(' ').slice(0,23);
 return `<svg width="400" height="400" xmlns="http://www.w3.org/2000/svg">
 <defs><clipPath id="pack"><path d="${shape}"/></clipPath><linearGradient id="light">
 <stop stop-color="#000" stop-opacity=".27"/><stop offset=".15" stop-color="white" stop-opacity=".22"/><stop offset=".46" stop-color="white" stop-opacity="0"/><stop offset=".88" stop-color="black" stop-opacity=".09"/><stop offset="1" stop-opacity=".35"/></linearGradient></defs>
 <ellipse cx="200" cy="359" rx="125" ry="12" opacity=".09"/>
 <g clip-path="url(#pack)"><path d="${shape}" fill="${tone}"/>
 <path d="M55 156 Q166 201 345 145V300Q176 344 55 297Z" fill="#fff9e7"/>
 <circle cx="200" cy="174" r="29" fill="#f9c265"/>
 <path d="M200 191Q167 185 176 161Q205 164 200 191Q193 154 222 155Q229 176 200 191" fill="${tone}"/>
 ${text(brand,137,26,'white')}${words.map((w,i)=>text(w,words.length===1?249:230+27*i,26,tone)).join('')}
 ${text(detail,289,16,'#483b2b')}
 <path fill="url(#light)" d="${shape}"/></g>
 <rect x="${lid[0]}" y="${lid[1]}" width="${lid[2]}" height="${lid[3]}" rx="5" fill="#d9aa56"/>
 <rect x="${lid[0]}" y="${lid[1]}" width="${lid[2]}" height="${lid[3]}" rx="5" fill="url(#light)"/>
 </svg>`;
}
for(const product of products.filter(p=>p.id>=Number(process.argv[2] || 1000))) {
 await sharp(Buffer.from(draw(product))).webp({quality:84}).toFile(dir+'/'+product.id+'.webp');
}

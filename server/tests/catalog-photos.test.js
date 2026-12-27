import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {products} from '../../src/data/products.js';

test('K22 · every product has a readable photo and a distinct lightweight preview',async()=>{
  const photos=new Set(), previews=new Set();
  const sources=await readFile(new URL('../../public/images/products/photos/SOURCES.md',import.meta.url),'utf8');
  const read=async(path,seen)=>{
    assert.match(path,/^\/images\/products\/[\w/-]+\.(webp|png|jpg)$/);
    const bytes=await readFile(new URL('../../public'+path,import.meta.url));
    const hash=createHash('sha256').update(bytes).digest('hex');
    assert.ok(!seen.has(hash),'Duplicate photo '+path);
    seen.add(hash);
    const {info}=await sharp(bytes).raw().toBuffer({resolveWithObject:true});
    assert.ok(Math.min(info.width,info.height)>=50,path);
    return info;
  };
  for(const p of products){
    assert.equal(p.thumbnail,'/images/products/thumbs/'+p.id+'.webp');
    assert.ok(!p.image.includes('/labels/'));
    if(p.image.includes('/photos/')){
      assert.equal(p.image,'/images/products/photos/'+p.id+'.webp');
      assert.ok(sources.includes(']('+p.ingredientSource.url+')'),String(p.id));
    }
    const original=await read(p.image,photos);
    const preview=await read(p.thumbnail,previews);
    assert.ok(Math.max(preview.width,preview.height)<=300);
    assert.ok(Math.abs(original.width/original.height-preview.width/preview.height)<0.04,p.image);
  }
  assert.equal(previews.size,products.length);
});

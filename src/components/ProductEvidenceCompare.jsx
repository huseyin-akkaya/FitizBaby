import {Link} from 'react-router-dom';
import {getProductHealth} from '../utils/productHealth.js';
import './ProductHealth.css';

function shortList(items){
  return items.slice(0,3).join(', ')+(items.length>3?' (+'+(items.length-3)+')':'');
}

function Finding({item,result}){
  return <details className="evidence-compare-finding">
    <summary className="min-h-11 rounded-lg bg-zinc-50 px-3 py-3">
      <span>{item.title}</span>
      {item.id==='allergy'&&<span className="mt-1 block text-sm font-normal">
        İçerir: {shortList(result.contains)||'Beyan belirtilmemiş'}
        {' · '}Eser miktar: {shortList(result.traces)||'Kaynakta bildirilmemiş'}
      </span>}
      {item.id==='heat-process'&&<span className="mt-1 block text-sm font-normal">Koşula bağlı; üründe ölçülmedi</span>}
    </summary>
    <p className="mt-2 text-sm">{item.text}</p>
    <p className="mt-2 text-sm">{item.limitation}</p>
    <details className="evidence-compare-proof">
      <summary className="min-h-11 px-2 py-3">Gerekçe ve resmî kaynaklar</summary>
      <p className="mt-2 text-sm">{item.observation}</p>
      {item.sources.map(source=><p key={source.url} className="mt-2 text-sm">
        <a href={source.url} target="_blank" rel="noreferrer">{source.authority} · {source.title}</a>
      </p>)}
    </details>
  </details>;
}

export default function ProductEvidenceCompare({products}){
  return <section className="rounded-2xl border border-green-200 bg-white p-5 sm:p-6" aria-labelledby="compare-evidence-title">
    <p className="evidence-kicker">İÇERİKTEKİ FARKI ANLA</p>
    <h2 id="compare-evidence-title" className="mt-2 text-xl font-bold">İçerikte dikkat noktaları</h2>
    <p className="my-3 text-sm leading-6">Miktar sınıfları 100 g/ml etiket referansına göredir. Tükettiğin miktar için ürün özetinde porsiyon seç.</p>
    <div className="evidence-compare">{products.map(product=>{
      const result=getProductHealth(product);
      const cautions=[...result.cautions.filter(item=>item.id==='allergy'),...result.cautions.filter(item=>item.id!=='allergy')];
      return <article key={product.id} className="rounded-xl border border-zinc-200 p-4">
        <h3 className="font-bold">{product.name}</h3>
        {product.userProvided&&<p className="text-sm">Kullanıcı beyanı</p>}
        {cautions.map(item=><Finding key={item.id} item={item} result={result}/>)}
        {!cautions.length&&<p className="mt-2 text-sm">Bu kurallarla uyarı oluşmadı; risksizlik anlamına gelmez.</p>}
        {result.benefits.length>0&&<details className="evidence-compare-benefits">
          <summary className="min-h-11 px-2 py-3">Besinlerin faydalarını gör</summary>
          {result.benefits.map(item=><Finding key={item.id} item={item} result={result}/>)}
        </details>}
        {result.missing.length>0&&<p className="mt-3 text-sm">Eksik bilgi: {result.missing.length} besin alanı.</p>}
        {!result.contains.length&&!result.traces.length&&<p className="mt-2 text-sm">Alerjen bilgisi eksik.</p>}
        <Link className="mt-3 inline-block text-sm" to={'/products/'+product.id+'#content-analysis'}>Ürün özetini aç</Link>
      </article>;
    })}</div>
  </section>;
}

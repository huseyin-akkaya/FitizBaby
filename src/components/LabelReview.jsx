import { reviewLabel, labelVerdict } from '../utils/labelReview.js';

function summary(label) {
  if (!label) return 'İçerik bilgisi eksik';
  if (label.declared) return label.preservatives.length ? label.preservatives.length+' koruyucu eşleşti' : 'Koruyucu beyanı var';
  if (label.unknown.length) return 'Etiketi kontrol et';
  return label.items.length ? label.items.length+' katkı eşleşti' : 'Katkı eşleşmesi yok';
}

export function LabelBadge({product}) {
  const label = reviewLabel(product);
  const style = label?.declared ? 'bg-amber-100 text-amber-950' : 'bg-zinc-100 text-zinc-700';
  return <><span className={'mt-2 w-fit rounded-lg px-2 py-1 text-xs font-semibold '+style}>
    {summary(label)}
  </span>{label?.signals.length>0 && <span className="mt-1 text-xs leading-5 text-zinc-600">{label.signals.slice(0,2).join(" · ")}{label.signals.length>2 && " · +"+(label.signals.length-2)}</span>}</>;
}

function LabelCard({product, compare}) {
  const label = reviewLabel(product);
  const source = product.ingredientSource;
  const groups = new Map();
  for (const {group,name,code} of label?.items ?? []) {
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(name+' ('+code+')');
  }
  return <article className="min-w-0 rounded-xl border border-zinc-200 bg-white p-4 [overflow-wrap:anywhere]">
    {compare && <h3 className="mb-3 font-bold text-zinc-900">{product.brand} · {product.name}</h3>}
    {product.userProvided && <p className="mb-2 text-sm">Kullanıcı beyanı · Doğrulanmadı</p>}
    {!label ? <p>İçerik bilgisi eksik</p> : <>
      <p className="text-base font-semibold text-zinc-900">
        {label.items.length ? label.items.length+' farklı katkı eşleşti' : label.unknown.length ? 'Kısmi etiket bilgisi' : 'Katkı eşleşmesi yok'}
      </p>
      {label.declared ? <div className="mt-2 rounded-lg border-l-4 border-amber-500 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-950">
        <strong>Koruyucu beyanı var</strong>
        {label.preservatives.map(item=><div key={item}>{item}</div>)}
      </div> : <p className="mt-1 text-sm text-zinc-600">Koruyucu eşleşmesi yok.</p>}
      {label.signals.length>0 && <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Etikette belirtilenler">
        {label.signals.map(signal=><li key={signal} className="rounded-md bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-950">{signal}</li>)}
      </ul>}
      {label.unknown.length>0 && <p className="mt-2 text-sm text-amber-900">Kontrol et · {label.unknown.join(', ')}</p>}
      {groups.size>Number(groups.has('Koruyucu')) && <details className="mt-2 text-sm">
        <summary className="cursor-pointer py-3 font-semibold text-green-800">Katkıları işlevlerine göre incele</summary>
        <dl className="space-y-2">{[...groups].filter(([group])=>group!=='Koruyucu').map(([group,names])=>
          <div key={group}><dt className="font-semibold">{group}</dt><dd className="leading-6 text-zinc-700">{names.join(', ')}</dd></div>)}</dl>
      </details>}
      <details className="text-sm">
        <summary className="cursor-pointer py-3 font-semibold text-green-800">İçindekiler</summary>
        <p className="leading-6">{product.ingredients.join(' · ')}</p>
      </details>
      {source?.url && <a className="inline-block text-sm font-semibold text-green-800 underline underline-offset-4" href={source.url} target="_blank" rel="noreferrer">{source.label}</a>}
    </>}
  </article>;
}

export function LabelPanel({products}) {
  const compare = products.length>1;
  return <section className="rounded-2xl border border-green-200 bg-green-50/60 p-4 sm:p-6 [overflow-wrap:anywhere]" aria-labelledby="label-title">
    <p className="text-xs font-bold tracking-widest text-green-800">ETİKET ANALİZİ</p>
    <h2 id="label-title" className="mt-1 text-xl font-bold text-zinc-950">{compare ? 'Hangi üründe daha az katkı var?' : 'Katkılar ve koruyucular'}</h2>
    {compare && <p className="mt-2 font-semibold text-green-900">{labelVerdict(products)}</p>}
    <div className={'mt-4 grid gap-3 '+(compare ? 'sm:grid-cols-2' : '')}>
      {products.map(product=><LabelCard key={product.id} product={product} compare={compare}/>)}
    </div>
    <p className="mt-3 text-sm leading-6 text-zinc-700">Tanınan katkılar ad veya E koduna göre bir kez sayılır. Eşleşme olmaması katkısızlığı kanıtlamaz. Sayı, miktarı veya ürünün ne kadar sağlıklı olduğunu göstermez. Güncel ambalajı kontrol et. <a className="font-semibold text-green-800 underline" href="https://www.efsa.europa.eu/en/topics/topic/food-additives" target="_blank" rel="noreferrer">EFSA · Gıda katkıları</a> · <a className="font-semibold text-green-800 underline" href="https://www.food.gov.uk/business-guidance/approved-additives-and-e-numbers" target="_blank" rel="noreferrer">E kodları</a></p>
  </section>;
}

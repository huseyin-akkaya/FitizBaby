import {Link} from 'react-router-dom';
import {quickComparison} from '../utils/quickComparison';

function Item({row, winner, tied}) {
  const {product:p, label} = row;
  return <Link to={'/products/' + p.id} className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-green-800">
    {(p.thumbnail || p.image) && <img className={winner ? 'h-20 w-16 shrink-0 rounded-xl bg-white object-contain p-1' : 'h-14 w-12 shrink-0 rounded-lg object-contain'} src={p.thumbnail || p.image} alt=""/>}
    <div className="min-w-0">
      <p className={winner ? 'text-lg font-bold leading-tight text-green-950 sm:text-2xl' : 'font-semibold leading-snug text-zinc-900'}>{p.brand} · {p.name}</p>
      <p className="mt-1 text-sm text-zinc-700">{tied && <strong className="text-green-800">Eş lider · </strong>}
        {label?.rankable ? <><b>{label.items.length}</b> katkı · <b>{label.preservatives.length}</b> koruyucu</> : 'Etiket doğrulanmadı'}
        {p.serving && ' · ' + p.serving}
      </p>
    </div>
  </Link>;
}

export default function QuickComparison({products}) {
  const {winner,rows,title,reason,leaders} = quickComparison(products);
  return <section aria-label="Etiket sonucu" aria-live="polite" className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
    <div className={winner ? 'bg-green-50 p-4 sm:p-5' : 'bg-zinc-100 p-4'}>
      <h2 className="mb-2 flex items-center gap-2 font-bold text-green-900">
        {winner && <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2a6 6 0 0 0 5 6m11-6h4a6 6 0 0 1-5 6m-5 4v5m-5 1h10"/></svg>}
        {title}
      </h2>
      {winner && <Item row={winner} winner/>}
      <p className="mt-2 text-sm font-semibold text-green-900">{reason}</p>
    </div>
    <div className="divide-y divide-zinc-100 px-4">
      {rows.map(row => <div className="py-3" key={row.product.id}><Item row={row} tied={leaders?.includes(row) && leaders.length !== rows.length}/></div>)}
    </div>
    <p className="border-t border-zinc-100 px-4 py-2 text-xs text-zinc-600">Etikette eşleşen katkı ve koruyucu türlerine göre.</p>
  </section>;
}

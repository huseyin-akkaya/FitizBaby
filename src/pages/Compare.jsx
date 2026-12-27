import QuickComparison from '../components/QuickComparison';
import { LabelPanel } from '../components/LabelReview';
import './Compare.css';
import ProductEvidenceCompare from '../components/ProductEvidenceCompare';
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../hooks/useProducts";
import { getProductCategories, getProductCategoryNames, productBelongsToCategory } from "../data/productCategories";
import { saveComparedIds, getComparisonResult, readComparedIds } from "../utils/comparison";

const nutrientRows = [
  ["Kalori", "calories", "kcal", "low"], ["Protein", "protein", "g", "high"],
  ["Karbonhidrat", "carbs", "g", null], ["Şeker", "sugar", "g", "low"],
  ["Yağ", "fat", "g", "low"], ["Doymuş yağ", "saturatedFat", "g", "low"],
  ["Trans yağ", "transFat", "g", "low"], ["Lif", "fiber", "g", "high"], ["Tuz", "salt", "g", "low"],
];
import {reviewLabel} from '../utils/labelReview';
const normalize = text=>text.trim().toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'');

function ComparisonTable({ products, heading, nutrition = false, children }) {
  return <div className="comparison-table">
    <table aria-labelledby={heading} className={nutrition ? "nutrients" : "ingredients"} data-count={products.length}>
      <thead>
        <tr>
          <th scope="col">{nutrition ? "Besin öğesi" : "Bilgi"}</th>
          {products.map(product => <th scope="col" key={product.id}>
            <ProductLabel product={product} serving={nutrition} />
          </th>)}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>;
}

function ProductLabel({ product, serving }) {
  return <span className="compare-product">
    {product.brand && <span className="compare-brand">{product.brand}</span>}
    {product.name}
    {serving && <span className="compare-serving">{product.serving || "Referans ölçü yok"}</span>}
  </span>;
}

function ComparisonRow({ label, products, hint, value, highlight, showServing }) {
  return <tr>
    <th scope="row">{label}{hint && <span className="compare-hint">{hint}</span>}</th>
    {products.map(product => <td key={product.id} className={highlight?.(product) ? "best-value" : undefined}>
      <span className="mobile-product" aria-hidden="true"><ProductLabel product={product} serving={showServing} /></span>
      <div className="compare-value">{value(product)}</div>
    </td>)}
  </tr>;
}

function Breakdown({title, children}) {
  return <details className="group rounded-2xl border border-zinc-200 bg-white">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 font-semibold text-zinc-800">
      {title}
      <svg aria-hidden="true" className="shrink-0 group-open:rotate-180" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 8 5 5 5-5"/></svg>
    </summary>
    {children}
  </details>;
}

function Compare() {
  const products = useProducts();
  const [selectedIds, setSelectedIds] = useState(readComparedIds);
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Tümü");
  const selected = useMemo(() => selectedIds.map((id) => products.find((product) => String(product.id) === String(id))).filter(Boolean), [products, selectedIds]);
  const categories = useMemo(() => ["Tümü", ...getProductCategories(products)], [products]);
  const filteredProducts = useMemo(() => {
    const normalized = normalize(query);
    return products.filter((product) => !selectedIds.some((id) => String(id) === String(product.id))
      && productBelongsToCategory(product, category)
      && normalize(`${product.name} ${product.brand} ${product.family || ""} ${getProductCategoryNames(product).join(" ")}`).includes(normalized))
      .sort((a,b)=>Number(b.family===selected[0]?.family)-Number(a.family===selected[0]?.family));
  }, [products, query, category, selectedIds, selected]);
  const result = useMemo(() => getComparisonResult(selected), [selected]);
  const sameServing = selected.length > 1 && selected.every((product) => product.serving === selected[0].serving);
  const mixedCategories = new Set(selected.map((product) => product.family || product.category)).size > 1;

  useEffect(() => {
    saveComparedIds(selectedIds);
  }, [selectedIds]);

  const hasResult = selected.length >= 2;
  useEffect(() => {
    if (hasResult && !editing) window.scrollTo({top:0, behavior:'instant'});
  }, [selectedIds, editing, hasResult]);

  const addProduct = (id) => {
    setEditing(false);
    setQuery("");
    setCategory("Tümü");
    setSelectedIds((current) => current.length >= 4 || current.some((item) => String(item) === String(id)) ? current : [...current, id]);
  };
  const removeProduct = (id) => setSelectedIds((current) => current.filter((item) => String(item) !== String(id)));
  const cleanList = (items) => items?.length ? items.join(", ") : "Kaynakta belirtilmemiş";
  const signal = (product, label) => {
    const info=reviewLabel(product);
    if (info?.signals.includes(label)) return "Etikette belirtilmiş";
    return info?.rankable ? "Eşleşme yok" : "Bilgi eksik";
  };

  return <main className="comparison-page min-h-screen bg-zinc-50/70">
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-zinc-950">Karşılaştır</h1>
        {hasResult && <button type="button" className="py-2 text-sm font-semibold text-green-800" aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? 'Kapat' : 'Seçimi düzenle'}</button>}
      </header>
      {hasResult && !editing && <QuickComparison products={selected} />}
      {(!hasResult || editing) && <section className="rounded-2xl border border-zinc-200 bg-white p-4" aria-labelledby="choose-title">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="choose-title" className="font-semibold">2–4 ürün seç · {selected.length}/4</h2><Link to="/products" className="text-sm font-semibold text-green-700">Kataloğa git →</Link></div>
        <div className="mt-4 flex flex-wrap gap-2">{selected.map((product) => <span key={product.id} className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full border border-green-200 bg-green-50 py-1.5 pl-2 pr-1.5 text-sm text-green-900"><img loading="lazy" src={product.thumbnail ?? product.image} alt="" className="h-7 w-7 rounded-full bg-white object-contain" />{product.brand} · {product.name}<button type="button" onClick={() => removeProduct(product.id)} aria-label={`${product.name} karşılaştırmadan çıkar`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-green-800 hover:bg-green-100">×</button></span>)}{selected.length === 0 && <p className="rounded-xl bg-zinc-50 px-4 py-3 text-sm text-zinc-500">Karşılaştırmaya başlamak için aşağıdan ürün ekle.</p>}</div>
        {selected.length < 4 && <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_220px]"><label><span className="sr-only">Ürün ara</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ürün veya marka ara..." className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100" /></label><label><span className="sr-only">Kategori seç</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 outline-none focus:border-green-500">{categories.map((item) => <option key={item}>{item}</option>)}</select></label></div>}
        {selected.length < 4 && <div className="mt-3 grid max-h-64 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">{filteredProducts.length ? filteredProducts.map((product) => <button key={product.id} type="button" onClick={() => addProduct(product.id)} className="flex min-w-0 items-center gap-3 rounded-xl border border-zinc-200 p-3 text-left transition hover:border-green-300 hover:bg-green-50/50"><img loading="lazy" src={product.thumbnail ?? product.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-zinc-50 object-contain p-1" /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-zinc-900">{product.name}</span><span className="block text-xs text-zinc-500">{product.brand} · {product.category}</span></span><span className="text-lg font-medium text-green-700">+</span></button>) : <p className="py-4 text-sm text-zinc-500">Bu filtreyle eklenebilecek ürün yok.</p>}</div>}
        {selected.length === 4 && <p className="mt-4 text-sm text-zinc-500">Dört ürün seçildi. Başka bir ürün eklemek için önce birini kaldır.</p>}
      </section>}

      {hasResult && !editing && <div key={JSON.stringify(selectedIds)} className="mt-4 space-y-2">
        <Breakdown title="Katkılar ve koruyucular">
          <LabelPanel products={selected} />
        </Breakdown>
        <Breakdown title="Besin değerleri">
        <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm" aria-labelledby="nutrition-heading">
          <div className="border-b border-zinc-100 p-5 sm:p-6">
            <h2 id="nutrition-heading" className="text-xl font-bold text-zinc-950">Besin değerleri</h2>
            <p className="mt-1 text-sm text-zinc-600">Tabloda ortak değerler gösterilir. Yalnızca bazı etiketlerde bulunan ek değerler tablonun altındadır.</p>
            {sameServing && <p className="mt-1 text-sm text-zinc-600">Tüm değerler <strong>{selected[0].serving}</strong> için verilmiştir.</p>}
          </div>
          {!sameServing && <p className="mx-5 mt-4 rounded-xl bg-amber-50 p-3 text-sm leading-5 text-amber-900 sm:mx-6">Referans ölçüleri farklı ({selected.map((product) => `${product.name}: ${product.serving || "belirtilmemiş"}`).join(" · ")}). Besin değerleri gösteriliyor; doğrudan sıralama ve bu değerlere dayalı puanlama yapılmıyor.</p>}
          <ComparisonTable heading="nutrition-heading" products={selected} nutrition>
            {nutrientRows.map(([label, key, unit, direction]) => {
              const values = selected.map(product => product[key]);
              if (!values.every(Number.isFinite)) return null;
              const comparable = !mixedCategories && sameServing && direction && values.every(Number.isFinite);
              const best = comparable ? (direction === "high" ? Math.max(...values) : Math.min(...values)) : null;
              return <ComparisonRow key={key} products={selected} label={label}
                hint={!direction ? "Hedefe göre değişir" : undefined}
                showServing={!sameServing}
                highlight={product => best != null && product[key] === best}
                value={product => `${product[key].toLocaleString("tr-TR", {maximumFractionDigits: 10})} ${unit}`}
              />;
            })}
          </ComparisonTable>
          {selected.map(product=>{
            const extra=nutrientRows.filter(([,key])=> Number.isFinite(product[key]) && selected.some(p=>!Number.isFinite(p[key])));
            return extra.length ? <p key={product.id} className="mx-5 my-3 rounded-xl bg-zinc-50 p-3 text-sm [overflow-wrap:anywhere]">
              <strong>{product.brand} · {product.name} ({product.serving})</strong>
              {extra.map(([label,key,unit])=><span key={key} className="block">{label} · {product[key].toLocaleString("tr-TR",{maximumFractionDigits:10})} {unit}</span>)}
            </p> : null;
          })}
          <p className="border-t border-zinc-100 px-5 py-3 text-sm leading-6 text-zinc-600">Yeşil vurgular yalnızca aynı referans ölçüde karşılaştırılabilen kriterlerde öne çıkan değeri gösterir. Karbonhidrat nötr bırakılır.</p>
        </section>
        {result.applicable.length > 0 && !selected.some(p => p.userProvided) && <div className="p-4">
          <h3 className="font-bold">Besin puanı</h3>
          <p className="my-2 text-sm text-zinc-600">En yüksek protein ve en düşük şeker, kalori ve yağ birer puan getirir. Eşitlikte puan paylaşılır. Bu puan etiket sonucunu değiştirmez.</p>
          {selected.map(p => <p key={p.id} className="py-1 text-sm">{p.brand} · {p.name} — <strong>{result.scores[p.id].toLocaleString('tr-TR',{maximumFractionDigits:2})} puan</strong></p>)}
        </div>}
        </Breakdown>
        <Breakdown title="İçindekiler ve alerjenler">
        <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm" aria-labelledby="ingredients-heading"><div className="border-b border-zinc-100 p-5 sm:p-6"><h2 id="ingredients-heading" className="text-xl font-bold text-zinc-950">İçerik karşılaştırması</h2><p className="mt-1 text-sm text-zinc-500">Kaynakta bulunan ürün etiketi bilgileri; eksik bilgiler için çıkarım yapılmaz.</p></div>
          <ComparisonTable heading="ingredients-heading" products={selected}>
            <ComparisonRow label="İçerik listesi" products={selected} value={product =>
              product.ingredients?.length ? <>
                <ol className="list-inside list-decimal space-y-1">
                  {product.ingredients.map((item, index) => <li key={index}>{item}</li>)}
                </ol>
                {product.ingredientSource?.url && <a className="mt-2 inline-block font-semibold text-green-700 underline"
                  href={product.ingredientSource.url} target="_blank" rel="noreferrer">{product.ingredientSource.label}</a>}
              </> : "Bilgi mevcut değil"
            } />
            <ComparisonRow label="Alerjenler" products={selected} value={product =>
              product.allergenInfo ? <>
                <p><strong>İçerir</strong> · {cleanList(product.allergenInfo.contains)}</p>
                <p><strong>Eser miktar</strong> · {product.allergenInfo.mayContain === null ? "Kaynakta belirtilmemiş" : cleanList(product.allergenInfo.mayContain)}</p>
              </> : "Bilgi mevcut değil"
            } />
            {["Tatlandırıcı", "Palm yağı", "Şeker veya şurup", "Nitrit veya nitrat", "Sülfit"].map(label =>
              <ComparisonRow key={label} label={label} products={selected} value={product => signal(product, label)} />
            )}
          </ComparisonTable>
          <p className="border-t border-zinc-100 px-5 py-3 text-sm leading-6 text-zinc-600">Tatlandırıcı ve palm yağı satırları yalnızca kaynaklı içerik listesinde terim bulunmasına bakar; listelenmemesi kesin yokluk beyanı değildir. Alerjen veya katkı bilgisi, kişisel hassasiyetler bilinmeden puanlanmaz.</p>
        </section>

        </Breakdown>
        <Breakdown title="Dikkat noktaları ve kaynaklar">
          <ProductEvidenceCompare products={selected}/>
        </Breakdown>
      </div>}
    </div>
  </main>;
}

export default Compare;

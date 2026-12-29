import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { products } from '../data/products.js';
import { inspectScan, referenceLabel, reviewTokens, extractIngredients } from '../utils/scanLabel.js';
import { readPhoto } from '../utils/readPhoto.js';

const families = [...new Set(products.map(p => p.family).filter(Boolean))].sort((a,b) => a.localeCompare(b,'tr'));
const primary = 'rounded-xl bg-green-800 px-4 py-3 text-center font-semibold text-white hover:bg-green-900 disabled:opacity-50';
const secondary = 'rounded-xl border border-green-800 px-4 py-3 text-center font-semibold text-green-900 hover:bg-green-50';
const field = 'mt-2 w-full min-w-0 rounded-xl border border-zinc-300 bg-white p-3 text-base font-normal text-zinc-900 focus:outline-green-700';

function Findings({result, family}) {
  const {label, options, reason, error} = result;
  if (error) return <p role="alert" className="text-amber-900">{error}</p>;
  return <>
    <h2 className="text-2xl font-bold">Etikette ne var?</h2>
    <div className="mt-4 grid grid-cols-2 gap-2">
      <div className="rounded-xl bg-green-50 p-3 text-green-950"><strong className="block text-3xl">{label.items.length}</strong> Katkı eşleşmesi</div>
      <div className="rounded-xl bg-amber-50 p-3 text-amber-950"><strong className="block text-3xl">{label.preservatives.length}</strong> Koruyucu eşleşmesi</div>
    </div>
    <ul className="my-3 divide-y divide-zinc-100">
      {label.items.map(i => <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={i.code}>
        <strong>{i.name} · {i.code}</strong>
        <span className={i.group === 'Koruyucu' ? 'font-semibold text-amber-900' : 'text-zinc-600'}>{i.group}</span>
      </li>)}
    </ul>
    {!label.items.length && <p>Tanıdığımız bir katkı adı veya kodu bulamadık. Bu, ürünün katkısız olduğunu göstermez.</p>}
    {!!label.signals.length && <p className="my-3"><strong>Ayrıca dikkat et</strong> · {label.signals.join(' · ')}</p>}
    {!!label.unknown.length && <p className="text-amber-900">Eşleşmeyen ifadeler · {label.unknown.join(', ')}</p>}
    <p className="mt-4 text-sm leading-6 text-zinc-600">Sayılar farklı katkı türlerini gösterir. Miktar, alerjen güvenliği veya genel sağlık puanı vermez. Ambalajdaki güncel etiketi esas al.</p>
    <h3 className="mt-6 text-xl font-bold">{family || 'Benzer ürünler'} · Alternatifler</h3>
    {reason && <p className="mt-2">{reason}</p>}
    {options.map(({product:p,other,fewer,fewerPreservatives}) =>
      <Link className="mt-3 block rounded-2xl border border-green-200 p-4 hover:bg-green-50" key={p.id} to={'/products/' + p.id}>
        <div className="flex items-center gap-3">
          <img className="h-16 w-14 shrink-0 object-contain" src={p.thumbnail || p.image} alt="" />
          <div className="min-w-0"><span className="text-sm text-zinc-600">{p.brand}</span><strong className="block">{p.name}</strong></div>
        </div>
        <p className="my-2 font-semibold text-green-800">{[fewer && fewer + ' daha az katkı',fewerPreservatives && fewerPreservatives + ' daha az koruyucu'].filter(Boolean).join(' · ')}</p>
        <p>Katkı {label.items.length} → {other.items.length} · Koruyucu {label.preservatives.length} → {other.preservatives.length}</p>
        {!!other.items.length && <p className="mt-1 text-sm">{other.items.map(i=>i.name + ' (' + i.code + ')').join(', ')}</p>}
        {!!other.signals.length && <p className="mt-1 text-sm text-zinc-600">{other.signals.join(' · ')}</p>}
        <span className="mt-2 block font-semibold text-green-800">Etiketi ve kaynağı gör →</span>
      </Link>)}
  </>;
}

export default function ScanLabel() {
  const canvas = useRef(null);
  const current = useRef(null);
  const results = useRef(null);
  const editor = useRef(null);
  const [raw,setRaw] = useState('');
  const [preview,setPreview] = useState(false);
  const [zoom,setZoom] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const [text,setText] = useState('');
  const [checked,setChecked] = useState(false);
  const [family,setFamily] = useState('');
  const [result,setResult] = useState(null);

  const reference = useMemo(() => raw && referenceLabel(text,products), [raw,text]);
  const tokens = raw ? reviewTokens(text) : [];
  function selectToken({index,value}) {
    const field = editor.current;
    // Some WebViews select the token without scrolling the textarea to it.
    const measure = field.cloneNode(false);
    measure.setAttribute('aria-hidden','true');
    Object.assign(measure.style,{position:'absolute',visibility:'hidden',height:'1px',width:field.offsetWidth+'px'});
    measure.value = field.value.slice(0,index+value.length);
    field.after(measure);
    const row = measure.scrollHeight;
    measure.remove();
    field.focus();
    field.setSelectionRange(index,index+value.length);
    field.scrollTop = Math.max(0,row-field.clientHeight/2-24);
    field.scrollIntoView({block:'center'});
  }
  function pasteLabel(event) {
    const input = event.currentTarget;
    if (input.selectionEnd - input.selectionStart !== input.value.length) return;
    const original = event.clipboardData.getData('text');
    const section = extractIngredients(original);
    if (!section || section.length > 4000 || section === original.trim()) return;
    event.preventDefault();
    setRaw(original); setText(section); setChecked(false); setResult(null);
    setMessage('İçindekiler bölümünü ayırdık. Metni ambalajla karşılaştır.');
  }
  useEffect(() => () => current.current?.abort(), []);
  function reset() {
    current.current?.abort();
    canvas.current.width = 0;
    setZoom(false); setPreview(false); setRaw('');
    setBusy(false); setMessage(''); setResult(null); setText(''); setChecked(false);
  }
  async function selectPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    reset();
    setFamily('');
    const job = new AbortController();
    current.current = job;
    setBusy(true);
    setMessage('Fotoğraf açılıyor…');
    const timeout = setTimeout(() => {
      job.abort(); setBusy(false); setMessage('Okuma uzun sürdü. Tekrar dene veya metni elle gir.');
    }, 90000);
    job.signal.addEventListener('abort', () => clearTimeout(timeout), {once:true});
    try {
      const data = await readPhoto(file, canvas.current, job.signal, setMessage);
      if (job.signal.aborted) return;
      setPreview(true); setRaw(data.raw); setText(data.text);
      requestAnimationFrame(() => {
        if (!job.signal.aborted && editor.current) editor.current.scrollTop = 0;
      });
      setMessage(!data.text ? 'Yazı bulunamadı. Yakından tekrar çek.' : data.uncertain ?
        'Bazı kelimeler net okunamadı. Özellikle E kodlarını kontrol et.' : 'Metni ambalajla karşılaştır. Eksik veya yanlış okunan kelimeleri düzelt.');
    } catch (err) {
      if (!job.signal.aborted) setMessage(err.message?.startsWith('En fazla') ? err.message :
        'Fotoğraf okunamadı. Daha net bir fotoğraf dene veya metni elle gir.');
    } finally {
      clearTimeout(timeout);
      if (!job.signal.aborted) setBusy(false);
    }
  }
  function analyze(e) {
    e.preventDefault();
    if (!checked || busy) return;
    setResult(inspectScan(text.trim(), family, products));
    requestAnimationFrame(() => results.current?.focus());
  }
  return <main className="mx-auto max-w-2xl px-4 pb-32 pt-6 text-zinc-900 [overflow-wrap:anywhere]">
    <Link className="text-sm font-semibold text-green-800" to="/products">← Ürünlere dön</Link>
    <h1 className="mt-4 text-3xl font-bold">Etiketi tara</h1>
    <p className="mt-2 leading-6 text-zinc-700">Ambalajdaki <strong>İçindekiler</strong> bölümünü düz ve yakından çek. Katkıları incele, benzer ürünleri karşılaştır.</p>
    <div className="my-5 rounded-2xl bg-green-50 p-4">
      <div className="grid gap-2 sm:grid-cols-2">
        {['Fotoğraf çek','Galeriden seç'].map((title,i) => <label key={title} className={(i ? secondary : primary) + ' cursor-pointer focus-within:ring-2 focus-within:ring-green-600 focus-within:ring-offset-2'}>
          <input className="sr-only" type="file" accept="image/*" capture={i ? undefined : 'environment'} onChange={selectPhoto} disabled={busy}/>{title}
        </label>)}
      </div>
      <p className="mt-3 text-sm text-green-950">Fotoğraf ve okunan metin cihazında işlenir. Sunucuya gönderilmez.</p>
      <div className="my-3 max-h-80 overflow-auto rounded-lg">
        <canvas ref={canvas} width="0" className={zoom ? 'block h-auto max-w-none' : 'block h-auto max-w-full'} aria-label="Etiket fotoğrafı"/>
      </div>
      {preview && <button type="button" className="mb-2 text-sm font-semibold underline" onClick={()=>setZoom(!zoom)}>{zoom ? 'Ekrana sığdır' : 'Yazıyı büyüt'}</button>}
      <p role="status" className="font-medium">{message}</p>
      {raw && <details className="mt-3 text-sm">
        <summary className="cursor-pointer py-2 font-semibold">İlk okunan metni göster</summary>
        <p className="max-h-52 overflow-y-auto whitespace-pre-wrap rounded-lg bg-white p-3">{raw}</p>
      </details>}
      {(busy || message || text) && <button className="mt-3 text-sm font-semibold underline" type="button" onClick={() => {reset();setFamily('');}}>{busy ? 'Okumayı iptal et' : 'Temizle ve yeniden başla'}</button>}
    </div>
    <form onSubmit={analyze} className="grid min-w-0 gap-4">
      <label className="min-w-0 font-semibold">İçindekiler
        <textarea ref={editor} onPaste={pasteLabel} className={field} rows="5" placeholder="Fotoğraftan okunan metin burada görünür. İstersen elle de yazabilirsin." required maxLength={4000} disabled={busy} value={text} onChange={e => {setText(e.target.value);setChecked(false);setResult(null);}}/>
      </label>
      {tokens.length > 0 && <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
        <strong>Bu sayıları kontrol et</strong>
        <p className="my-1">Yüzde işareti veya E kodu yanlış okunmuş olabilir. Metinde seçmek için dokun.</p>
        <div className="flex flex-wrap gap-2">
          {tokens.map(token => <button type="button" key={token.index} onClick={()=>selectToken(token)}
            className="min-h-11 min-w-11 rounded-lg border border-amber-300 bg-white px-3 font-semibold">{token.value}</button>)}
        </div>
      </div>}
      {reference && <details className="rounded-xl border border-green-200 bg-green-50 p-3">
        <summary className="cursor-pointer font-semibold text-green-900">Benzer etiket · {reference.brand} {reference.name}</summary>
        <p className="my-2 text-sm">Bu kayıt yalnızca karşılaştırma içindir. Ürün veya tarif farklı olabilir. Ambalajdaki metni esas al.</p>
        <p className="mb-3 text-sm leading-6">{reference.ingredients.join(', ')}</p>
        {reference.family && <button type="button" className={secondary} onClick={()=>{setFamily(reference.family);setResult(null);}}>
          {reference.family} grubunu seç
        </button>}
      </details>}
      <label className="min-w-0 font-semibold">Benzerlerini bulmak için ürün grubu
        <select className={field} disabled={busy} value={family} onChange={e => {setFamily(e.target.value);setResult(null);}}>
          <option value="">Sadece içeriği incele</option>
          {families.map(f => <option key={f}>{f}</option>)}
        </select>
      </label>
      <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-green-800" checked={checked} disabled={busy || !text.trim()} onChange={e=>{setChecked(e.target.checked);setResult(null);}}/>İçindekiler listesinin tamamını ve E kodlarını ambalajla karşılaştırdım.</label>
      <button type="submit" className={primary} disabled={busy || !checked}>İçeriği incele</button>
    </form>
    {result && <section ref={results} tabIndex={-1} className="mt-6 scroll-mt-20 rounded-2xl border border-zinc-200 bg-white p-4 outline-none sm:p-6"><Findings result={result} family={family}/></section>}
  </main>;
}

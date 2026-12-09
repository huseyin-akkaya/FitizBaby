import {useId,useMemo,useState} from 'react';
import {getProductHealth,healthNumber,nutrientLabels,portionNutrition} from '../utils/productHealth.js';
import {decisionFocuses,getProductDecision} from '../utils/productDecision.js';
import './ProductHealth.css';

function LabelSources({product}){
  const sources=[['Besin etiketi',product.nutritionSource],['İçerik etiketi',product.ingredientSource],...(product.processingInfo?.source?[['İşlem bilgisi',product.processingInfo.source]]:[])];
  return <div className="evidence-label-sources">{sources.map(([label,source])=><p key={label}>
    <strong>{label}:</strong> {source?.url?<a href={source.url} target="_blank" rel="noreferrer">{source.label||'Etiket kaynağını aç'}</a>:'Kaynak bağlantısı yok'}
    {source?.checkedAt&&<span> · Kayıtlı kontrol tarihi: {source.checkedAt}</span>}
  </p>)}</div>;
}

function Proof({item,product}){
  return <details className="evidence-citation">
    <summary>Gerekçe ve resmî kaynaklar</summary>
    <div className="evidence-proof">
      <p><strong>Etikette gördüğümüz:</strong> {item.observation}</p>
      <LabelSources product={product}/>
      {item.sources.map(source=><div className="evidence-source" key={source.url}>
        <a href={source.url} target="_blank" rel="noreferrer">{source.authority}</a>
        <p>{source.title}</p><p>İlgili bölüm: {source.section}</p>
        <small>{source.kind} · Kaynak inceleme tarihi: {item.checkedAt}</small>
      </div>)}
      <p className="evidence-note">Bu kaynaklar genel kanıtı açıklar; marka veya ürünün kurumlarca onaylandığı anlamına gelmez.</p>
    </div>
  </details>;
}

function Finding({item,product,hint,kind='context'}){
  return <details className="evidence-finding evidence-compact-finding" data-finding={item.id} data-kind={item.kind||kind}>
    <summary>
      <span><span className="evidence-finding-title">{item.title}</span>{(item.pill||item.fact)&&<small className="decision-point-meta"><span>{item.pill}</span>{item.fact&&<span>{item.fact}</span>}</small>}{hint&&<small className="evidence-allergen-hint">{hint}</small>}</span>
      <span className="evidence-row-chevron" aria-hidden="true">⌄</span>
    </summary>
    <div className="evidence-finding-body">
      <p>{item.text}</p><p className="evidence-note">{item.limitation}</p>
      <Proof item={item} product={product}/>
    </div>
  </details>;
}

const shortList=items=>items.slice(0,3).join(', ')+(items.length>3?' +'+(items.length-3):'');

export default function ProductHealth({product}){
  const id=useId(),[amount,setAmount]=useState('100'),[focus,setFocus]=useState('general');
  const result=useMemo(()=>getProductHealth(product),[product]);
  const portion=portionNutrition(product,amount),unit=product.serving==='100 ml'?'ml':'g';
  const decision=getProductDecision(product,focus,result);
  const allergenHint=result.contains.length||result.traces.length?'İçerir: '+(shortList(result.contains)||'Beyan belirtilmemiş')+' · Eser miktar: '+(shortList(result.traces)||'Bilgi yok'):'';

  return <section className="product-evidence evidence-compact decision-summary" id="content-analysis" aria-labelledby={id}>
    <header className="evidence-header">
      <p className="evidence-kicker">FİTİZBABY İÇERİK PUSULASI</p>
      <h2 id={id}>Kısaca dikkat noktaları</h2>
      <p>Önceliğini seç. Öne çıkanları gör; nedenini istersen aç.</p>
      {(product.userProvided||result.missing.length>0||!allergenHint)&&<div className="evidence-chips">
        {product.userProvided&&<span>Kullanıcı beyanı</span>}
        {result.missing.length>0&&<span>{result.missing.length} besin alanı bilinmiyor</span>}
        {!allergenHint&&<span>Alerjen bilgisi eksik</span>}
      </div>}
    </header>

    <div className="decision-focus" role="group" aria-label="İçerik inceleme önceliği">{decisionFocuses.map(item=><button type="button" key={item.id} aria-pressed={focus===item.id} onClick={()=>setFocus(item.id)}>{item.label}</button>)}</div>
    {decision.focusNote&&<p className="decision-focus-note" role="status">{decision.focusNote}</p>}
    <div className="evidence-risk-list decision-primary" aria-label="Öne çıkan başlıklar">
      {decision.primary.length?decision.primary.map(item=><Finding key={focus+'-'+item.id} item={item} product={product}/>):
        <p className="evidence-empty">Bu verilerle belirli bir dikkat noktası çıkarılmadı. Bu, risksizlik garantisi değildir.</p>}
    </div>
    {decision.otherCautions.length>0&&<details className="decision-other" key={focus}>
      <summary>Diğer {decision.otherCautions.length} dikkat noktasını gör</summary>
      <div className="evidence-risk-list">{decision.otherCautions.map(item=><Finding key={item.id} item={item} product={product}/>)}</div>
    </details>}
    <p className="evidence-brief-note">Etikete dayalı genel bilgi; kişisel sağlık değerlendirmesi değildir.</p>

    <div className="evidence-more-grid">
      <details className="evidence-more">
        <summary>Katkıları gör</summary>
        <div className="evidence-more-body">
          {result.benefits.length?result.benefits.map(item=><Finding key={item.id} item={item} product={product} kind="benefit"/>):
            <p>Kaynaklı bir katkı açıklaması oluşturmak için yeterli veri yok.</p>}
        </div>
      </details>
      <details className="evidence-more">
        <summary>İçerik notları</summary>
        <div className="evidence-more-body">
          {result.context.length?result.context.map(item=><Finding key={item.id} item={item} product={product}/>):
            <p>Bu etiket için ek bir içerik notu bulunmuyor.</p>}
        </div>
      </details>
      <details className="evidence-more">
        <summary>Porsiyon hesabı</summary>
        <section className="evidence-portion" aria-label="Benim porsiyonum">
          <div><h3>Benim porsiyonum</h3><p>Miktarı değiştir, etiketteki değerlerin porsiyonuna yansımasını gör.</p></div>
          <label>Miktar ({unit})<input type="number" inputMode="decimal" min="0.1" max="100000" step="any" value={amount} onChange={event=>setAmount(event.target.value)} disabled={!result.validUnit}/></label>
          {!portion?<p role="alert">Geçerli bir etiket referansı ve 0’dan büyük, en fazla 100000 {unit} miktar gerekli.</p>:
            <dl aria-live="polite">{Object.entries(nutrientLabels).map(([key,label])=><div key={key}>
              <dt>{label}</dt><dd>{portion[key]===null?'Bilinmiyor':healthNumber(portion[key])+' '+(key==='calories'?'kcal':'g')}</dd>
            </div>)}</dl>}
          <p className="evidence-note">100 g/ml sınıflaması porsiyon değişince değişmez. Porsiyon hesabı kişisel güvenli miktar veya alerji güvenliği hesaplamaz.</p>
        </section>
      </details>
      <details className="evidence-more evidence-method">
        <summary>Kaynaklar ve yöntem</summary>
        <div className="evidence-more-body">
          <h3>Alerjen beyanı</h3>
          <p><strong>İçerir:</strong> {result.contains.join(', ')||'Beyan belirtilmemiş'}</p>
          <p><strong>Eser miktar:</strong> {result.traces.join(', ')||(product.allergenInfo?.mayContain===null||!product.allergenInfo?'Bilgi yok':'Kaynakta ayrı bir uyarı listelenmemiş')}</p>
          <p>Boş beyan, alerjen içermediği anlamına gelmez. Güncel ambalajı kontrol et.</p>
          <h3>Etiketin izi</h3><LabelSources product={product}/>
          <p>Bir bağlantının bulunması, etiketin bağımsız doğrulandığını göstermez.{product.userProvided?' Kullanıcı bilgilerinin doğruluğu bağımsız doğrulanmadı.':''}</p>
          <h3>Yöntem ve bilmediğimiz noktalar</h3>
          <p>Odak seçimi yalnızca başlıkların gösterim sırasını değiştirir; kayıtlı beslenme hedeflerin okunmaz ve kişisel uygunluk kararı verilmez. Alerji ve PKU başlıkları önce gösterilir. İlk görünüm en fazla üç başlıktır; diğer dikkat noktaları silinmez. Bu sıra tıbbi risk derecelendirmesi veya sağlık puanı değildir.</p>
          <p>Eksik değerler sıfıra çevrilmez. Toplam şekerden ilave şeker miktarı çıkarılmaz. Sıvılara katı gıda eşikleri uygulanmaz. İçerik adı veya E kodu tek başına zarar sayılmaz.</p>
          {result.missing.length>0&&<p>Bilinmeyen besinler: {result.missing.map(key=>nutrientLabels[key]).join(', ')}.</p>}
          <p>Bu özet bütün olası yarar ve riskleri kapsamaz; tanı veya kişisel tıbbi öneri sunmaz. Etki, miktar ve kişisel duruma bağlıdır.</p>
          <p className="evidence-note">Kaynak inceleme tarihi: {result.checkedAt} · Değerlendirme sürümü: {result.version}</p>
        </div>
      </details>
    </div>
  </section>;
}

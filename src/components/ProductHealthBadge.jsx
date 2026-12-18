import {Link} from 'react-router-dom';
import {getProductHealth} from '../utils/productHealth.js';
import {getProductDecision} from '../utils/productDecision.js';
import {getPortionInfo,getPortionCaption} from '../utils/productPortion.js';
import './ProductHealth.css';

export default function ProductHealthBadge({product,prominent=false,amount=getPortionInfo(product).defaultAmount}){
 const result=getProductHealth(product),decision=getProductDecision(product,'general',result,amount);
 const highlights=decision.primary.slice(0,2);
 const remaining=result.cautions.length-highlights.filter(item=>item.kind==='caution').length;
 return <div className={'evidence-card-summary decision-preview'+(prominent?' decision-preview-prominent':'')}>
  <p className="evidence-kicker">FİTİZBABY İÇERİK PUSULASI</p>
  {prominent&&<h2>Bu üründe öne çıkanlar</h2>}
  <p className="decision-preview-basis">{getPortionCaption(product,amount)} · Etiket hesabı</p>
  {highlights.length?<ul>{highlights.map(item=><li key={item.id} data-kind={item.kind}><strong>{item.displayTitle}</strong>{prominent&&<small>{item.portionKey?'Yaklaşık miktar':item.fact||item.pill}</small>}</li>)}</ul>:<p>Belirli bir başlık çıkarılamadı; bu, risksizlik garantisi değildir.</p>}
  <Link to={'/products/'+product.id+'#content-analysis'} aria-label={product.name+' içerik analizini incele'}>{prominent?'Önceliğine göre incele':'İçerik pusulasını aç'}{remaining>0&&<span className="decision-preview-count">+{remaining} dikkat noktası</span>}</Link>
 </div>;
}

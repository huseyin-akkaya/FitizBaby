import {Link} from 'react-router-dom';
import {getProductHealth} from '../utils/productHealth.js';
import './ProductHealth.css';
export default function ProductHealthBadge({product}){
  const result=getProductHealth(product);
  const highlights=[...result.cautions.filter(item=>item.id==='allergy'),...result.cautions.filter(item=>item.id!=='allergy'),...result.benefits].slice(0,2);
  return <div className="evidence-card-summary"><p className="evidence-kicker">İÇERİĞİ TANI</p>{highlights.length?<ul>{highlights.map(item=><li key={item.id}>{item.title}</li>)}{result.cautions.length>2&&<li>+{result.cautions.length-2} dikkat noktası</li>}</ul>:<p>Etiket bilgisi ve değerlendirme sınırlarını incele.</p>}<Link to={'/products/'+product.id+'#content-analysis'} aria-label={product.name+' içerik analizini incele'}>İçerik özetini aç</Link></div>;
}

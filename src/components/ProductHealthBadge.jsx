import {Link} from 'react-router-dom';
import {getProductHealth} from '../utils/productHealth.js';
import './ProductHealth.css';
export default function ProductHealthBadge({product}){
  const result=getProductHealth(product);
  const highlights=[...result.cautions.filter(item=>item.id==='allergy'),...result.benefits,...result.cautions.filter(item=>item.id!=='allergy')].slice(0,2);
  return <div className="evidence-card-summary"><p className="evidence-kicker">İÇERİĞİ TANI</p>{highlights.length?<ul>{highlights.map(item=><li key={item.id}>{item.title}</li>)}</ul>:<p>Etiket bilgisi ve değerlendirme sınırlarını incele.</p>}<Link to={'/products/'+product.id+'#content-analysis'} aria-label={product.name+' içerik analizini incele'}>Gerekçeleri ve kaynakları gör</Link></div>;
}

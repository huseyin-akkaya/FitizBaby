import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {homeCategoryShortcuts} from '../data/productCategories';
import {useAuth} from '../hooks/useAuth';

export default function HeroSection({visitor=false}){
 const [searchTerm,setSearchTerm]=useState(''),navigate=useNavigate();const {user}=useAuth();
 function search(event){event.preventDefault();const query=searchTerm.trim();navigate(query?'/products?search='+encodeURIComponent(query):'/products');}
 return <section className="reference-hero" aria-label="Ürünleri keşfet">
  {!visitor&&<h1 className="sr-only">Merhaba{user?.name?', '+user.name.trim().split(/\s+/)[0]:''}. Bugün ne keşfedelim?</h1>}
  <div className="reference-banner"><img src="/images/hero-cartoon.png" width="1916" height="609" fetchPriority="high" alt="Bir masada tatlı yiyen kişi ‘Ben çaya şeker atmıyorum!’ derken yanındaki arkadaşı çay ikram ediyor."/></div>
  <div className="reference-discover"><div className="reference-search-wrap"><form className="member-search" onSubmit={search} role="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input aria-label="Ürün, marka veya kategori ara" placeholder="Ürün, marka veya kategori ara…" value={searchTerm} onChange={event=>setSearchTerm(event.target.value)}/><button type="submit" aria-label="Ara"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button></form><p className="member-search-note">Örnek: Yulaf, Süt, Lor Peyniri, Hindi Göğsü…</p></div>
   <div className="member-categories">{homeCategoryShortcuts.map(({name,icon})=><Link key={name} to={'/products?category='+encodeURIComponent(name)}><span aria-hidden="true">{icon}</span>{name}</Link>)}<Link to="/categories"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{[5,12,19].flatMap(x=>[5,12,19].map(y=><circle key={x+'-'+y} cx={x} cy={y} r="1.5"/>))}</svg>Tüm kategoriler</Link></div>
   <div className="reference-story-cue"><span>Bir etiket, ne kadar çok şey anlatabilir?</span><a href="#nasil-calisir">Etiketi birlikte okuyalım</a></div>
  </div>
 </section>;
}

import BrandMark from './BrandMark';
import './VisitorNav.css';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import AuthActions from './AuthActions';
export default function VisitorNav(){
 const [open,setOpen]=useState(false);
 return <nav className="visitor-nav" aria-label="Ana menü"><div className="visitor-nav-inner"><Link to="/" className="visitor-brand" aria-label="FitizBaby ana sayfa"><BrandMark className="visitor-brand-symbol"/>Fitiz<span>Baby</span></Link><div className="visitor-nav-links"><Link to="/products">Ürünler</Link><Link to="/categories">Kategoriler</Link><Link to="/compare">Karşılaştır</Link><Link to="/nutrition-plan">Beslenme Planım</Link><Link to="/assistant">AI Asistan <small>Geliştirme aşamasında</small></Link></div><div className="visitor-desktop-auth"><AuthActions/></div><button type="button" className="visitor-menu-toggle" aria-label={open?'Menüyü kapat':'Menüyü aç'} aria-expanded={open} aria-controls="visitor-mobile-menu" onClick={()=>setOpen(value=>!value)}>{open?'✕':'☰'}</button></div>{open&&<div id="visitor-mobile-menu" className="visitor-mobile-menu"><Link to="/products" onClick={()=>setOpen(false)}>Ürünler</Link><Link to="/categories" onClick={()=>setOpen(false)}>Kategoriler</Link><Link to="/compare" onClick={()=>setOpen(false)}>Karşılaştır</Link><Link to="/nutrition-plan" onClick={()=>setOpen(false)}>Beslenme Planım</Link><Link to="/assistant" onClick={()=>setOpen(false)}>AI Asistan</Link><a href="/#nasil-calisir" onClick={()=>setOpen(false)}>Nasıl çalışır?</a><a href="/#kesfet" onClick={()=>setOpen(false)}>Biraz keşfet</a><a href="/#neden-hesap" onClick={()=>setOpen(false)}>Neden hesap açayım?</a><AuthActions onNavigate={()=>setOpen(false)}/></div>}</nav>;
}

import {useEffect,useId,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import BrandMark from './BrandMark';
import DemoPackage from './DemoPackage';
import FoodCharacter from './FoodCharacter';
import {useTodayFeedback} from '../hooks/useTodayFeedback';
import './ScrollStory.css';

const inlineQuery = '(max-width: 900px), (max-height: 540px) and (pointer: coarse)';
const chapters=[
 {title:'Önce, etiketin içine bak.',text:'Bir ambalajdan fazlası var. Besin değerlerini, içindekileri ve dikkat noktalarını kısa başlıklarla gör. Merak ettiğin açıklamayı ve dayandığı kaynağı sen aç.',label:'Ürünleri keşfet',to:'/products',tag:'İÇİNDE NE VAR?',short:'Etiketi incele'},
 {title:'Sonra, farkı kendin gör.',text:'Aynı raftaki seçenekleri yan yana getir. Protein, şeker, kalori ve içerik bilgilerine kendi önceliğinle bak. Tek bir sayı bütün hikâyeyi anlatmaz.',label:'Karşılaştırmayı aç',to:'/compare',tag:'YAN YANA, DAHA ANLAŞILIR',short:'Karşılaştır'},
 {title:'Ve kendi ritmini bul.',text:'Seçimlerini günlük öğünlerine taşı. Planını oluştur, kaydettiğin günlere dön. Filiz de istersen küçük hatırlatmalar ve eğlenceli tepkilerle yanında olsun.',label:'Günlük alanıma git',to:'/today',tag:'SENİN GÜNÜN, SENİN RİTMİN',short:'Kendi ritmini bul'},
];

export default function ScrollStory({motionEnabled=true}){
 const root=useRef(null),steps=useRef([]),id=useId();
 const {preferences}=useTodayFeedback();
 const [active,setActive]=useState(0),[paused,setPaused]=useState(false);
 const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [inline,setInline]=useState(()=>window.matchMedia(inlineQuery).matches);
 useEffect(()=>{
  const media=window.matchMedia(inlineQuery);
  const update=event=>setInline(event.matches);
  media.addEventListener('change',update);
  return()=>media.removeEventListener('change',update);
 },[]);
 const moving=!inline&&motionEnabled&&!paused&&!reduced&&(!preferences.enabled||preferences.motion);
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const update=event=>setReduced(event.matches);
  media.addEventListener('change',update);return()=>media.removeEventListener('change',update);
 },[]);
 useEffect(()=>{
  if(!moving)return;
  let frame=0;
  const update=()=>{
   frame=0;const line=window.innerHeight*.58;
   let current=0;
   steps.current.forEach((step,index)=>{if(step&&step.getBoundingClientRect().top<=line)current=index;});
   setActive(current);
   const rect=root.current.getBoundingClientRect();
   const progress=Math.max(0,Math.min(1,(window.innerHeight*.35-rect.top)/Math.max(1,rect.height-window.innerHeight*.65)));
   root.current.style.setProperty('--story-progress',progress.toFixed(4));
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
 },[moving]);
 function jumpTo(index){
  const heading=steps.current[index]?.querySelector('h3');
  if(!heading)return;
  if(inline){
   heading.focus({preventScroll:true});
   heading.scrollIntoView({block:'start',behavior:'instant'});
   return;
  }
  const offset=Math.max(110,window.innerHeight*.3);
  setActive(index);
  heading.focus({preventScroll:true});
  window.scrollTo({top:window.scrollY+heading.getBoundingClientRect().top-offset,behavior:moving?'smooth':'instant'});
 }
 const scenes=[
     <div key="label" className={'story-scene story-label'+(active===0?' is-active':'')} aria-hidden={moving&&active!==0}>
      <div className="story-product"><DemoPackage letter="X"/></div>
      <div className="story-label-sheet"><span>ETİKETİN İÇİNE BAK</span><strong>Kısa bir özet. <br/>İstersen daha fazlası.</strong><div><i/>Besin değerleri</div><div><i/>İçerik ve dikkat noktaları</div><div><i/>Kaynağıyla açıklamalar</div><p>Bilmediğimiz değerleri <br/>“bilinmiyor” diye gösteririz.</p></div>
     </div>,
     <div key="compare" className={'story-scene story-compare'+(active===1?' is-active':'')} aria-hidden={moving&&active!==1}>
      <div className="story-pair"><div><DemoPackage letter="X"/><strong>X Ürünü</strong></div><span aria-hidden="true">&</span><div><DemoPackage letter="Y"/><strong>Y Ürünü</strong></div></div><div className="story-comparison-lines"><span>Besin değerleri<i/></span><span>İçindekiler<i/></span><span>Alerjen bilgisi<i/></span></div><p>Farkları gör. Önceliğini sen belirle.</p>
     </div>,
     <div key="day" className={'story-scene story-day'+(active===2?' is-active':'')} aria-hidden={moving&&active!==2}>
      <div className="story-day-card"><span>BUGÜNÜM</span><strong>Bugün kendin<br/>için bir adım.</strong><div className="story-day-row"><span>Sabah</span><span>Öğle</span><span>Akşam</span></div><div className="story-week" aria-hidden="true">{['P','S','Ç','P','C','C','P'].map((day,index)=><span key={index}>{day}<i style={{'--day-height':(25+index*9)+'%'}}/></span>)}</div><small>Kendi planın. Kendi tempon.</small></div><FoodCharacter kind="avocado" className="story-day-friend"/>
     </div>,
 ];
 return <section id="nasil-calisir" ref={root} className={'scroll-story'+(inline?' is-static is-inline':moving?' is-moving':' is-static')} aria-labelledby={id}>
  <header className="story-heading"><div><p className="story-eyebrow">BİR ETİKETTEN KENDİ HİKÂYENE</p><h2 id={id}>Biraz merak.<br/><em>Yeni bir bakış.</em></h2></div><div><p>Aşağı kaydır. Seçimlerinin hikâyesi adım adım açılsın.</p>{!inline&&<button type="button" className="story-motion" aria-pressed={paused} disabled={reduced||!motionEnabled||preferences.enabled&&!preferences.motion} onClick={()=>setPaused(value=>!value)}>{reduced?'Azaltılmış hareket açık':!motionEnabled||preferences.enabled&&!preferences.motion?'Hareket kapalı':paused?'Hareketi aç':'Hareketi durdur'}</button>}</div></header>
  <div className="story-layout">
   <div className="story-visual" data-scene={active} aria-label="Etiketten günlük plana görsel anlatım">
    <div className="story-visual-top"><BrandMark/><span>DAHA YAKINDAN BAK</span><span className="story-position" aria-hidden="true">{active+1} / 3</span></div>
    <nav className="story-step-nav" aria-label="Anlatım adımları">{chapters.map((chapter,index)=><button key={chapter.title} type="button" aria-current={!inline&&index===active?'step':undefined} aria-controls={id+'-chapter-'+index} onClick={()=>jumpTo(index)}>{chapter.short}</button>)}</nav>
    {!inline&&<>
     <div className="story-scenes">{scenes}</div>
    <p className="story-demo-note">Temsili görseller · Gerçek ürün veya kullanıcı verisi değildir.</p>
    <div className="story-progress" aria-hidden="true"><span/></div>
    </>}
   </div>
   <div className="story-chapters">{chapters.map((chapter,index)=>
    <article key={chapter.title} ref={element=>{steps.current[index]=element;}} className={'story-chapter'+(index===active?' is-current':'')}>
     <p className="story-eyebrow">{chapter.tag}</p>
     <h3 id={id+'-chapter-'+index} tabIndex={-1}>{chapter.title}</h3>
     {inline&&scenes[index]}
     <p>{chapter.text}</p>
     <Link to={chapter.to}>{chapter.label}</Link>
    </article>
   )}</div>
   {inline&&<small>Görseller örnektir. Gerçek ürün veya kullanıcı verisi içermez.</small>}
  </div>
 </section>;
}

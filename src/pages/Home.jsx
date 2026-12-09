import ScrollStory from '../components/ScrollStory';
import LabelExplorer from '../components/LabelExplorer';
import {lazy,Suspense} from 'react';
import {useAuth} from '../hooks/useAuth';
import HeroSection from '../components/HeroSection';
import FeatureSection from '../components/FeatureSection';
const VisitorHome=lazy(()=>import('./VisitorHome'));
export default function Home(){
 const {user,loading}=useAuth();
 if(loading)return <main className="p-10" role="status">Oturum kontrol ediliyor…</main>;
 if(user)return <main className="member-home"><HeroSection/><FeatureSection/><ScrollStory/><div className="mx-auto max-w-7xl px-4 sm:px-6"><LabelExplorer/></div></main>;
 return <Suspense fallback={<main className="min-h-[70vh] bg-[#f8f7ef] p-10" role="status">FitizBaby hazırlanıyor…</main>}><VisitorHome/></Suspense>;
}

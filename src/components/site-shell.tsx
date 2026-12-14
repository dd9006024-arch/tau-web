'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

const links=[['首頁','/'],['土與火的故事','/about'],['器皿與創作','/works'],['手作體驗','/workshops'],['公館小鎮漫遊','/explore'],['聯絡我們','/contact']];
export function SiteHeader(){
  const [open,setOpen]=useState(false),[brandName,setBrandName]=useState('苗栗公館在地陶藝工坊');
  useEffect(()=>{let alive=true;fetch('/api/site-settings',{cache:'no-store'}).then(r=>r.json()).then(d=>{if(alive&&d.settings?.brand?.name)setBrandName(d.settings.brand.name)}).catch(()=>{});return()=>{alive=false}},[]);
  return <header className="header"><Link className="brand" href="/"><span className="brand-mark">土</span><span><b>{brandName}</b><small>GONGGUAN POTTERY</small></span></Link><nav className={open?'nav open':'nav'}>{links.map(([label,url])=><Link key={url} onClick={()=>setOpen(false)} href={url}>{label}</Link>)}<Link className="nav-book" href="/workshops#booking" onClick={()=>setOpen(false)}>預約體驗 <ArrowRight size={14}/></Link></nav><button className="menu-button" aria-label={open?'關閉導覽':'開啟導覽'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></header>;
}
export function SiteFooter(){
  return <footer className="footer"><div className="wrap footer-main"><Link className="brand" href="/"><span className="brand-mark">土</span><span><b>苗栗公館在地陶藝工坊</b><small>GONGGUAN POTTERY</small></span></Link><p>人、土、水、火的慢火對話。<br/>在苗栗公館，讓土地的溫度，成為生活的一部分。</p><div className="footer-links">{links.slice(1).map(([label,url])=><Link key={url} href={url}>{label}</Link>)}</div></div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} 苗栗公館在地陶藝工坊</span><span>作品照片依實際作品資料更新；未提供的營運資訊會清楚標示待確認。</span></div></footer>;
}

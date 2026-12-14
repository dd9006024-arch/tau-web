'use client';
import { useEffect, useState } from 'react';
type EventItem={id:string;title:string;slug:string;category:string;description:string;cover_image:string|null;location:string|null;starts_on:string;ends_on:string};
export default function EventFeed({limit=3}:{limit?:number}){
 const [items,setItems]=useState<EventItem[]>([]),[configured,setConfigured]=useState(true),[error,setError]=useState('');
 useEffect(()=>{let alive=true;fetch('/api/events',{cache:'no-store'}).then(async r=>{const d=await r.json();if(!alive)return;setItems(d.events||[]);setConfigured(Boolean(d.configured));if(!r.ok)setError(d.error||'活動資料暫時無法讀取。')}).catch(()=>alive&&setError('活動資料暫時無法讀取。'));return()=>{alive=false}},[]);
 const today=new Date();today.setHours(0,0,0,0);
 const ordered=[...items].sort((a,b)=>{const ae=new Date(a.ends_on+'T23:59:59').getTime()<today.getTime(),be=new Date(b.ends_on+'T23:59:59').getTime()<today.getTime();return Number(ae)-Number(be)||a.starts_on.localeCompare(b.starts_on)});
 return <div className="event-list">{ordered.slice(0,limit).length===0?<p className="empty-products" role="status">{error||(!configured?'活動快訊尚未連結資料庫。':'目前沒有已發布活動。')}</p>:ordered.slice(0,limit).map(item=>{const ended=new Date(item.ends_on+'T23:59:59').getTime()<today.getTime();return <article className={ended?'event-item ended':'event-item'} key={item.id}>{item.cover_image&&<img src={item.cover_image} alt={item.title} loading="lazy"/>}<div><small>{ended?'已結束':item.category}</small><h3>{item.title}</h3><p className="copy">{item.description}</p><span>{item.starts_on} — {item.ends_on}{item.location?' · '+item.location:''}</span></div></article>})}</div>;
}

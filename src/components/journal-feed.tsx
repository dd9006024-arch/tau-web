'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
type Journal={id:string;title:string;slug:string;cover_image:string|null;body:string;firing_record:string|null;weather_notes:string|null;student_story:string|null;story_type:'kiln'|'student';loaded_at:string|null;opened_at:string|null;firing_days:number|null;opening_photos:string[];student_work_images:string[];published_at:string|null};
export default function JournalFeed({limit}:{limit?:number}){
 const [items,setItems]=useState<Journal[]>([]),[configured,setConfigured]=useState(true),[error,setError]=useState(''),[q,setQ]=useState(''),[type,setType]=useState('全部類型');
 useEffect(()=>{let alive=true;fetch('/api/kiln-journals',{cache:'no-store'}).then(async r=>{const d=await r.json();if(!alive)return;setItems(d.journals||[]);setConfigured(Boolean(d.configured));if(!r.ok)setError(d.error||'日誌暫時無法讀取。')}).catch(()=>alive&&setError('日誌暫時無法讀取。'));return()=>{alive=false}},[]);
 const filtered=useMemo(()=>items.filter(x=>(type==='全部類型'||(type==='開窯與窯火筆記'?x.story_type==='kiln':x.story_type==='student'))&&(!q||`${x.title} ${x.body} ${x.student_story||''}`.toLowerCase().includes(q.toLowerCase()))),[items,type,q]);
 const visible=limit?filtered.slice(0,limit):filtered;
 return <section className="journal-feed">{!limit&&<div className="journal-controls"><label>搜尋文章<input value={q} onChange={e=>setQ(e.target.value)} placeholder="標題或內容"/></label><label>文章分類<select value={type} onChange={e=>setType(e.target.value)}><option>全部類型</option><option>開窯與窯火筆記</option><option>學員故事</option></select></label></div>}
 {visible.length===0?<p className="empty-products" role="status">{error||(!configured?'開窯日誌尚未連結資料庫。':items.length===0?'目前尚無公開日誌；工坊發布後會在此呈現。':'找不到符合條件的文章。')}</p>:<div className="journal-grid">{visible.map(item=><article className="journal-card" key={item.id}>{item.cover_image&&<img src={item.cover_image} alt={item.title} loading="lazy"/>}<small>{item.story_type==='student'?'學員故事':'開窯與窯火筆記'}</small><h3><Link href={`/workshops/journal/${item.slug}`}>{item.title}</Link></h3><p className="copy">{item.firing_record||item.student_story||item.weather_notes||item.body.slice(0,150)}</p><div className="journal-meta">{item.loaded_at&&<span>入窯 {item.loaded_at}</span>}{item.opened_at&&<span>開窯 {item.opened_at}</span>}{item.firing_days&&<span>燒製 {item.firing_days} 天</span>}</div><Link className="line-link" href={`/workshops/journal/${item.slug}`}>閱讀完整紀錄 →</Link></article>)}</div>}
 </section>;
}

'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, X } from 'lucide-react';

type Product = {
  id: string; title: string; slug: string; category: string; price: number | null;
  pricing_mode: 'fixed' | 'inquiry'; status: string; description: string; images: string[];
  dimensions: string | null; capacity: string | null; clay: string | null; kiln_month: string | null;
  weather: string | null; wood: string | null; firing_method: string | null; ash_pattern: string | null;
  creator_note: string | null; created_at: string;
};
function NotificationForm({product}:{product:Product}) {
  const [status,setStatus]=useState('');
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form=e.currentTarget;
    const values=new FormData(form);
    const email=String(values.get('email')||'').trim();
    const messagingAccount=String(values.get('messagingAccount')||'').trim();
    if(!email&&!messagingAccount){setStatus('請至少填寫電子郵件或通訊帳號。');return}
    setStatus('送出中…');
    try {
      const response=await fetch('/api/kiln-notifications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        productId:product.id,email,messagingAccount,preferredForm:values.get('preferredForm'),
        categories:values.getAll('categories'),notes:values.get('notes'),consent:values.get('consent')==='on'
      })});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'登記失敗');
      setStatus('已完成登記。開窯資訊符合偏好時，工坊會依您同意的方式聯絡。');
      form.reset();
    } catch(error) {
      setStatus(error instanceof Error?error.message:'目前無法登記，請稍後再試。');
    }
  }
  return <form className="notification-form" onSubmit={submit}>
    <h3>登記下一窯開窯通知</h3>
    <p className="copy">作品「{product.title}」已尋得歸屬。留下偏好，工坊有合適的新作時再與您聯絡。</p>
    <div className="form-row"><label>電子郵件<input name="email" type="email" autoComplete="email" placeholder="name@email.com"/></label><label>通訊帳號<input name="messagingAccount" autoComplete="off" placeholder="LINE 顯示名稱或帳號"/></label></div>
    <label>偏好器型<select name="preferredForm" required defaultValue=""><option value="" disabled>請選擇</option>{['茶碗','花器','日用食器','茶道器皿','其他'].map(x=><option key={x}>{x}</option>)}</select></label>
    <fieldset><legend>希望收到的作品類別（可複選）</legend>{['生活食器','茶道器皿','花器與雕塑'].map(x=><label key={x}><input type="checkbox" name="categories" value={x}/>{x}</label>)}</fieldset>
    <label>備註<textarea name="notes" rows={3} maxLength={1000}/></label>
    <label className="consent"><input type="checkbox" name="consent" required/><span>我同意工坊使用以上聯絡資料寄送相關開窯通知，並可隨時聯絡工坊取消。</span></label>
    <button className="button filled" type="submit">登記通知 <ArrowRight size={15}/></button>
    {status&&<p className="form-status" role="status">{status}</p>}
  </form>;
}
export default function ProductCatalog({limit}:{limit?:number}={}) {
  const [category,setCategory]=useState('全部作品');
  const [statusFilter,setStatusFilter]=useState('全部狀態');
  const [query,setQuery]=useState('');
  const [products,setProducts]=useState<Product[]>([]);
  const [configured,setConfigured]=useState(true);
  const [loadMessage,setLoadMessage]=useState('');
  const [chosen,setChosen]=useState<Product|null>(null);
  useEffect(()=>{let active=true;fetch('/api/products',{cache:'no-store'}).then(async response=>{const payload=await response.json();if(!active)return;setProducts(payload.products||[]);setConfigured(Boolean(payload.configured));if(!response.ok)setLoadMessage(payload.error||'作品資料暫時無法讀取。')}).catch(()=>{if(active)setLoadMessage('作品資料暫時無法讀取，請稍後再試。')});return()=>{active=false}},[]);
  const cats=['全部作品','生活食器','茶道器皿','花器與雕塑'];
  const list=products.filter(product=>(category==='全部作品'||product.category===category)&&(statusFilter==='全部狀態'||product.status===statusFilter)&&(!query||`${product.title} ${product.category} ${product.description}`.toLowerCase().includes(query.toLowerCase()))).sort((a,b)=>Date.parse(b.created_at||'')-Date.parse(a.created_at||''));
  const visible=limit?list.slice(0,limit):list;
  return <>
    <div className="filters" role="group" aria-label="依作品類別篩選">{!limit&&cats.map(item=><button key={item} className={category===item?'active':''} onClick={()=>setCategory(item)}>{item}</button>)}</div>
    {!limit&&<div className="product-tools"><label>搜尋作品<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="輸入作品名稱或介紹"/></label><label>作品狀態<select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>全部狀態</option>{['現正展示','可收藏','已尋得歸屬'].map(item=><option key={item}>{item}</option>)}</select></label></div>}
    {list.length===0?<div className="empty-products" role="status">{loadMessage||(!configured?'作品目錄尚未完成資料庫連線，請由工坊完成設定後上架。':products.length===0?'目前沒有已公開作品。工坊確認價格、照片與窯火履歷後，會在此更新。':'沒有符合條件的作品。')}</div>:
    <div className="products">{visible.map((product,i)=><button className={`product p${i%4}`} key={product.id} onClick={()=>setChosen(product)}><div className="product-img">{product.images?.[0]?<img src={product.images[0]} alt={product.title} loading="lazy"/>:<div className="product-image-pending" role="img" aria-label={product.title+'照片待工坊提供'}/>}<span>{product.status}</span></div><div className="product-meta"><div><small>{product.category}</small><h3>{product.title}</h3></div><b>{product.pricing_mode==='fixed'&&product.price!==null?`NT$ ${product.price.toLocaleString()}`:'洽詢價格'}</b></div><p className="provenance">查看窯火履歷 <ArrowRight size={13}/></p></button>)}</div>}
    {chosen&&<div className="lightbox" role="dialog" aria-modal="true" aria-label={chosen.title} onClick={()=>setChosen(null)}><button className="close" aria-label="關閉" onClick={()=>setChosen(null)}><X/></button><div className="detail" onClick={event=>event.stopPropagation()}>{chosen.images?.[0]?<img src={chosen.images[0]} alt={chosen.title}/>:<div className="product-image-pending" aria-label="作品照片待工坊提供"/>}<div><span className="eyebrow">窯火履歷 · {chosen.category}</span><h2>{chosen.title}</h2><p className="copy">{chosen.description||'作品介紹待工坊提供。'}</p><p className="product-detail-price"><b>{chosen.pricing_mode==='fixed'&&chosen.price!==null?`NT$ ${chosen.price.toLocaleString()}`:'價格洽詢'}</b> · {chosen.status}</p><dl>{[['尺寸',chosen.dimensions],['容量',chosen.capacity],['土料來源',chosen.clay],['入窯月份',chosen.kiln_month],['當時氣候',chosen.weather],['使用木柴',chosen.wood],['燒製方式',chosen.firing_method],['落灰與火痕',chosen.ash_pattern]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||'資料待工坊確認'}</dd></div>)}</dl>{chosen.creator_note&&<p className="copy">{chosen.creator_note}</p>}
      {chosen.status==='已尋得歸屬'?<><NotificationForm product={chosen}/><a className="button" href="#contact" onClick={()=>setChosen(null)}>同器型預訂洽詢 <ArrowRight size={15}/></a></>:<a className="button filled" href="#contact" onClick={()=>setChosen(null)}>{chosen.pricing_mode==='fixed'?'洽詢與收藏':'預約鑑賞或客製洽詢'} <ArrowRight size={15}/></a>}
    </div></div></div>}
  </>;
}

    {limit&&list.length>limit&&<a className="line-link catalog-more" href="/works">瀏覽全部已公開作品 <ArrowRight size={15}/></a>}

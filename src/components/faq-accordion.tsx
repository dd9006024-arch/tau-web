'use client';
import { useState } from 'react';
import { Plus,X } from 'lucide-react';
const rows=[['柴燒作品為什麼會有色差？','窯內氣氛、落灰、釉料與冷卻過程都會影響作品表現，天然差異是燒製作品的特性。'],['如何保養陶器？','請先依作品說明使用及清潔。若作品含特殊釉面或修復，請直接向工坊確認。'],['作品如何寄送？','作品寄送方式、包材與費用需依尺寸和狀態由工坊確認。'],['如何取消預約？','請透過預約確認訊息聯絡工坊，並提供預約姓名與日期。'],['作品需要等多久？','乾燥、燒製與降溫時間依作品與窯期安排，請以工坊回覆為準。'],['工坊附近可以停車嗎？','工坊地址與停車資訊尚未確認，出發前請先聯絡工坊。'],['如何搭乘客運？','苗栗客運 5656、5657 路線資訊可於交通資訊頁查看；班次與站點請以營運單位即時公告為準。']];
export default function FAQAccordion(){const[open,setOpen]=useState<number|null>(0);return <div className="faq-list">{rows.map(([question,answer],i)=><div className="faq-row" key={question}><button onClick={()=>setOpen(open===i?null:i)} aria-expanded={open===i}><span>{question}</span>{open===i?<X size={16}/>:<Plus size={16}/>}</button>{open===i&&<p className="copy">{answer}</p>}</div>)}</div>}

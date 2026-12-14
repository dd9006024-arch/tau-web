import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function taipeiDate(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`}

export async function POST(req:Request){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return NextResponse.json({error:'預約服務尚未設定。請聯絡工坊，或由管理者完成 Supabase 設定。'},{status:503});
 if(Number(req.headers.get('content-length')||0)>12000)return NextResponse.json({error:'表單內容過長。'},{status:413});
 try{
  const b=await req.json();
  const name=typeof b.name==='string'?b.name.trim():'',phone=typeof b.phone==='string'?b.phone.trim():'',email=typeof b.email==='string'?b.email.trim():'';
  const people=Number(b.people),date=typeof b.date==='string'?b.date:'',slot=typeof b.slot==='string'?b.slot:'';
  if(!name||name.length>80||!phone||phone.length>40||!email||email.length>254||!date||!slot||b.consent!=='on')return NextResponse.json({error:'請完成必填欄位並勾選個人資料使用同意。'},{status:400});
  const parsedDate=new Date(date+'T00:00:00Z');
  if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(date)||Number.isNaN(parsedDate.getTime())||parsedDate.toISOString().slice(0,10)!==date||date<taipeiDate())return NextResponse.json({error:'請選擇有效且不早於今天的預約日期。'},{status:400});
  if(!['上午 10:00','下午 14:00'].includes(slot)||!Number.isInteger(people)||people<1||people>12)return NextResponse.json({error:'請選擇有效時段與人數（1 至 12 位）。'},{status:400});
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({error:'請輸入有效電子郵件。'},{status:400});
  const db=createClient(url,key);
  const {error}=await db.from('reservations').insert({name,phone,email,date,slot,people,age_group:typeof b.ages==='string'?b.ages.slice(0,120):null,notes:typeof b.notes==='string'?b.notes.slice(0,1000):null,pickup_method:b.pickup==='宅配寄送'?'宅配寄送':'工坊自取',status:'待確認',consent:true});
  if(error){if(error.code==='23505')return NextResponse.json({error:'這個時段已有預約，請改選其他日期或時段。'},{status:409});throw error}
  return NextResponse.json({ok:true});
 }catch(error){console.error('Reservation submit failed',error);return NextResponse.json({error:'預約資料暫時無法送出，請稍後再試。'},{status:500})}
}

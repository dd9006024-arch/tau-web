import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function POST(req:Request){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return NextResponse.json({error:'洽詢服務尚未設定，請聯絡工坊。'},{status:503});
 if(Number(req.headers.get('content-length')||0)>16000)return NextResponse.json({error:'表單內容過長。'},{status:413});
 try{
  const b=await req.json(),participants=Number(b.participants);
  const organization=typeof b.organization==='string'?b.organization.trim():'',contact=typeof b.contact==='string'?b.contact.trim():'',phone=typeof b.phone==='string'?b.phone.trim():'',email=typeof b.email==='string'?b.email.trim():'';
  if(!organization||organization.length>120||!contact||contact.length>80||!phone||phone.length>40||!email||email.length>254||b.consent!=='on')return NextResponse.json({error:'請完成必填欄位並勾選聯絡資料使用同意。'},{status:400});
  if(!Number.isInteger(participants)||participants<1||participants>500||!emailPattern.test(email))return NextResponse.json({error:'請檢查電子郵件與參與人數。'},{status:400});
  const db=createClient(url,key);
  const {error}=await db.from('group_inquiries').insert({organization,contact_name:contact,phone,email,participants,format:typeof b.format==='string'?b.format.slice(0,80):null,proposed_time:typeof b.time==='string'?b.time.slice(0,160):null,storybook:b.storybook==='on',notes:typeof b.notes==='string'?b.notes.slice(0,2000):null,status:'待回覆',consent:true});
  if(error)throw error;
  return NextResponse.json({ok:true});
 }catch(error){console.error('Group inquiry submit failed',error);return NextResponse.json({error:'資料暫時無法送出，請稍後再試。'},{status:500})}
}

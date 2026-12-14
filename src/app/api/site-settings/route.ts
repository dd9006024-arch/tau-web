import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
export const dynamic='force-dynamic';
export async function GET(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;if(!url||!key)return NextResponse.json({settings:{},configured:false},{status:503});try{const db=createClient(url,key);const {data,error}=await db.from('site_settings').select('key,value').not('key','like','private_%');if(error)throw error;return NextResponse.json({settings:Object.fromEntries((data||[]).map(row=>[row.key,row.value])),configured:true},{headers:{'Cache-Control':'no-store'}})}catch(error){console.error('Public settings request failed',error);return NextResponse.json({error:'網站資訊暫時無法讀取。'},{status:503})}}

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ locations: [], configured: false }, { status: 503 });
  try {
    const db = createClient(url, key);
    const { data, error } = await db.from('locations')
      .select('id,name,category,address,description,photo_url,latitude,longitude,hours,navigation_url,sort_order')
      .eq('published', true).order('sort_order', { ascending: true });
    if (error) throw error;
    return NextResponse.json({ locations: data || [], configured: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Public locations request failed', error);
    return NextResponse.json({ error: '景點資料暫時無法讀取。' }, { status: 503 });
  }
}

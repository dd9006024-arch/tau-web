import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ events: [], configured: false }, { status: 503 });
  try {
    const db = createClient(url, key);
    const { data, error } = await db.from('events')
      .select('id,title,slug,category,description,cover_image,location,starts_on,ends_on')
      .eq('published', true).order('starts_on', { ascending: true });
    if (error) throw error;
    return NextResponse.json({ events: data || [], configured: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Public event request failed', error);
    return NextResponse.json({ error: '活動資料暫時無法讀取。' }, { status: 503 });
  }
}

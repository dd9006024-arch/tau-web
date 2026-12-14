import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return NextResponse.json({ products: [], configured: false }, { status: 503 });
  }

  try {
    const db = createClient(url, key);
    const { data, error } = await db
      .from('products')
      .select('id,title,slug,category,price,pricing_mode,status,description,images,dimensions,capacity,clay,kiln_month,weather,wood,firing_method,ash_pattern,creator_note,created_at')
      .eq('published', true)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json({ products: data || [], configured: true }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Public products request failed', error);
    return NextResponse.json({ error: '作品資料暫時無法讀取。' }, { status: 503 });
  }
}

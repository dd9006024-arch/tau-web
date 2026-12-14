import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ journals: [], configured: false }, { status: 503 });
  try {
    const db = createClient(url, key);
    const { data, error } = await db.from('kiln_journals')
      .select('id,title,slug,cover_image,body,firing_record,weather_notes,student_story,story_type,loaded_at,opened_at,firing_days,opening_photos,student_work_images,published_at,created_at')
      .eq('published', true).order('published_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json({ journals: data || [], configured: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Public kiln journal request failed', error);
    return NextResponse.json({ error: '開窯日誌暫時無法讀取。' }, { status: 503 });
  }
}

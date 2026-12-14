import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const categories = new Set(['生活食器', '茶道器皿', '花器與雕塑']);

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return NextResponse.json({ error: '登記服務尚未設定，請稍後再試或直接聯絡工坊。' }, { status: 503 });
  }

  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 254) : '';
    const messagingAccount = typeof body.messagingAccount === 'string' ? body.messagingAccount.trim().slice(0, 120) : '';
    const preferredForm = typeof body.preferredForm === 'string' ? body.preferredForm : '';
    const selected = Array.isArray(body.categories)
      ? body.categories.filter((value: unknown): value is string => typeof value === 'string' && categories.has(value)).slice(0, 3)
      : [];
    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : '';
    const productId = typeof body.productId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.productId)
      ? body.productId
      : null;

    if (!email && !messagingAccount) {
      return NextResponse.json({ error: '請至少填寫電子郵件或通訊帳號。' }, { status: 400 });
    }
    if (email && !emailPattern.test(email)) {
      return NextResponse.json({ error: '請輸入有效的電子郵件。' }, { status: 400 });
    }
    if (!['茶碗', '花器', '日用食器', '茶道器皿', '其他'].includes(preferredForm)) {
      return NextResponse.json({ error: '請選擇偏好器型。' }, { status: 400 });
    }
    if (body.consent !== true) {
      return NextResponse.json({ error: '請先同意工坊使用聯絡資料通知開窯資訊。' }, { status: 400 });
    }

    const db = createClient(url, key);
    const { error } = await db.from('kiln_notification_subscriptions').insert({
      source_product_id: productId,
      email: email || null,
      messaging_account: messagingAccount || null,
      preferred_form: preferredForm,
      preferred_categories: selected,
      notes,
      consent: true,
      status: '待處理',
    });
    if (error) throw error;
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error('Kiln notification registration failed', error);
    return NextResponse.json({ error: '登記資料暫時無法送出，請稍後再試。' }, { status: 503 });
  }
}

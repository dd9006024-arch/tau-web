import Link from 'next/link';
import { SiteHeader,SiteFooter } from '@/components/site-shell';
export default function NotFound(){return <><SiteHeader/><main className="subpage not-found"><section className="subpage-hero"><div className="wrap"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1>這頁暫時找不到。</h1><p>請回首頁，或從導覽選擇作品、手作體驗與公館漫遊。</p><Link className="button filled" href="/">回到首頁</Link></div></section></main><SiteFooter/></>}

import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SiteHeader,SiteFooter } from '@/components/site-shell';
import FAQAccordion from '@/components/faq-accordion';
export const metadata:Metadata={title:'聯絡我們與常見問題',description:'查看苗栗公館在地陶藝工坊聯絡方式及預約、作品與交通常見問題。'};
export default function Contact(){return <><SiteHeader/><main className="subpage"><section className="subpage-hero"><div className="wrap"><span className="eyebrow">CONTACT & FAQ</span><h1>聯絡我們</h1><p>有作品、預約或合作問題，歡迎透過網站表單聯繫。</p></div></section><section className="section"><div className="wrap contact-grid"><div className="contact-facts"><span className="eyebrow">VISIT THE WORKSHOP</span><h2 className="section-title">實際資訊待工坊確認</h2><p className="copy">目前尚未取得可公開的工坊門牌、電話、營業時間與社群帳號。請透過預約或團體洽詢表單留下聯絡方式，工坊確認資訊後會回覆。</p><Link className="button filled" href="/workshops#booking">前往預約表單 <ArrowRight size={15}/></Link><p className="copy">交通路線與客運即時查詢請見 <Link href="/explore">公館小鎮漫遊</Link>。</p></div><div><span className="eyebrow">QUESTIONS & ANSWERS</span><h2 className="section-title">常見問題</h2><FAQAccordion/></div></div></section></main><SiteFooter/></>}
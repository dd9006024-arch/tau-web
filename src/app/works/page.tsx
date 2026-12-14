import type { Metadata } from 'next';
import { SiteHeader,SiteFooter } from '@/components/site-shell';
import ProductCatalog from '@/components/product-catalog';
export const metadata:Metadata={title:'器皿與創作',description:'瀏覽已公開陶藝作品、作品狀態、價格與窯火履歷。'};
export default function Works(){return <><SiteHeader/><main className="subpage"><section className="subpage-hero"><div className="wrap"><span className="eyebrow">WORKS · FROM THE KILN</span><h1>器皿與創作</h1><p>每件作品的價格、狀態與製作紀錄，以工坊確認並公開的資料為準。</p></div></section><section className="section"><div className="wrap"><ProductCatalog/><p className="fineprint">日常生活陶公開顯示管理員設定的價格；特殊創作可採洽詢模式。作品照片與履歷由工坊逐件維護。</p></div></section></main><SiteFooter/></>}
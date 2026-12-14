import type { Metadata } from 'next';
import './globals.css';
import './site.css';
export const metadata: Metadata = { title: { default:'苗栗公館在地陶藝工坊｜人、土、水、火的慢火對話', template:'%s｜苗栗公館在地陶藝工坊' }, description:'在苗栗公館，從一方水土認識陶藝。探索柴燒創作、預約手作體驗，走訪公館小鎮。', openGraph:{ title:'苗栗公館在地陶藝工坊', description:'讓土地的溫度，成為生活的一部分。', type:'website', locale:'zh_TW' } };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="zh-Hant"><body>{children}</body></html>; }

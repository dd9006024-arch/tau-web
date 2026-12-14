import type { MetadataRoute } from 'next';
export default function sitemap():MetadataRoute.Sitemap{
 const base=process.env.NEXT_PUBLIC_SITE_URL||'https://gongguan-ceramics.onrender.com';
 const paths=[['',1],['/about',.8],['/works',.9],['/workshops',.9],['/explore',.8],['/contact',.7]] as const;
 return paths.map(([path,priority])=>({url:base+path,lastModified:new Date(),changeFrequency:path===''?'weekly' as const:'monthly' as const,priority}));
}

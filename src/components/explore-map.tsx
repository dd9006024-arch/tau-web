'use client';
import { useEffect, useState } from 'react';
type Location={id:string;name:string;category:string;address:string|null;description:string;photo_url:string|null;latitude:number|null;longitude:number|null;hours:string|null;navigation_url:string|null};
const township={lat:24.50,lon:120.82};
export default function ExploreMap(){
 const [items,setItems]=useState<Location[]>([]),[selected,setSelected]=useState<Location|null>(null),[configured,setConfigured]=useState(true);
 useEffect(()=>{let alive=true;fetch('/api/locations',{cache:'no-store'}).then(async r=>{const d=await r.json();if(alive){setItems(d.locations||[]);setConfigured(Boolean(d.configured));if(d.locations?.length)setSelected(d.locations[0])}}).catch(()=>{});return()=>{alive=false}},[]);
 const lat=selected?.latitude??township.lat,lon=selected?.longitude??township.lon;
 const bbox=[(lon-.075).toFixed(4),(lat-.05).toFixed(4),(lon+.075).toFixed(4),(lat+.05).toFixed(4)].join(',');
 const src=`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
 const picks=items.length?items:[{id:'oil',name:'出磺坑老油田文化園區',category:'文化與歷史',address:null,description:'出發前請確認開放資訊。',photo_url:null,latitude:null,longitude:null,hours:null,navigation_url:null},{id:'museum',name:'苗栗特色館・苗栗陶瓷博物館',category:'文化與陶藝',address:null,description:'館舍資訊請以官方公告為準。',photo_url:null,latitude:null,longitude:null,hours:null,navigation_url:null},{id:'canal',name:'百年穿龍圳',category:'水圳與農村',address:null,description:'沿途步行及通行狀況請依現場指引。',photo_url:null,latitude:null,longitude:null,hours:null,navigation_url:null},{id:'market',name:'公館鄉農會',category:'農產與伴手禮',address:null,description:'營業資訊請以農會公告為準。',photo_url:null,latitude:null,longitude:null,hours:null,navigation_url:null}];
 return <div className="explore-map"><div className="map-frame"><iframe title={selected?selected.name+'地圖':'苗栗公館參考地圖'} src={src} loading="lazy"/><a href={selected?.navigation_url||`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=14/${lat}/${lon}`} target="_blank" rel="noreferrer">在 OpenStreetMap 開啟地圖 ↗</a></div><div className="map-place-list">{!configured&&<p className="fineprint">工坊／推薦地點座標尚未連結管理資料，目前顯示公館鄉參考範圍。</p>}{picks.map(item=><button key={item.id} className={selected?.id===item.id?'selected':''} onClick={()=>setSelected(item)}><small>{item.category}</small><b>{item.name}</b>{item.address&&<span>{item.address}</span>}<span>{item.description}</span></button>)}</div></div>;
}

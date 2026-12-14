type CeramicWork = {
 id: string; title: string; category: string; price: number | null; state: string; size: string; image: string; description: string; clay: string; month: string; weather: string; wood: string; firing: string; ash: string; note: string;
};

export const works: CeramicWork[] = [
 { id:'01', title:'灰釉茶海・山影', category:'茶道器皿', price:null, state:'可收藏', size:'尺寸待工坊確認', image:'photo-1578749556568-bc2c40e68b61', description:'灰釉在窯火中緩緩流動，留下如山稜般的深淺。每一道落灰都是火與時間共同完成的筆記。', clay:'待工坊填寫', month:'待工坊填寫', weather:'待工坊填寫', wood:'待工坊填寫', firing:'柴燒窯燒，詳細資訊待填', ash:'待工坊填寫', note:'陶藝意象示意資料，請以工坊作品履歷替換。' },
 { id:'02', title:'日用碗・土褐', category:'生活食器', price:null, state:'現正展示', size:'尺寸待工坊確認', image:'photo-1493106641515-6b5631de4bb9', description:'一件生活陶器的意象示例，呈現土色與手作質地。', clay:'待工坊填寫', month:'待工坊填寫', weather:'待工坊填寫', wood:'待工坊填寫', firing:'燒製資訊待填', ash:'待工坊填寫', note:'示意資料，非特定工坊實際作品。' },
 { id:'03', title:'花器・靜候', category:'花器與雕塑', price:null, state:'已尋得歸屬', size:'尺寸待工坊確認', image:'photo-1576021182211-9ea8dced3690', description:'花器意象示例，展示自然光與陶土肌理。', clay:'待工坊填寫', month:'待工坊填寫', weather:'待工坊填寫', wood:'待工坊填寫', firing:'燒製資訊待填', ash:'待工坊填寫', note:'典藏狀態與作品資料應以工坊確認為準。' },
 { id:'04', title:'小茶盞・流霞', category:'茶道器皿', price:null, state:'可收藏', size:'尺寸待工坊確認', image:'photo-1565193566173-7a0ee3dbe261', description:'茶盞意象示例，呈現柴燒器皿的溫潤色調。', clay:'待工坊填寫', month:'待工坊填寫', weather:'待工坊填寫', wood:'待工坊填寫', firing:'燒製資訊待填', ash:'待工坊填寫', note:'示意資料，非特定工坊實際作品。' }
];
export const photo = (id:string,w=1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

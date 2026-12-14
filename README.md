# 苗栗公館在地陶藝工坊

以 Next.js App Router、TypeScript、Tailwind CSS 與 Supabase 建置的品牌網站。包含首頁、作品目錄、體驗預約、團體合作、FAQ、小鎮導覽及 /admin 管理入口。

目前部署環境尚未提供 Supabase 專案連線設定。預約、作品目錄及下一窯通知 API 會明確回報尚未設定，不會假裝資料已寫入。公開目錄不再使用虛構作品、價格或窯火履歷。

## 本機開發

需求：Node.js 20 或更新 LTS 版本、npm。

```bash
npm install
```

複製 `.env.example` 為 `.env.local`，填入 Supabase 專案 URL 與 anon key，再執行：

```bash
npm run dev
```

開啟 http://localhost:3000。

## Supabase 設定

1. 建立 Supabase 專案。
2. 新專案可在 SQL Editor 執行 `supabase/schema.sql`。
3. 已有資料庫請依序套用 `supabase/migrations/` 中尚未執行的 migration；目前第一階段 migration 為 `202612140001_stage1_commerce.sql`。
4. 確認 `workshop-media` bucket 已建立，公開讀取、僅管理員可上傳與管理。
5. 建立 Supabase Auth 管理員使用者，並由 Supabase 管理端設定 `app_metadata.is_admin=true`。不要使用使用者可自行修改的 `user_metadata` 授權。
6. 設定 `NEXT_PUBLIC_SUPABASE_URL` 與 `NEXT_PUBLIC_SUPABASE_ANON_KEY`。Service role key 不放在瀏覽器，也不需要提交到 GitHub。

公開下一窯通知只允許新增且同意欄位必須為 true；聯絡資料的查詢、更新與刪除僅限管理員。實際收到通知登記前，必須先套用資料庫 migration 並設定 Render 環境變數。

## Render 部署

Render 連接 GitHub 主分支後會自動部署。於 Render Web Service 的 Environment 設定 Supabase URL、anon key 與正式網站網址。資料儲存在 Supabase，不會因 Render 重新部署而刪除。若資料庫 schema 有更新，請先套用對應 migration。

## 待工坊確認

以下資訊沒有提供，網站不會自行編造：

- 實際作品照片、售價、尺寸、容量與完整窯火履歷。
- 工坊地址、電話、營業時間、LINE 與 Instagram 連結。
- 預約費用、時段容量與實際開放日期。
- 地方史料、景點資料、交通班次與營業時間的來源確認。

管理員可在 Supabase 設定完成後，透過 /admin 管理作品與網站資料。正式上架日常食器時，需提供已確認售價，並將作品的 `pricing_mode` 設為 `fixed`；特殊創作使用 `inquiry`。


## 網站路由與管理

- /about：公館陶業歷史與風土資料，附公館鄉公所來源。
- /works：已公開作品、分類搜尋、狀態、價格與窯火履歷。
- /workshops：體驗預約、團體合作與開窯日誌。
- /workshops/journal/[slug]：單篇開窯日誌或學員故事。
- /explore：台六線一日漫遊、OpenStreetMap、交通與活動快訊。
- /contact：工坊資訊與常見問題。

Supabase 設定完成後，管理員可在 /admin 維護作品、日誌、景點、活動與網站設定。網站設定存於 site_settings：key=brand 的 value 使用 name 設定品牌；key=contact 的 value 可設定 address、phone、business_hours、line_url、instagram_url 與 google_maps_url。

# 苗栗公館在地陶藝工坊

以 Next.js App Router、TypeScript、Tailwind CSS、Supabase 建置的品牌網站。包含品牌首頁、作品展示與窯火履歷、體驗預約、團體合作洽詢、FAQ、小鎮導覽及 `/admin` 管理入口。

目前環境沒有提供 Node.js/npm 或 Supabase 專案金鑰。程式和資料庫結構已建立；表單 API 在未設定 Supabase 時會回傳明確錯誤，不會假裝完成預約。

## 本機開發

需求：Node.js 20 或更新 LTS 版本、npm。

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

開啟 `http://localhost:3000`。設定 `.env.local` 的 Supabase URL 與 anon key 後，預約和團體洽詢會寫入資料庫。

## Supabase 設定

1. 建立 Supabase 專案。
2. 在 SQL Editor 執行 `supabase/schema.sql`。
3. 在 Storage 確認 `workshop-media` bucket 已建立。
4. 建立管理員 Auth 使用者，並透過 Supabase 管理端將 `app_metadata` 設為 `{"is_admin": true}`。不要用使用者可自行編輯的 `user_metadata` 授權管理權限。
5. 將專案 URL 與 anon key 設為 `.env.local` 的 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`。

Service role key 不需要放在瀏覽器；若日後需要伺服器管理工作，僅可放入 Render 的 `SUPABASE_SERVICE_ROLE_KEY`，不得加上 `NEXT_PUBLIC_`。

## Render 部署

將程式推送到 GitHub 後，在 Render 選擇 **New > Blueprint** 並連接該 repository。Render 會讀取 `render.yaml`。在服務環境變數設定 Supabase URL、anon key，以及正式網域 `NEXT_PUBLIC_SITE_URL`。只有伺服器確有需求時才設定 service role key。每次部署使用建置產物，資料持續儲存在 Supabase。

## 待工坊補充

- 真實工坊地址、電話、營業時間、LINE 與 Instagram 連結。
- 體驗價格、每時段容量及實際可預約日期。
- 真實作品、窯場及公館地景照片；目前外部攝影僅作為陶藝意象示意，非特定工坊作品。
- 在地店家營業資訊與交通班次，需核實後再刊載。

作品示意資料位於 `src/lib/data.ts`。正式營運前請用工坊實拍及已確認的商品資料替換；作品價格目前留空，顯示「價格待洽」。

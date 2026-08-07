# 小野人智慧外送查詢 V1

## 已完成
- 固定起點：小野人餐盒製造所（台中市北區大德街81號1樓）
- 客人輸入送達地址
- Google Routes API 計算實際開車路線距離
- 顯示預估車程
- 依距離自動判斷最低外送金額
- 6–8 km 顯示「詢問客服是否順路配送」
- 8 km 以上仍保留客服詢問入口
- 一鍵複製詢問內容並開啟官方 LINE
- 手機版 UI
- 外送規則集中在 app.js 的 DELIVERY_RULES，可自行修改

## 預設外送規則
- 0–2 km：滿 NT$300
- 2–4 km：滿 NT$500
- 4–6 km：滿 NT$800
- 6–8 km：詢問客服是否順路
- 8 km 以上：超出一般配送範圍，可詢問客服

## Google Cloud 設定
1. 建立 Google Cloud Project。
2. 綁定 Billing 帳戶。
3. 啟用 Maps JavaScript API。
4. 啟用 Routes API。
5. 建立 API Key。
6. 建議限制 API Key：
   - Application restrictions：Websites (HTTP referrers)
   - API restrictions：Maps JavaScript API、Routes API
7. 打開 index.html，把：
   YOUR_GOOGLE_MAPS_API_KEY
   換成你的 API Key。
8. 使用網站伺服器測試，不建議直接用 file:// 雙擊 HTML。

## 本機測試
如果電腦有 Python，可在資料夾內執行：
python -m http.server 8080

然後瀏覽器開：
http://localhost:8080

## 下一版建議
- 地址自動完成（Places API New）
- 台中市範圍限制 / 地址防呆
- 特殊配送點（中友、漢神等）
- 今日順路配送設定
- 老闆後台修改距離與門檻
- 查詢紀錄 / 熱門配送區
- 串接正式線上點餐

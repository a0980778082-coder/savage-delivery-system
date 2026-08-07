# 小野人智慧外送查詢 V3 正式基礎版

這版作為正式基礎版，後續不用再換 V1 / V2 架構。

## 第一次安裝
1. 解壓縮後完整覆蓋 `savage-delivery-system`
2. 打開 `index.html`
3. 搜尋 `YOUR_GOOGLE_MAPS_API_KEY`
4. 換成自己的 API Key
5. 用 Live Server 測試
6. 正常後 Commit / Push

## 以後改外送規則
只改 `js/config.js` 的 `deliveryRules`。

## 已包含
- 實際開車距離
- 預估車程
- 最低外送金額判斷
- 超區順路配送詢問
- LINE 客服
- 電話詢問
- 複製查詢結果
- 手機版畫面
- 已修正 METRIC 錯誤

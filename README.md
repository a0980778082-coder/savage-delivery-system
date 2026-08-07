# 小野人智慧外送查詢 V2

這版已修正 V1 的 `Unknown UnitSystem: METRIC` 錯誤。

## 之後修改外送規則
只需要打開：

`js/config.js`

修改 `deliveryRules` 即可，不用再碰 `app.js`。

## API Key
打開 `index.html`，搜尋：

`YOUR_GOOGLE_MAPS_API_KEY`

換成你自己的 Google Maps API Key。

## 使用方式
把 V2 解壓縮後，將內容完整覆蓋到 GitHub 專案 `savage-delivery-system`，再用 VS Code Live Server 測試。

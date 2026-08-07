# 小野人智慧外送查詢 V5 正式完整版

這版已重新整理所有檔案與載入順序。

## 檔案
- index.html
- config.js
- app.js
- style.css
- README.md

全部都放在 Repository 根目錄。

## 安裝
1. 解壓縮 V5。
2. 將 5 個檔案完整覆蓋到 `savage-delivery-system`。
3. 打開 `config.js`。
4. 將 `YOUR_GOOGLE_MAPS_API_KEY` 換成你的 API Key。
5. 用 Live Server 測試。
6. 正常後 GitHub Desktop Commit。
7. Push origin。
8. 等 GitHub Pages 重新部署後，用 Ctrl + F5 強制重新整理。

## 之後修改外送規則
只修改 `config.js` 的 `deliveryRules`。

## 注意
API Key 曾公開顯示時，建議在 Google Cloud 重新產生金鑰，並限制 HTTP referrer 為你的 GitHub Pages 網址。

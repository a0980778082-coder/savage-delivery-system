// ======================================================
// 小野人智慧外送查詢 V5 - 主要設定檔
// 之後要改 API Key、距離、金額、電話、LINE、店址、點餐網址，只改這裡。
// ======================================================

const CONFIG = {
  // 請把下面文字換成你的 Google Maps API Key
  googleMapsApiKey: "AIzaSyAR9_k4fAhe2rTtAvfPosNv9BIE9D8TpLM",

  store: {
    name: "小野人餐盒製造所",
    address: "台中市北區大德街81號1樓",
    phone: "04-22070520"
  },

  supportUrl: "https://lin.ee/rSnsTqy",

  // 有正式點餐網址時貼在這裡；沒有就保持空字串。
  orderUrl: "",

  // 外送規則：由近到遠排列
  deliveryRules: [
    { maxKm: 2, minOrder: 500, label: "2 公里內" },
    { maxKm: 4, minOrder: 900, label: "超過 2～4 公里" },
    { maxKm: 6, minOrder: 1200, label: "超過 4～6 公里" },
    { maxKm: 8, minOrder: null, label: "超過 6～8 公里", consult: true },
    { maxKm: Infinity, minOrder: null, label: "超過 8 公里", unavailable: true }
  ],

  // 順路優惠僅為門市人工確認的例外，不代表自動成立。
  routeException: { overKm: 2, maxKm: 6, minOrder: 650 },

  distanceDecimals: 1
};

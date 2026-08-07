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
    { maxKm: 2, minOrder: 300, label: "0–2 km" },
    { maxKm: 4, minOrder: 500, label: "2–4 km" },
    { maxKm: 6, minOrder: 800, label: "4–6 km" },
    { maxKm: 8, minOrder: null, label: "6–8 km", consult: true },
    { maxKm: Infinity, minOrder: null, label: "8 km 以上", unavailable: true }
  ],

  distanceDecimals: 1
};

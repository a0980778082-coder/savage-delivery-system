const CONFIG = {
  store: {
    name: "小野人餐盒製造所",
    address: "台中市北區大德街81號1樓"
  },
  supportUrl: "https://lin.ee/rSnsTqy",

  // ===== 之後要改外送規則，只改這裡 =====
  deliveryRules: [
    { maxKm: 2, minOrder: 300, label: "0–2 km" },
    { maxKm: 4, minOrder: 500, label: "2–4 km" },
    { maxKm: 6, minOrder: 800, label: "4–6 km" },
    { maxKm: 8, minOrder: null, label: "6–8 km", consult: true },
    { maxKm: Infinity, minOrder: null, label: "8 km 以上", unavailable: true }
  ]
};
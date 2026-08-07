const form=document.getElementById("deliveryForm");
const input=document.getElementById("destination");
const loading=document.getElementById("loading");
const result=document.getElementById("result");
const btn=document.getElementById("checkBtn");
document.getElementById("storeName").textContent=CONFIG.store.name;
document.getElementById("storeAddress").textContent=CONFIG.store.address;

function renderRules(){
  document.getElementById("ruleList").innerHTML=CONFIG.deliveryRules.map(r=>{
    const v=r.minOrder?`滿 NT$ ${r.minOrder} 可外送`:r.consult?"詢問客服是否順路":"超出一般配送範圍";
    return `<div class="rule"><span>${r.label}</span><b>${v}</b></div>`;
  }).join("");
}
renderRules();

form.addEventListener("submit",async e=>{
  e.preventDefault();
  const destination=input.value.trim();
  if(!destination)return;
  loading.classList.remove("hidden"); result.classList.add("hidden"); btn.disabled=true;
  try{
    const {Route}=await google.maps.importLibrary("routes");
    const {routes}=await Route.computeRoutes({
      origin:CONFIG.store.address,
      destination,
      travelMode:"DRIVING",
      routingPreference:"TRAFFIC_AWARE",
      region:"TW",
      language:"zh-TW",
      fields:["distanceMeters","durationMillis"]
    });
    if(!routes?.length) throw new Error("找不到可行駛的路線，請確認地址是否完整。");
    const km=routes[0].distanceMeters/1000;
    const min=Math.max(1,Math.round(routes[0].durationMillis/60000));
    const rule=CONFIG.deliveryRules.find(r=>km<=r.maxKm)||CONFIG.deliveryRules.at(-1);

    let html=`<h2>${rule.minOrder?"✅ 此地址可外送":rule.consult?"🟡 可詢問順路配送":"🚚 超出一般配送範圍"}</h2>
    <div class="metrics"><div><span>實際行車距離</span><b>${km.toFixed(1)} km</b></div><div><span>預估車程</span><b>約 ${min} 分鐘</b></div></div>
    <p class="address">📍 ${destination}</p>`;

    if(rule.minOrder){
      html+=`<div class="price ok"><small>本區最低外送金額</small><strong>NT$ ${rule.minOrder}</strong></div>`;
    }else{
      html+=`<div class="price warn"><small>配送方式</small><strong>${rule.consult?"請詢問客服是否順路":"超出一般配送範圍"}</strong></div>
      <button onclick="contactSupport(${JSON.stringify(destination)},${JSON.stringify(km.toFixed(1)+" km")})">💬 詢問客服是否可協助配送</button>`;
    }
    result.innerHTML=html; result.classList.remove("hidden");
  }catch(err){
    console.error(err);
    result.innerHTML=`<h2>⚠️ 查詢失敗</h2><p>${err.message||"請稍後再試"}</p>`;
    result.classList.remove("hidden");
  }finally{
    loading.classList.add("hidden"); btn.disabled=false;
  }
});

async function contactSupport(destination,distance){
  const msg=`您好，我想詢問小野人餐盒外送。\n\n配送地址：${destination}\n系統計算距離：約 ${distance}\n\n目前顯示超出一般外送條件，請問今天是否有順路可以協助配送？謝謝！`;
  try{await navigator.clipboard.writeText(msg);alert("詢問內容已複製，開啟 LINE 後直接貼上即可。");}catch(e){}
  window.open(CONFIG.supportUrl,"_blank");
}
const $ = (id) => document.getElementById(id);

const form = $("deliveryForm");
const destinationInput = $("destination");
const resultEl = $("result");
const loadingEl = $("loading");
const checkBtn = $("checkBtn");

function initPage() {
  $("storeName").textContent = CONFIG.store.name;
  $("storeAddress").textContent = CONFIG.store.address;
  $("footerBrand").textContent = CONFIG.store.name;
  $("phoneBtn").href = `tel:${CONFIG.store.phone.replace(/[^0-9+]/g, "")}`;

  renderRules();

  $("clearBtn").addEventListener("click", () => {
    destinationInput.value = "";
    destinationInput.focus();
    resultEl.classList.add("hidden");
  });

  $("supportGeneralBtn").addEventListener("click", () => {
    openSupport("您好，我想詢問小野人餐盒的外送／大量訂餐服務，請問可以協助我嗎？");
  });

  form.addEventListener("submit", handleSubmit);
}

async function handleSubmit(event) {
  event.preventDefault();

  const destination = destinationInput.value.trim();

  if (!destination) {
    showError("請先輸入送達地址。");
    return;
  }

  setLoading(true);

  try {
    if (!CONFIG.googleMapsApiKey || CONFIG.googleMapsApiKey === "YOUR_GOOGLE_MAPS_API_KEY") {
      throw new Error("尚未設定 Google Maps API Key。請先到 config.js 貼上你的 API Key。");
    }

    const { Route } = await google.maps.importLibrary("routes");

    const request = {
      origin: CONFIG.store.address,
      destination,
      travelMode: "DRIVING",
      routingPreference: "TRAFFIC_AWARE",
      region: "TW",
      language: "zh-TW",
      fields: ["distanceMeters", "durationMillis"]
    };

    const { routes } = await Route.computeRoutes(request);

    if (!routes || routes.length === 0) {
      throw new Error("找不到可行駛的路線，請確認地址是否完整。");
    }

    const route = routes[0];
    const distanceKm = route.distanceMeters / 1000;
    const durationMin = Math.max(1, Math.round(route.durationMillis / 60000));
    const rule = findRule(distanceKm);

    renderResult({ destination, distanceKm, durationMin, rule });
  } catch (error) {
    console.error(error);

    let message = error?.message || "查詢失敗，請稍後再試。";

    if (/REQUEST_DENIED|ApiNotActivated|RefererNotAllowed|InvalidKey/i.test(message)) {
      message = "Google Maps API 設定尚未完成，請確認 API Key、Maps JavaScript API 與 Routes API。";
    }

    showError(message);
  } finally {
    setLoading(false);
  }
}

function findRule(distanceKm) {
  return (
    CONFIG.deliveryRules.find((rule) => distanceKm <= rule.maxKm) ||
    CONFIG.deliveryRules[CONFIG.deliveryRules.length - 1]
  );
}

function canAskRouteException(distanceKm) {
  const exception = CONFIG.routeException;
  return distanceKm > exception.overKm && distanceKm <= exception.maxKm;
}

function routeExceptionText() {
  return `順路外送滿 NT$ ${formatMoney(CONFIG.routeException.minOrder)}，限已有同方向、同時段訂單且經門市確認，不保證可配送。`;
}

function renderRules() {
  $("ruleList").innerHTML = CONFIG.deliveryRules.map((rule) => {
    let text;

    if (rule.minOrder) {
      text = `專程滿 NT$ ${formatMoney(rule.minOrder)}`;
    } else if (rule.consult) {
      text = "另行詢問門市";
    } else {
      text = "不提供外送";
    }

    return `
      <div class="rule-row">
        <span>${escapeHtml(rule.label)}</span>
        <strong>${escapeHtml(text)}</strong>
      </div>
    `;
  }).join("") + `
      <div class="rule-row">
        <span>順路優惠（超過 2～6 公里）</span>
        <strong>滿 NT$ ${formatMoney(CONFIG.routeException.minOrder)}，需門市確認</strong>
      </div>
      <p class="note">${escapeHtml(routeExceptionText())}</p>
  `;
}

function renderResult({ destination, distanceKm, durationMin, rule }) {
  const kmText = `${distanceKm.toFixed(CONFIG.distanceDecimals)} km`;

  const routeException = canAskRouteException(distanceKm);

  let icon = "";
  let title = "";
  let desc = "";
  let actionHtml = "";

  if (rule.minOrder) {
    icon = "✅";
    title = "符合一般外送距離";
    desc = "已依實際開車路線計算專程外送門檻；是否可配送仍須依當日訂單、人力與門市確認。";

    actionHtml = `
      <div class="price-box success-box">
        <small>專程最低外送金額</small>
        <strong>NT$ ${formatMoney(rule.minOrder)}</strong>
      </div>
      ${
        CONFIG.orderUrl
          ? `<a class="primary action-link" href="${escapeAttr(CONFIG.orderUrl)}" target="_blank" rel="noopener">🍱 立即點餐</a>`
          : ""
      }
      ${routeException ? `
        <div class="price-box consult-box">
          <small>順路外送（須門市確認）</small>
          <strong>NT$ ${formatMoney(CONFIG.routeException.minOrder)}</strong>
        </div>
        <p class="note">${escapeHtml(routeExceptionText())}</p>
        <button class="line-btn" id="askSupportBtn" type="button">💬 詢問順路外送</button>
      ` : ""}
    `;
  } else if (rule.consult) {
    icon = "🟡";
    title = "配送條件另議";
    desc = "距離超過 6 公里，請向門市詢問是否可安排及最低金額，不適用固定順路優惠。";

    actionHtml = `
      <div class="price-box consult-box">
        <small>配送方式</small>
        <strong>另行詢問門市</strong>
      </div>
      <button class="line-btn" id="askSupportBtn" type="button">💬 詢問門市外送條件</button>
    `;
  } else {
    icon = "🚚";
    title = "超出一般配送範圍";
    desc = "此地址超過 8 公里，不提供外送。";

    actionHtml = `
      <div class="price-box outside-box">
        <small>一般外送</small>
        <strong>不提供外送</strong>
      </div>
    `;
  }

  resultEl.innerHTML = `
    <div class="result-head">
      <div class="status-icon">${icon}</div>
      <h2>${title}</h2>
      <p>${desc}</p>
    </div>

    <div class="metrics">
      <div class="metric">
        <span>實際行車距離</span>
        <strong>${escapeHtml(kmText)}</strong>
      </div>
      <div class="metric">
        <span>預估車程</span>
        <strong>約 ${durationMin} 分鐘</strong>
      </div>
    </div>

    <div class="address-box">
      <small>送達地址</small>
      <strong>${escapeHtml(destination)}</strong>
    </div>

    ${actionHtml}

    <button class="ghost-btn" id="copyBtn" type="button">📋 複製查詢結果</button>
    <button class="ghost-btn" id="againBtn" type="button">🔎 查詢另一個地址</button>
  `;

  resultEl.classList.remove("hidden");

  $("copyBtn").addEventListener("click", async () => {
    const condition = rule.minOrder
      ? `專程最低外送金額 NT$ ${rule.minOrder}；實際配送須門市確認${routeException ? `。${routeExceptionText()}` : ""}`
      : rule.consult
      ? "外送條件及金額另議，需門市確認"
      : "超過 8 公里，不提供外送";

    const text =
`${CONFIG.store.name} 外送查詢
地址：${destination}
距離：約 ${kmText}
車程：約 ${durationMin} 分鐘
結果：${condition}`;

    try {
      await navigator.clipboard.writeText(text);
      alert("查詢結果已複製。");
    } catch {
      alert(text);
    }
  });

  $("againBtn").addEventListener("click", () => {
    destinationInput.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const askBtn = $("askSupportBtn");

  if (askBtn) {
    askBtn.addEventListener("click", () => {
      const message =
`您好，我想詢問小野人餐盒外送。

配送地址：${destination}
系統計算距離：約 ${kmText}
預估車程：約 ${durationMin} 分鐘

${routeException ? `系統顯示專程最低 NT$ ${rule.minOrder}，順路優惠滿 NT$ ${CONFIG.routeException.minOrder}（需門市確認）。請問是否已有同方向、同時段的配送？` : "系統顯示外送條件另議，請問能否安排及最低訂餐金額？"}謝謝！`;

      openSupport(message);
    });
  }

  resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function openSupport(message) {
  try {
    await navigator.clipboard.writeText(message);
    alert("詢問內容已複製，開啟 LINE 後直接貼上即可。");
  } catch {}

  window.open(CONFIG.supportUrl, "_blank", "noopener,noreferrer");
}

function showError(message) {
  resultEl.innerHTML = `
    <div class="error-box">
      <div class="status-icon">⚠️</div>
      <h2>查詢失敗</h2>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
  resultEl.classList.remove("hidden");
}

function setLoading(active) {
  loadingEl.classList.toggle("hidden", !active);
  checkBtn.disabled = active;
  checkBtn.textContent = active ? "查詢中…" : "查詢外送條件";

  if (active) {
    resultEl.classList.add("hidden");
  }
}

function formatMoney(value) {
  return Number(value).toLocaleString("zh-TW");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

document.addEventListener("DOMContentLoaded", initPage);

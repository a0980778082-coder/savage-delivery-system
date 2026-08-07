// ================================
// 小野人智慧外送查詢 V1
// ================================

// 店家固定起點
const STORE = {
  name: "小野人餐盒製造所",
  address: "台中市北區大德街81號1樓"
};

// 客服連結：可自行更換
const SUPPORT_URL = "https://lin.ee/rSnsTqy";

// 外送規則：只要改這裡，不用動主程式。
// maxKm 為「實際開車路線距離」上限。
const DELIVERY_RULES = [
  { maxKm: 2, minOrder: 300, label: "0–2 km" },
  { maxKm: 4, minOrder: 500, label: "2–4 km" },
  { maxKm: 6, minOrder: 800, label: "4–6 km" },
  { maxKm: 8, minOrder: null, label: "6–8 km", consult: true },
  { maxKm: Infinity, minOrder: null, label: "8 km 以上", unavailable: true }
];

const form = document.getElementById("deliveryForm");
const destinationInput = document.getElementById("destination");
const loadingEl = document.getElementById("loading");
const resultEl = document.getElementById("result");
const checkBtn = document.getElementById("checkBtn");
const ruleListEl = document.getElementById("ruleList");

renderRules();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const destination = destinationInput.value.trim();

  if (!destination) {
    showError("請先輸入送達地址。");
    return;
  }

  setLoading(true);

  try {
    // 2026 新版 Routes Library / Route class
    const { Route } = await google.maps.importLibrary("routes");

    const request = {
      origin: STORE.address,
      destination,
      travelMode: "DRIVING",
      routingPreference: "TRAFFIC_AWARE",
      region: "TW",
      language: "zh-TW",
      units: "METRIC",
      fields: ["distanceMeters", "durationMillis"]
    };

    const { routes } = await Route.computeRoutes(request);

    if (!routes || routes.length === 0) {
      throw new Error("找不到可行駛的路線，請確認地址是否完整。");
    }

    const route = routes[0];
    const distanceKm = route.distanceMeters / 1000;
    const durationMin = Math.max(1, Math.round(route.durationMillis / 60000));

    renderResult({
      destination,
      distanceKm,
      durationMin
    });
  } catch (error) {
    console.error(error);
    let msg = "無法完成距離查詢。請確認地址是否正確，或稍後再試。";

    const raw = String(error?.message || "");
    if (raw.includes("API") || raw.includes("REQUEST_DENIED")) {
      msg = "Google Maps API 尚未正確設定。請確認 API Key、Maps JavaScript API 與 Routes API 都已啟用。";
    } else if (raw) {
      msg = raw;
    }
    showError(msg);
  } finally {
    setLoading(false);
  }
});

function getRule(distanceKm) {
  return DELIVERY_RULES.find(rule => distanceKm <= rule.maxKm)
    || DELIVERY_RULES[DELIVERY_RULES.length - 1];
}

function renderResult({ destination, distanceKm, durationMin }) {
  const rule = getRule(distanceKm);
  const kmText = `${distanceKm.toFixed(1)} km`;

  if (rule.minOrder) {
    resultEl.innerHTML = `
      <div class="result-head">
        <div class="status-icon">✅</div>
        <h2 class="status-title">此地址可外送</h2>
        <p class="status-desc">已依實際開車路線計算外送條件。</p>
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

      <div class="price-box ok">
        <small>本區最低外送金額</small>
        <strong>NT$ ${rule.minOrder}</strong>
      </div>

      <div class="destination-box">📍 ${escapeHtml(destination)}</div>

      <button class="secondary" type="button" onclick="copyResult('${escapeJs(destination)}', '${escapeJs(kmText)}', '${rule.minOrder}')">
        複製外送資訊
      </button>
    `;
  } else if (rule.consult) {
    resultEl.innerHTML = `
      <div class="result-head">
        <div class="status-icon">🟡</div>
        <h2 class="status-title">超出一般外送條件</h2>
        <p class="status-desc">
          這個地址目前超出一般配送範圍，但若當日剛好有配送車順路，仍有機會協助配送。
        </p>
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

      <div class="price-box warn">
        <small>配送方式</small>
        <strong style="font-size:21px">請詢問客服是否順路</strong>
      </div>

      <div class="destination-box">📍 ${escapeHtml(destination)}</div>

      <button class="line-btn" type="button" onclick="contactSupport('${escapeJs(destination)}', '${escapeJs(kmText)}')">
        💬 詢問客服是否順路配送
      </button>
    `;
  } else {
    resultEl.innerHTML = `
      <div class="result-head">
        <div class="status-icon">🚚</div>
        <h2 class="status-title">目前超出一般配送範圍</h2>
        <p class="status-desc">
          距離較遠，仍可詢問客服是否剛好有同方向的大量訂單或順路配送安排。
        </p>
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

      <div class="price-box danger">
        <small>一般外送</small>
        <strong style="font-size:21px">超出範圍</strong>
      </div>

      <div class="destination-box">📍 ${escapeHtml(destination)}</div>

      <button class="line-btn" type="button" onclick="contactSupport('${escapeJs(destination)}', '${escapeJs(kmText)}')">
        💬 詢問客服是否可協助配送
      </button>
    `;
  }

  resultEl.classList.remove("hidden");
  resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderRules() {
  ruleListEl.innerHTML = DELIVERY_RULES
    .filter(rule => rule.maxKm !== Infinity || rule.unavailable)
    .map(rule => {
      let value = "";
      if (rule.minOrder) value = `滿 NT$ ${rule.minOrder} 可外送`;
      else if (rule.consult) value = "詢問客服是否順路";
      else value = "超出一般配送範圍";
      return `<div class="rule-row"><span>${rule.label}</span><strong>${value}</strong></div>`;
    }).join("");
}

function setLoading(isLoading) {
  loadingEl.classList.toggle("hidden", !isLoading);
  checkBtn.disabled = isLoading;
  checkBtn.textContent = isLoading ? "查詢中…" : "查詢外送條件";
  if (isLoading) resultEl.classList.add("hidden");
}

function showError(message) {
  resultEl.innerHTML = `
    <div class="error">
      <h3>⚠️ 查詢失敗</h3>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
  resultEl.classList.remove("hidden");
}

async function contactSupport(destination, distance) {
  const message =
`您好，我想詢問小野人餐盒外送。

配送地址：${destination}
系統計算距離：約 ${distance}

目前顯示超出一般外送條件，
請問今天是否有順路可以協助配送？謝謝！`;

  try {
    await navigator.clipboard.writeText(message);
    alert("詢問內容已複製！開啟 LINE 後直接貼上即可。");
  } catch (e) {
    console.warn("Clipboard failed", e);
  }
  window.open(SUPPORT_URL, "_blank", "noopener,noreferrer");
}

async function copyResult(destination, distance, minOrder) {
  const message =
`小野人外送查詢
地址：${destination}
距離：約 ${distance}
最低外送金額：NT$ ${minOrder}`;
  try {
    await navigator.clipboard.writeText(message);
    alert("外送資訊已複製！");
  } catch (e) {
    alert(message);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeJs(value) {
  return String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll("'", "\\'")
    .replaceAll("\n", " ");
}

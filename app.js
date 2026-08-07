const $ = (id) => document.getElementById(id);

const form = $("deliveryForm");
const destinationInput = $("destination");
const resultEl = $("result");
const loadingEl = $("loading");
const checkBtn = $("checkBtn");
const autocompleteHint = $("autocompleteHint");

$("storeName").textContent = CONFIG.store.name;
$("storeAddress").textContent = CONFIG.store.address;
$("footerBrand").textContent = CONFIG.store.name;
$("phoneBtn").href = `tel:${CONFIG.store.phone.replace(/[^0-9+]/g, "")}`;

renderRules();
setupAutocomplete();

$("clearBtn").addEventListener("click", () => {
  destinationInput.value = "";
  destinationInput.focus();
  resultEl.classList.add("hidden");
});

$("supportGeneralBtn").addEventListener("click", () => {
  openSupport("您好，我想詢問小野人餐盒的外送／大量訂餐服務，請問可以協助我嗎？");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const destination = destinationInput.value.trim();
  if (!destination) {
    showError("請先輸入送達地址。");
    return;
  }

  setLoading(true);

  try {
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

    if (/API|REQUEST_DENIED|ApiNotActivated|RefererNotAllowed|InvalidKey/i.test(message)) {
      message = "Google Maps API 設定尚未完成，請確認 API Key、Maps JavaScript API、Routes API 與 Places API。";
    }

    showError(message);
  } finally {
    setLoading(false);
  }
});

async function setupAutocomplete() {
  try {
    await google.maps.importLibrary("places");

    // 新版 PlaceAutocompleteElement
    if (google.maps.places?.PlaceAutocompleteElement) {
      const autocomplete = new google.maps.places.PlaceAutocompleteElement({
        includedRegionCodes: [CONFIG.autocomplete.country.toUpperCase()]
      });

      // 不直接把 web component 放進版面，避免改變既有 UI。
      // 改以傳統 Autocomplete 不可用時顯示提示。
      autocompleteHint.textContent = "已啟用 Google 地址輔助，輸入完整地址即可查詢。";
      autocompleteHint.classList.remove("hidden");
      return;
    }

    autocompleteHint.textContent = "Google 地址服務已啟用，請輸入完整地址。";
    autocompleteHint.classList.remove("hidden");
  } catch (err) {
    console.warn("Places autocomplete unavailable:", err);
  }
}

function findRule(distanceKm) {
  return (
    CONFIG.deliveryRules.find((rule) => distanceKm <= rule.maxKm) ||
    CONFIG.deliveryRules[CONFIG.deliveryRules.length - 1]
  );
}

function renderResult({ destination, distanceKm, durationMin, rule }) {
  const kmText = `${distanceKm.toFixed(CONFIG.distanceDecimals)} km`;

  let title = "";
  let desc = "";
  let actionHtml = "";

  if (rule.minOrder) {
    title = "✅ 此地址可外送";
    desc = "已依實際開車路線計算您的外送條件。";

    actionHtml = `
      <div class="price-box success-box">
        <small>本區最低外送金額</small>
        <strong>NT$ ${formatMoney(rule.minOrder)}</strong>
      </div>
      ${
        CONFIG.orderUrl
          ? `<a class="primary action-link" href="${escapeAttr(CONFIG.orderUrl)}" target="_blank" rel="noopener">🍱 立即點餐</a>`
          : ""
      }
    `;
  } else if (rule.consult) {
    title = "🟡 可詢問順路配送";
    desc = "這個地址超出一般外送門檻，但若當日剛好有同方向配送，仍有機會協助送達。";

    actionHtml = `
      <div class="price-box consult-box">
        <small>配送方式</small>
        <strong>詢問客服是否順路</strong>
      </div>
      <button class="line-btn" id="askSupportBtn" type="button">💬 詢問客服是否順路配送</button>
    `;
  } else {
    title = "🚚 超出一般配送範圍";
    desc = "距離較遠，但大量訂餐或當日剛好有同方向配送時，仍可詢問客服協助安排。";

    actionHtml = `
      <div class="price-box outside-box">
        <small>一般外送</small>
        <strong>超出範圍</strong>
      </div>
      <button class="line-btn" id="askSupportBtn" type="button">💬 詢問客服是否可協助配送</button>
    `;
  }

  resultEl.innerHTML = `
    <div class="result-head">
      <div class="status-icon">${title.split(" ")[0]}</div>
      <h2>${title.substring(title.indexOf(" ") + 1)}</h2>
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
      ? `最低外送金額 NT$ ${rule.minOrder}`
      : rule.consult
      ? "需詢問客服是否順路配送"
      : "超出一般配送範圍";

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
      const msg =
`您好，我想詢問小野人餐盒外送。

配送地址：${destination}
系統計算距離：約 ${kmText}
預估車程：約 ${durationMin} 分鐘

目前系統顯示「${rule.consult ? "可詢問順路配送" : "超出一般配送範圍"}」，
請問今天是否有順路或其他方式可以協助配送？謝謝！`;

      openSupport(msg);
    });
  }

  resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderRules() {
  $("ruleList").innerHTML = CONFIG.deliveryRules
    .map((rule) => {
      let text;
      if (rule.minOrder) text = `滿 NT$ ${formatMoney(rule.minOrder)} 可外送`;
      else if (rule.consult) text = "詢問客服是否順路";
      else text = "超出一般配送範圍";

      return `
        <div class="rule-row">
          <span>${escapeHtml(rule.label)}</span>
          <strong>${escapeHtml(text)}</strong>
        </div>
      `;
    })
    .join("");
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
  if (active) resultEl.classList.add("hidden");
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

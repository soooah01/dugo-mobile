const products = [
  {
    id: "key-tray",
    name: "열쇠 트레이",
    place: "현관 선반",
    object: "열쇠",
    width: 14,
    depth: 9,
    condition: "내부 12 × 7 cm",
    description: "외출할 때 열쇠를 한 손으로 집어요.",
    price: 16000,
  },
  {
    id: "phone-stand",
    name: "스마트폰 거치대",
    place: "책상",
    object: "스마트폰",
    width: 9,
    depth: 10,
    condition: "케이스 포함 두께 13 mm 이하",
    description: "책상 한쪽에 휴대폰을 세워 둬요.",
    price: 22000,
  },
  {
    id: "glasses-mat",
    name: "안경 매트",
    place: "협탁",
    object: "안경",
    width: 18,
    depth: 9,
    condition: "안경을 올리는 면 16 × 7 cm",
    description: "잠들기 전 안경을 내려놓고 아침에 바로 집어요.",
    price: 18000,
  },
];

const shippingFee = 3000;
const orderNumber = "DUGO-DEMO-01";
const demoAddress = "테스트 주소 · 101호";
const number = new Intl.NumberFormat("ko-KR");
const root = document.querySelector("#screen");
const labels = {
  home: "생활 수납 소품",
  browse: "상품 탐색·비교",
  detail: "상품 상세",
  checkout: "주문·결제",
  complete: "결제 완료",
};
const initial = { screen: "home", filter: null, productId: null, space: null };
const money = value => `<span class="number">${number.format(value)}</span>원`;
const size = product => `<span class="number">${product.width} × ${product.depth} cm</span>`;

let state = history.state?.dugo ?? initial;
history.replaceState({ dugo: state }, "");

function header(screen) {
  const hasBack = ["browse", "detail", "checkout"].includes(screen);
  return `
    <header class="header${hasBack ? " with-back" : ""}">
      ${hasBack ? '<button class="icon-button" type="button" data-action="back" aria-label="뒤로 가기"><img class="arrow-icon" src="./assets/arrow-left.png" width="24" height="24" alt=""></button>' : ""}
      <img class="logo" src="./assets/dugo-logo.png" width="557" height="312" alt="두고 DUGO">
      <p class="header-label">${labels[screen]}</p>
    </header>`;
}

function productImage(product, placement = "list") {
  const descriptions = {
    "key-tray": "현관 선반의 갈색 트레이에 담긴 열쇠",
    "phone-stand": "나무 거치대에 세워 둔 스마트폰",
    "glasses-mat": "협탁 위 갈색 매트에 놓인 안경",
  };
  const detail = placement === "detail";
  const home = placement === "home";
  const filename = home ? `${product.id}-home` : product.id;
  const dimensions = home ? 'width="392" height="392"' : 'width="548" height="274"';
  return `<img class="product-photo${detail ? " detail-photo" : ""}" src="./assets/${filename}.webp" alt="${detail ? descriptions[product.id] : ""}" ${dimensions}>`;
}

function home() {
  const productTiles = products.map(product => `
    <li>
      <button class="tile" type="button" data-action="product" data-id="${product.id}">
        ${productImage(product, "home")}
        <span class="tile-name">${product.name}</span>
        <span class="small">${product.place}</span>
      </button>
    </li>`).join("");

  function filterSection(title, dimension) {
    const heading = dimension === "place" ? "find-place" : "find-object";
    const buttons = products.map(product => `
      <button class="button secondary" type="button" data-action="filter"
        data-dimension="${dimension}" data-id="${product.id}">${product[dimension]}</button>`).join("");
    return `<section class="section" aria-labelledby="${heading}">
      <h2 id="${heading}">${title}</h2>
      <div class="filter-options">${buttons}</div>
    </section>`;
  }

  return `
    <section class="banner" aria-labelledby="page-title">
      <h1 id="page-title">툭 두고, 바로 집고</h1>
      <p class="hint">늘 내려놓던 곳에 작은 수납을 만들어요.</p>
    </section>
    <section class="section" aria-labelledby="home-products">
      <h2 id="home-products">매일 쓰는 정리 소품</h2>
      <ul class="home-products">${productTiles}</ul>
    </section>
    ${filterSection("놓을 장소로 찾기", "place")}
    ${filterSection("정리할 물건으로 찾기", "object")}
    <button class="button primary" type="button" data-action="browse">전체 상품 보기</button>`;
}

function fitMessage(product) {
  if (!state.space) return "치수 미확인";
  return product.width <= state.space.width && product.depth <= state.space.depth
    ? "입력한 공간에 배치 가능"
    : "입력한 공간보다 크기가 커요";
}

function browse() {
  const items = state.filter ? products.filter(p => p.id === state.filter.id) : products;
  const filtered = items[0];
  const filterLabel = state.filter
    ? `${state.filter.dimension === "place" ? "장소" : "물건"} · ${filtered[state.filter.dimension]}`
    : "전체 상품";
  const status = state.space ? "제품별 배치 가능 여부를 확인하세요." : "치수 미확인";

  return `
    <div class="section">
      <h1 class="screen-title" id="page-title">내 자리에 맞는 소품</h1>
      <p class="filter-label">${filterLabel}</p>
      <button class="button secondary compact" type="button" data-action="reset">전체 상품</button>
    </div>
    <section class="panel" aria-labelledby="compare-title">
      <h2 id="compare-title">배치 공간 비교</h2>
      <p class="hint">기존 물건을 옮기지 않고 쓸 공간을 재요.</p>
      <form class="dimension-form" id="space-form">
        <div class="dimensions">
          <label class="field">가로 · cm
            <input name="width" type="number" min=".1" step="any" inputmode="decimal"
              value="${state.space?.width ?? ""}" required>
          </label>
          <label class="field">깊이 · cm
            <input name="depth" type="number" min=".1" step="any" inputmode="decimal"
              value="${state.space?.depth ?? ""}" required>
          </label>
        </div>
        <button class="button secondary" type="submit">입력 치수로 비교</button>
        <button class="button secondary" type="button" data-action="example">예시 치수 20 × 16 cm로 비교</button>
      </form>
      <p class="form-status" id="space-status" tabindex="-1" role="status">${status}</p>
    </section>
    <section class="section" aria-labelledby="result-title">
      <h2 id="result-title">상품 ${items.length}개</h2>
      <ul class="result-list">
        ${items.map(product => `<li>
          <button class="tile result-tile" type="button" data-action="product" data-id="${product.id}">
            ${productImage(product)}
            <span>
              <span class="tile-name">${product.name} · ${money(product.price)}</span>
              <span class="small">${product.place} · 외부 ${size(product)}</span>
              ${state.space ? `<span class="small fit">${fitMessage(product)}</span>` : ""}
            </span>
          </button>
        </li>`).join("")}
      </ul>
      <p class="small">가격과 치수는 예시예요.</p>
    </section>`;
}

function detail(product) {
  return `
    ${productImage(product, "detail")}
    <section class="detail-heading" aria-labelledby="page-title">
      <p class="small">${product.place}</p>
      <h1 class="screen-title" id="page-title">${product.name}</h1>
      <p class="price">${money(product.price)}</p>
    </section>
    <section class="panel" aria-labelledby="condition-title">
      <h2 id="condition-title">놓을 공간과 사용 조건</h2>
      <p class="condition">${size(product)}</p>
      <p class="hint">${product.condition}</p>
      <p class="form-status">${fitMessage(product)}</p>
      <p class="hint">${product.description}</p>
    </section>
    <section class="panel" aria-label="옵션과 배송비">
      <p class="condition">기본 옵션 · 수량 1개</p>
      <p class="hint">배송비 ${money(shippingFee)} · 예시</p>
    </section>
    <button class="button primary" type="button" data-action="checkout">바로 구매</button>`;
}

function checkout(product) {
  return `
    <section class="panel" aria-labelledby="page-title">
      <p class="small">주문 상품 · 1개</p>
      <h1 class="screen-title" id="page-title">${product.name}</h1>
    </section>
    <section class="section" aria-labelledby="shipping-title">
      <h2 id="shipping-title">배송 정보</h2>
      <div class="shipping-fields">
        <label class="field">받는 사람 <input value="두고 테스트" readonly></label>
        <label class="field">연락처 <input class="number" value="010-0000-0000" readonly></label>
        <label class="field">배송지 <input value="${demoAddress}" readonly></label>
      </div>
    </section>
    <section class="panel" aria-label="결제 수단">
      <p class="small">결제 수단</p>
      <p class="condition">테스트 카드</p>
    </section>
    <section class="panel" aria-label="결제 금액">
      <dl class="price-list">
        <div><dt>상품 금액</dt><dd>${money(product.price)}</dd></div>
        <div><dt>배송비</dt><dd>${money(shippingFee)}</dd></div>
        <div class="total"><dt>최종 결제 금액</dt><dd>${money(product.price + shippingFee)}</dd></div>
      </dl>
    </section>
    <button class="button primary" type="button" data-action="pay">모의 결제하기</button>
    <p class="small">예시 배송 정보로 진행돼요.</p>`;
}

function complete(product) {
  return `
    <section class="banner" aria-labelledby="page-title">
      <h1 id="page-title">결제가 완료됐어요</h1>
      <p class="hint">모의 주문이 접수됐어요.</p>
    </section>
    <section class="panel" aria-labelledby="receipt-title">
      <h2 id="receipt-title">주문 내역</h2>
      <dl class="price-list">
        <div><dt>주문번호</dt><dd class="number">${orderNumber}</dd></div>
        <div><dt class="condition">${product.name}</dt><dd></dd></div>
        <div><dt>결제 금액</dt><dd>${money(product.price + shippingFee)}</dd></div>
      </dl>
    </section>
    <section class="panel" aria-labelledby="delivery-title">
      <h2 id="delivery-title">배송 안내</h2>
      <p class="hint">${demoAddress}</p>
    </section>
    <button class="button primary" type="button" data-action="home">홈으로 돌아가기</button>`;
}

function render(focusScreen = false) {
  const product = products.find(item => item.id === state.productId);
  let body;
  switch (state.screen) {
    case "browse": body = browse(); break;
    case "detail": body = detail(product); break;
    case "checkout": body = checkout(product); break;
    case "complete": body = complete(product); break;
    default: body = home();
  }
  root.innerHTML = header(state.screen) + body;
  document.title = `두고 · ${labels[state.screen]}`;
  if (focusScreen) {
    root.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }
}

function navigate(screen, changes = {}) {
  state = { ...state, ...changes, screen };
  const hash = screen === "home" ? "" : `#${screen}`;
  history.pushState({ dugo: state }, "", location.pathname + hash);
  render(true);
}

function updateBrowse(changes, focusId) {
  state = { ...state, ...changes };
  history.replaceState({ dugo: state }, "");
  render();
  document.querySelector(focusId)?.focus();
}

root.addEventListener("click", event => {
  const trigger = event.target.closest("button[data-action]");
  if (!trigger) return;
  const { action, dimension, id } = trigger.dataset;
  switch (action) {
    case "home": navigate("home", initial); break;
    case "back": history.back(); break;
    case "browse": navigate("browse", { filter: null, space: null }); break;
    case "filter": navigate("browse", { filter: { dimension, id }, space: null }); break;
    case "reset": updateBrowse({ filter: null, space: null }, '[data-action="reset"]'); break;
    case "example": updateBrowse({ space: { width: 20, depth: 16 } }, "#space-status"); break;
    case "product": navigate("detail", { productId: id }); break;
    case "checkout": navigate("checkout"); break;
    case "pay": navigate("complete"); break;
  }
});

root.addEventListener("submit", event => {
  if (event.target.id !== "space-form") return;
  event.preventDefault();
  const width = event.target.elements.width.valueAsNumber;
  const depth = event.target.elements.depth.valueAsNumber;
  if (!(Number.isFinite(width) && Number.isFinite(depth) && width > 0 && depth > 0)) return;
  updateBrowse({ space: { width, depth } }, "#space-status");
});

window.addEventListener("popstate", event => {
  state = event.state?.dugo ?? initial;
  render(true);
});

render();

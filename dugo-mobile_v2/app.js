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

const root = document.querySelector('#screen');
const formatter = new Intl.NumberFormat('ko-KR');
const imageDescriptions = {
  'key-tray': '현관 선반의 갈색 트레이에 담긴 열쇠',
  'phone-stand': '나무 거치대에 세워 둔 스마트폰',
  'glasses-mat': '협탁 위 갈색 매트에 놓인 안경',
};

function findProduct(id) {
  return products.find(product => product.id === id);
}

function validSpace(width, depth) {
  return Number.isFinite(width) && Number.isFinite(depth) && width > 0 && depth > 0;
}

function readState() {
  const params = new URLSearchParams(location.search);
  const comparison = new URLSearchParams(location.hash.slice(1));
  // The current comparison replaces the previous values carried in the URL.
  const dimensions = comparison.has('width') ? comparison : params;
  const width = Number(dimensions.get('width'));
  const depth = Number(dimensions.get('depth'));
  const dimension = params.get('by');
  const filter = ['place', 'object'].includes(dimension) && findProduct(params.get('filter'));
  return {
    product: findProduct(params.get('product')) ?? products[0],
    fromHome: params.get('from') === 'home',
    filter: filter ? { dimension, product: filter } : null,
    space: validSpace(width, depth) ? { width, depth } : null,
  };
}

function pageLink(filename, { product, filter, space, fromHome } = {}) {
  const params = new URLSearchParams();
  if (product) params.set('product', product.id);
  if (filter) {
    params.set('by', filter.dimension);
    params.set('filter', filter.product.id);
  }
  if (space) {
    params.set('width', space.width);
    params.set('depth', space.depth);
  }
  if (fromHome) params.set('from', 'home');
  return './' + filename + (params.size ? '?' + params.toString() : '');
}

function fitMessage(product, space) {
  if (!space) return '치수 미확인';
  return product.width <= space.width && product.depth <= space.depth
    ? '입력한 공간에 배치 가능'
    : '입력한 공간보다 크기가 커요';
}

function setValues(parent, values) {
  for (const node of parent.querySelectorAll('[data-value]')) {
    node.textContent = values[node.dataset.value];
  }
}

function productValues(product, space) {
  return {
    name: product.name,
    place: product.place,
    price: formatter.format(product.price),
    size: product.width + ' × ' + product.depth + ' cm',
    fit: fitMessage(product, space),
    condition: product.condition,
    description: product.description,
    shipping: formatter.format(shippingFee),
    total: formatter.format(product.price + shippingFee),
  };
}

function showHome() {
  for (const card of root.querySelectorAll('[data-product]')) {
    setValues(card, productValues(findProduct(card.dataset.product)));
  }
  for (const link of root.querySelectorAll('[data-filter]')) {
    link.textContent = findProduct(link.dataset.filter)[link.dataset.dimension];
  }
}

function startBrowse(state) {
  const form = root.querySelector('#space-form');
  const status = root.querySelector('#space-status');
  const filterLabel = root.querySelector('.filter-label');
  const resultTitle = root.querySelector('#result-title');
  const cards = [...root.querySelectorAll('[data-product]')];

  function update() {
    filterLabel.textContent = state.filter
      ? (state.filter.dimension === 'place' ? '장소' : '물건') + ' · ' + state.filter.product[state.filter.dimension]
      : '전체 상품';
    form.elements.width.value = state.space?.width ?? '';
    form.elements.depth.value = state.space?.depth ?? '';
    status.textContent = state.space ? '제품별 배치 가능 여부를 확인하세요.' : '치수 미확인';

    for (const card of cards) {
      const product = findProduct(card.dataset.product);
      const values = productValues(product, state.space);
      setValues(card, values);
      card.hidden = Boolean(state.filter && state.filter.product !== product);
      const fit = card.querySelector('.fit');
      fit.hidden = !state.space;
      fit.textContent = state.space ? values.fit : '';
      card.querySelector('a').href = pageLink('detail.html', { ...state, product });
    }
    resultTitle.textContent = '상품 ' + cards.filter(card => !card.hidden).length + '개';
  }

  function compare(width, depth) {
    if (!validSpace(width, depth)) return;
    state.space = { width, depth };
    const dimensions = new URLSearchParams(state.space);
    history.replaceState(null, '', '#' + dimensions.toString());
    update();
    status.focus();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    compare(form.elements.width.valueAsNumber, form.elements.depth.valueAsNumber);
  });
  root.querySelector('[data-action="example"]').addEventListener('click', () => compare(20, 16));
  const reset = root.querySelector('[data-action="reset"]');
  reset.addEventListener('click', () => {
    state.filter = null;
    state.space = null;
    history.replaceState(null, '', './browse.html');
    update();
    reset.focus();
  });
  update();
}

function showProduct(state, page) {
  const { product, fromHome, filter, space } = state;
  const image = root.querySelector('[data-product-image]');
  if (image) {
    image.src = './assets/' + product.id + '.webp';
    image.alt = imageDescriptions[product.id];
  }
  setValues(root, productValues(product, space));
  const forward = root.querySelector('[data-forward]');
  if (forward) forward.href = pageLink(forward.dataset.forward, state);
  const back = root.querySelector('[data-back]');
  if (page === 'checkout') back.href = pageLink('detail.html', state);
  if (page === 'detail') back.href = fromHome ? './index.html' : pageLink('browse.html', { filter, space });
}

const page = root.dataset.page;
if (page === 'browse') {
  startBrowse(readState());
} else if (page) {
  showProduct(readState(), page);
} else {
  showHome();
}

const products = [
  {
    id: "key-tray",
    name: "차키·열쇠 트레이",
    place: "현관 선반",
    object: "열쇠",
    width: 15,
    depth: 9,
    condition: "차키와 열쇠를 나란히 놓기 좋은 낮은 트레이",
    description: "외출할 때 열쇠를 한 손으로 집어요.",
    price: 16000,
  },
  {
    id: "phone-stand",
    name: "스마트폰 거치대",
    place: "책상",
    object: "스마트폰",
    width: 8.5,
    depth: 9,
    condition: "받침 가운데 홈으로 충전선을 연결할 수 있어요.",
    description: "책상 한쪽에 휴대폰을 세워 둬요.",
    price: 22000,
  },
  {
    id: "glasses-mat",
    name: "안경 매트",
    place: "협탁",
    object: "안경",
    width: 18,
    depth: 8,
    condition: "접은 안경을 올려두는 낮은 받침",
    description: "잠들기 전 안경을 내려놓고 아침에 바로 집어요.",
    price: 18000,
  },
  {
    id: "jewelry-tray",
    name: "블루 체크 액세서리 트레이",
    place: "화장대",
    object: "액세서리",
    width: 11,
    depth: 8,
    condition: "귀걸이를 따로 담을 수 있는 오목한 칸",
    description: "반지와 목걸이, 귀걸이를 한곳에 두어요.",
    price: 19000,
  },
  {
    id: "jewelry-tray-round",
    name: "원형 액세서리 트레이",
    place: "화장대",
    object: "액세서리",
    width: 10,
    depth: 10,
    condition: "지름 10 cm · 가운데 기둥에 반지를 걸 수 있어요.",
    description: "반지는 기둥에, 귀걸이와 목걸이는 트레이에 놓아요.",
    price: 19000,
  },
  {
    id: "tomorrow-pocket",
    name: "내일 챙김 포켓",
    place: "현관 선반",
    object: "봉투·수첩",
    width: 18,
    depth: 7,
    condition: "봉투와 작은 수첩을 세워 두는 포켓",
    description: "다음 날 챙길 물건을 현관 선반에 미리 모아 두어요.",
    price: 28000,
  },
];

const shippingFee = 3000;

const root = document.querySelector('#screen');
const formatter = new Intl.NumberFormat('ko-KR');
const imageDescriptions = {
  'key-tray': '차키와 열쇠를 담은 더스티 블루 트레이',
  'phone-stand': '살구색 받침의 도자기 거치대에 세운 스마트폰',
  'glasses-mat': '블루 테두리의 받침에 놓인 브라운 안경',
  'jewelry-tray': '반지와 목걸이가 담긴 블루 체크 액세서리 트레이',
  'jewelry-tray-round': '반지 기둥과 귀걸이가 있는 블루 원형 액세서리 트레이',
  'tomorrow-pocket': '봉투와 수첩을 꽂아 둔 크림색 내일 챙김 포켓',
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
    previewProduct: findProduct(comparison.get('preview') ?? params.get('preview')) ?? null,
  };
}

function pageLink(filename, { product, filter, space, fromHome, previewProduct } = {}) {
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
  if (previewProduct) params.set('preview', previewProduct.id);
  return './' + filename + (params.size ? '?' + params.toString() : '');
}

function saveComparison(state) {
  const params = new URLSearchParams(state.space ?? {});
  // An empty value closes a preview previously restored from the URL query.
  params.set('preview', state.previewProduct?.id ?? '');
  history.replaceState(null, '', '#' + params.toString());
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
  const refreshPlacement = setupPlacement(cards, form, state);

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
      const dimension = state.filter?.dimension;
      card.hidden = Boolean(dimension && product[dimension] !== state.filter.product[dimension]);
      const fit = card.querySelector('.fit');
      fit.hidden = !state.space;
      fit.textContent = state.space ? values.fit : '';
      card.querySelector('a').href = pageLink('detail.html', {
        ...state,
        product,
        previewProduct: state.space ? product : null,
      });
    }
    resultTitle.textContent = '상품 ' + cards.filter(card => !card.hidden).length + '개';
    refreshPlacement();
  }

  function compare(width, depth) {
    if (!validSpace(width, depth)) return;
    state.space = { width, depth };
    saveComparison(state);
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
    state.previewProduct = null;
    history.replaceState(null, '', './browse.html');
    update();
    reset.focus();
  });
  update();
}

function showProduct(state, page) {
  const { product, fromHome, filter, space, previewProduct } = state;
  const image = root.querySelector('[data-product-image]');
  if (image) {
    image.src = './assets/products/' + product.id + '.png';
    image.alt = imageDescriptions[product.id];
  }
  setValues(root, productValues(product, space));
  const forward = root.querySelector('[data-forward]');
  if (forward) forward.href = pageLink(forward.dataset.forward, state);
  const back = root.querySelector('[data-back]');
  if (page === 'checkout') back.href = pageLink('detail.html', state);
  if (page === 'detail') {
    back.href = fromHome ? './index.html' : pageLink('browse.html', { filter, space, previewProduct });
  }
}

const page = root.dataset.page;
if (page === 'browse') {
  startBrowse(readState());
} else if (page) {
  showProduct(readState(), page);
} else {
  showHome();
}

function setupPlacement(cards, form, state) {
  const template = root.querySelector('#placement-template');
  if (!template) return () => {};

  const panel = template.content.querySelector('.placement-preview').cloneNode(true);
  const title = panel.querySelector('[data-placement-title]');
  const sizes = panel.querySelector('[data-placement-sizes]');
  const diagram = panel.querySelector('[data-placement-diagram]');
  const result = panel.querySelector('[data-placement-result]');
  const detail = panel.querySelector('[data-placement-detail]');
  const measurement = new Intl.NumberFormat('ko-KR', { maximumSignificantDigits: 10 });
  const cm = value => measurement.format(value) + 'cm';

  root.append(panel);

  const toggles = cards.map(card => {
    const product = findProduct(card.dataset.product);
    const button = template.content.querySelector('.placement-toggle').cloneNode(true);
    button.setAttribute('aria-label', product.name + ' 내 공간에 놓아보기');
    card.append(button);

    button.addEventListener('click', () => {
      state.previewProduct = state.previewProduct === product ? null : product;
      saveComparison(state);
      refresh();
    });

    return { card, product, button };
  });

  function refresh() {
    const selected = toggles.find(({ card, product }) =>
      !card.hidden && product === state.previewProduct
    );
    for (const toggle of toggles) {
      toggle.button.setAttribute('aria-expanded', String(toggle === selected));
    }
    panel.hidden = !selected;
    if (!selected) return;

    const { card, product } = selected;
    if (panel.parentElement !== card) card.append(panel);
    const { space } = state;
    title.textContent = '내 공간에 놓아보기 · ' + product.name;
    detail.href = pageLink('detail.html', { ...state, product });
    diagram.hidden = !space;
    sizes.textContent = '제품 ' + cm(product.width) + ' × ' + cm(product.depth);

    if (!space) {
      panel.dataset.overflow = 'false';
      result.textContent = '가로와 깊이를 입력하면 배치도를 볼 수 있어요.';
      return;
    }

    sizes.textContent = '내 공간 ' + cm(space.width) + ' × ' + cm(space.depth) +
      ' · ' + sizes.textContent;

    const width = Math.max(space.width, product.width);
    const depth = Math.max(space.depth, product.depth);
    const scale = 88 / Math.max(width, depth);
    const styles = {
      'diagram-left': (100 - width * scale) / 2,
      'diagram-top': (100 - depth * scale) / 2,
      'space-width': space.width * scale,
      'space-depth': space.depth * scale,
      'product-width': product.width * scale,
      'product-depth': product.depth * scale,
      'inside-width': Math.min(space.width / product.width, 1) * 100,
      'inside-depth': Math.min(space.depth / product.depth, 1) * 100,
    };

    for (const [name, value] of Object.entries(styles)) {
      diagram.style.setProperty('--' + name, value + '%');
    }

    const freeWidth = space.width - product.width;
    const freeDepth = space.depth - product.depth;
    const needed = [
      freeWidth < 0 ? '가로 ' + cm(-freeWidth) : '',
      freeDepth < 0 ? '깊이 ' + cm(-freeDepth) : '',
    ].filter(Boolean);

    panel.dataset.overflow = String(needed.length > 0);
    result.textContent = needed.length
      ? needed.join(' · ') + ' 더 필요해요.'
      : '배치 가능 · 가로 ' + cm(freeWidth) + ' · 깊이 ' + cm(freeDepth) + ' 여유';
  }

  panel.querySelector('[data-placement-edit]').addEventListener('click', () => {
    form.elements.width.focus();
  });

  return refresh;
}

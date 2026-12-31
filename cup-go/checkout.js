// Guest version of Cup & Go. Menu and order validation/snapshot come from
// Thejoeun_PlayGround/projects/cup-and-go-react-native, data/menu.json and scripts/mock-api.mjs.
// This demo has no remote order service, customer accounts, or payment credentials.
export const menu = [
  {
    "id": "espresso",
    "name": "클래식 에스프레소",
    "englishName": "Classic Espresso",
    "category": "coffee",
    "description": "깊고 진한 초콜릿 향과 고소한 여운이 남는 시그니처 에스프레소.",
    "price": 3800,
    "emoji": "☕",
    "background": "#E9D6C4",
    "badge": "BEST"
  },
  {
    "id": "latte",
    "name": "바닐라 빈 라떼",
    "englishName": "Vanilla Bean Latte",
    "category": "coffee",
    "description": "마다가스카르 바닐라와 부드러운 우유가 어우러진 달콤한 라떼.",
    "price": 5200,
    "emoji": "🥛",
    "background": "#F2E6D2",
    "badge": "POPULAR"
  },
  {
    "id": "americano",
    "name": "아이스 아메리카노",
    "englishName": "Iced Americano",
    "category": "coffee",
    "description": "산뜻한 산미와 균형 잡힌 바디감, 매일 마시기 좋은 커피.",
    "price": 4200,
    "emoji": "🧊",
    "background": "#DCE6EA",
    "badge": null
  },
  {
    "id": "matcha",
    "name": "제주 말차 라떼",
    "englishName": "Jeju Matcha Latte",
    "category": "noncoffee",
    "description": "진한 제주 말차와 고소한 우유의 깔끔한 조화.",
    "price": 5800,
    "emoji": "🍵",
    "background": "#DBE8D6",
    "badge": "NEW"
  },
  {
    "id": "lemonade",
    "name": "레몬 스파클링",
    "englishName": "Lemon Sparkling",
    "category": "noncoffee",
    "description": "생레몬의 상큼함을 톡톡 터지는 탄산에 담았어요.",
    "price": 5500,
    "emoji": "🍋",
    "background": "#F5E8B9",
    "badge": null
  },
  {
    "id": "croissant",
    "name": "버터 크루아상",
    "englishName": "Butter Croissant",
    "category": "bakery",
    "description": "겹겹이 결이 살아 있는 프랑스산 버터 크루아상.",
    "price": 3900,
    "emoji": "🥐",
    "background": "#F0DEC7",
    "badge": "BEST"
  },
  {
    "id": "cookie",
    "name": "초코칩 쿠키",
    "englishName": "Chocolate Chip Cookie",
    "category": "bakery",
    "description": "진한 다크초콜릿과 브라운 버터를 넣은 꾸덕한 쿠키.",
    "price": 3200,
    "emoji": "🍪",
    "background": "#EAD6C4",
    "badge": null
  }
];
export const byId = new Map(menu.map(x => [x.id,x]));
export const methods = {card:'신용·체크카드', kakao:'카카오페이', naver:'네이버페이'};
export const states = {demo_placed:'접수', preparing:'제조 중', ready:'픽업 준비', completed:'완료', cancelled:'취소'};
export const next = {demo_placed:'preparing',preparing:'ready',ready:'completed'};
export const reasons = ['재료 소진', '매장 사정', '고객 요청'];
const MAX_QUANTITY = 20;
const MAX_ITEMS = 30;
const PAYMENT_METHODS = new Set(['card','kakao','naver']);

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function validateItems(items, menuById) {
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_ITEMS) {
    throw new ApiError(422, '한 번의 주문에는 1~30종의 메뉴가 필요해요.');
  }
  const seen = new Set();
  return items.map(line => {
    if (!line || typeof line !== 'object' || typeof line.itemId !== 'string' ||
        !menuById.has(line.itemId) || seen.has(line.itemId)) {
      throw new ApiError(422, '주문 메뉴가 중복됐거나 존재하지 않아요.');
    }
    seen.add(line.itemId);
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_QUANTITY) {
      throw new ApiError(422, '주문 수량은 1~20의 정수여야 해요.');
    }
    return { itemId: line.itemId, quantity: line.quantity };
  });
}

function snapshot(items, menuById) {
  const lines = items.map(line => ({ item: menuById.get(line.itemId), quantity: line.quantity }));
  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0),
  };
}


// 손님이 줄여 부르거나 띄어쓰기 없이 입력하는 이름도 찾습니다.
const aliases = {
  espresso: '커피 에소 에쏘',
  latte: '커피 바라 바닐라라떼',
  americano: '커피 아아 아메',
  matcha: '녹차 말차라떼',
  lemonade: '레몬에이드 에이드 탄산',
  croissant: '빵 크로와상 크로아상',
  cookie: '빵 초코쿠키',
};
const compact = text => text.toLowerCase().replace(/\s+/g, '');
export function filterMenu(items, category, search) {
  const query = compact(search);
  return items.filter(item =>
    (category === 'all' || item.category === category) &&
    [item.name, item.englishName, ...(aliases[item.id] || '').split(' ')]
      .some(word => compact(word).includes(query)));
}

export function empty() { return {cart:[],orders:[],pending:null}; }
export function summary(cart) {
  return snapshot(cart.length ? validateItems(cart, byId) : [], byId);
}
export function quantity(state, itemId, value) {
  if (state.pending) throw new Error('앞선 주문의 결제 결과를 먼저 확인해 주세요.');
  if (!byId.has(itemId) || !Number.isInteger(value) || value < 0 || value > MAX_QUANTITY)
    throw new Error('메뉴마다 최대 20개까지 담을 수 있어요.');
  const cart = state.cart.filter(x => x.itemId !== itemId);
  if (value) {
    const at = state.cart.findIndex(x => x.itemId === itemId);
    cart.splice(at < 0 ? cart.length : at, 0, {itemId,quantity:value});
  }
  return {...state,cart};
}
const signature = items => JSON.stringify([...items].sort((a,b) => a.itemId.localeCompare(b.itemId)));
const uid = () => crypto.randomUUID();
export function settle(state, requestId, method, scenario, expectedAmount) {
  if (!PAYMENT_METHODS.has(method) || !['success','failure','lost'].includes(scenario)
    || typeof requestId!=='string' || !requestId) throw new Error('결제 방법을 다시 선택해 주세요.');
  if (state.pending && state.pending!==requestId) throw new Error('앞선 주문의 결제 결과를 먼저 확인해 주세요.');
  const items=validateItems(state.cart,byId);
  const existing=state.orders.find(o => o.requestId===requestId);
  if (existing) {
    if (signature(existing.items)!==signature(items)) throw new ApiError(409, '같은 요청 ID로 다른 주문을 등록할 수 없어요.');
    return {state:{...state,cart:[],pending:null},order:existing,replayed:true};
  }
  if (scenario==='failure') throw new ApiError(402, '모의 결제가 거절됐어요. 장바구니는 그대로예요.');
  const {subtotal}=snapshot(items,byId);
  if (subtotal!==expectedAmount) throw new ApiError(409, '메뉴 금액이 달라졌어요. 다시 확인해 주세요.');
  const order={id:uid(),requestId,createdAt:Date.now(),items,subtotal,status:'demo_placed',
    payment:{id:uid(),method,amount:subtotal,status:'paid',mode:'simulation'}};
  const lost=scenario==='lost';
  return {state:{orders:[order,...state.orders].slice(0,30),pending:lost?requestId:null,cart:lost?items:[]},
    order, lost};
}

export function advance(state, id, target, reason) {
  if (state.pending) throw new Error('결제 결과를 먼저 확인해 주세요.');
  const old=state.orders.find(o=>o.id===id);
  if (!old || !next[old.status] || (target!==next[old.status] && target!=='cancelled'))
    throw new ApiError(409,'변경할 수 없는 주문 상태예요.');
  const order={...old,status:target};
  if (target==='cancelled') {
    if (!reasons.includes(reason)) throw new Error('취소 사유를 선택해 주세요.');
    order.cancelReason=reason;
    order.payment={...old.payment,status:'refunded',refundId:uid(),refundAmount:old.subtotal,refundedAt:Date.now()};
  }
  return {...state,orders:state.orders.map(o=>o.id===id?order:o)};
}

// Recreate only known item data when restoring a tab. Drop invalid or old-format sessions.
export function restore(json) {
  try {
    const state=JSON.parse(json);
    const uuid=x=>typeof x==='string' && /^[a-f0-9-]{36}$/.test(x);
    if (!Array.isArray(state.cart)||!Array.isArray(state.orders)||state.orders.length>30) return empty();
    summary(state.cart);
    for(const o of state.orders) {
      const p=o.payment;
      if(p.mode!=='simulation'||p.status!==(o.status==='cancelled'?'refunded':'paid')||(o.status==='cancelled'&&!Number.isFinite(p.refundedAt))
        ||!uuid(o.id)||!uuid(o.requestId)||!uuid(p.id)||!PAYMENT_METHODS.has(p.method)
        ||!Number.isFinite(o.createdAt)||!Object.hasOwn(states,o.status)
        ||!o.items.length||summary(o.items).subtotal!==o.subtotal||o.subtotal!==p.amount
        ||(o.status==='cancelled' && (!reasons.includes(o.cancelReason)||!uuid(p.refundId)||p.refundAmount!==o.subtotal))) return empty();
    }
    if(state.pending!==null && !state.orders.some(o=>o.requestId===state.pending && signature(o.items)===signature(state.cart))) return empty();
    return state;
  } catch { return empty(); }
}


import {menu,byId,methods,states,next,reasons,empty,quantity,summary,restore,filterMenu,settle,advance} from './checkout.js?v=b5e64db';

const $=q=>document.querySelector(q);
const cart=$('#cart'), modal=$('#modal'), sheet=$('#sheet'), small=matchMedia('(max-width: 900px)');
const key='cup-go:guest:v1';
const won=n=>n.toLocaleString('ko-KR')+'원';
const time=ts=>new Date(ts).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
const code=id=>id.slice(0,8).toUpperCase();
const image=item=>`<img src="./assets/${item.id}.jpg" width="443" height="443" alt="">`;
const icons={
  add:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',ok:'<path d="m5 12 5 5 9-10"/>',
  bag:'<path d="M4.5 7.5h15l1.3 12a1.7 1.7 0 0 1-1.7 2H4.9a1.7 1.7 0 0 1-1.7-2z"/><path d="M8.5 9V6a3.5 3.5 0 0 1 7 0v3"/>',
  receipt:'<path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6m-6 4h5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  chevron:'<path d="m9 6 6 6-6 6"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h3"/>',
};
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name]}</svg>`;
const closeButton=`<button data-act="close" class="round close" aria-label="닫기">${icon('close')}</button>`;
const emptyArt=`<svg class="art" viewBox="0 0 104 90" aria-hidden="true">
  <ellipse cx="50" cy="80" rx="29" ry="3" fill="#eee9e5" stroke="none"/>
  <g transform="rotate(-10 48 46)" stroke="#422f25" stroke-width="2.8" fill="white">
    <path d="M29 27h38l-5 47a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4Z"/>
    <path d="M29 21l3-8q.5-2 3-2h26q2 0 3 2l3 8" fill="#fff4e1"/>
    <rect x="24" y="19" width="48" height="8" rx="3" fill="#fff4e1"/>
    <path d="m29 39 38 0-3 24H32z" fill="#ef5938"/>
    <path d="M42 49q6 10 12 0" stroke="white" fill="none"/>
  </g>
  <path d="m77 16 3-7m3 14 8-3M17 45l-6-3m6 11-6 2" stroke="#ef5938" stroke-width="3"/></svg>`;
let state=empty(),page='menu',category='all',method='card',scenario='success',busy=false,notice='',tempQty=1,toastId;
try {state=restore(sessionStorage.getItem(key))} catch {}
if(state.pending) method=state.orders[0].payment.method;
function save(nextState){
  state=nextState;
  try {sessionStorage.setItem(key,JSON.stringify(state))} catch {notify('저장 공간이 없어 새로고침하면 주문이 사라질 수 있어요.')}
}
function notify(msg){
  const el=$('#toast'); el.textContent=msg; el.classList.add('on');
  clearTimeout(toastId); toastId=setTimeout(()=>el.classList.remove('on'),2200);
}
function products(){
  const categories={all:'전체',coffee:'커피',noncoffee:'논커피',bakery:'베이커리'};
  $('#categories').innerHTML=Object.entries(categories).map(([id,label])=>
    `<button data-act="filter" data-id="${id}" aria-pressed="${category===id}">${label}</button>`).join('');
  const items=filterMenu(menu,category,$('#query').value);
  const tags={espresso:'인기',matcha:'신메뉴',croissant:'인기'};
  $('#products').innerHTML=items.map(item=>`<article class="product">
    <button class="productBody" data-act="item" data-id="${item.id}">
      <span class="photo">${image(item)}${tags[item.id]?`<small>${tags[item.id]}</small>`:''}</span>
      <strong>${item.name}</strong><span>${won(item.price)}</span>
    </button>
    <button class="quick round" aria-label="${item.name} 한 개 담기" data-act="add" data-id="${item.id}">${icon('add')}</button>
  </article>`).join('')||`<div class="none"><p>검색 결과가 없어요.</p><button class="sub" data-act="all">전체 메뉴 보기</button></div>`;
}
const countFor=id=>state.cart.find(l=>l.itemId===id)?.quantity||0;
function stepper(id,n,detail=false){
  const base=detail?'qty':'cart',name=byId.get(id).name;
  const keys=(act,label)=>`data-act="${base}${act}" data-id="${id}" aria-label="${name} 수량 ${label}"`;
  return `<div class="stepper"><button ${keys('Down','줄이기')} ${n<=1?'disabled':''}>${icon('minus')}</button>
    <strong>${n}</strong><button ${keys('Up','늘리기')} ${n+(detail?countFor(id):0)>=20?'disabled':''}>${icon('add')}</button></div>`;
}
function basket(){
  const {lines,count,subtotal}=summary(state.cart);
  const pending=!!state.pending;
  cart.innerHTML=`<div class="spread carttop"><h2>${icon('bag')} 장바구니 <span>${count}</span></h2>
    ${small.matches?closeButton:count&&!pending?'<button data-act="clear" class="quiet">전체 삭제</button>':''}</div>
    ${count?`<div class="cartlines">${lines.map(({item,quantity:n})=>`<div class="cartline">
      ${image(item)}<div class="grow"><div class="spread"><strong>${item.name}</strong>
      ${pending?'':`<button class="remove" aria-label="${item.name} 삭제" data-act="remove" data-id="${item.id}">${icon('close')}</button>`}</div>
      <div class="spread">${pending?`<span>${n}개</span>`:stepper(item.id,n)}<b>${won(item.price*n)}</b></div></div></div>`).join('')}</div>`:
    `<div class="emptycart">${emptyArt}<strong>장바구니가 비어 있어요</strong><p>원하는 메뉴를 담아 주세요.</p></div>`}
    <div class="payment">
      <div class="spread total"><strong>결제 금액</strong><b>${won(subtotal)}</b></div>
      ${count&&!pending?`
      <fieldset><legend>결제 수단</legend><div class="methods">${Object.entries(methods).map(([id,label])=>
        `<label><input type="radio" name="method" value="${id}" ${method===id?'checked':''}><span>${id==='card'?icon('card'):''}${label}</span></label>`).join('')}</div></fieldset>
      <label class="scenario spread">결제 상황<select id="scenario" aria-label="결제 상황">
        ${[['success','정상 승인'],['failure','결제 거절'],['lost','승인 후 응답 끊김']].map(([id,label])=>`<option value="${id}" ${scenario===id?'selected':''}>${label}</option>`).join('')}
      </select></label>`:''}
      ${pending?`<p class="warning" role="alert">결제 응답이 끊겼어요. 다시 시도하면 같은 요청 번호로 기존 주문을 찾습니다.</p>`:notice?`<p class="warning" role="alert">${notice}</p>`:''}
      <button class="primary pay" data-act="pay" ${!count||busy?'disabled':''}>${busy?'처리 중…':pending?'같은 요청으로 다시 시도':(count?won(subtotal)+' ':'')+'모의 결제하기'}</button>
      <p class="note">${icon('info')} 실제 주문이나 결제는 이루어지지 않아요.</p>
    </div>`;
  $('#floating').innerHTML=count?`<button class="primary" data-act="bag">${icon('bag')} 장바구니 보기 (${count})<b>${pending?'결제 확인':won(subtotal)}</b></button>`:'';
}
function change(id,n){
  if(state.pending) return showBag();
  save(quantity(state,id,n));notice='';basket();
  if(!state.cart.length && sheet.open) sheet.close();
}
function add(id,n){
  if(state.pending){modal.close();showBag();return}
  change(id,countFor(id)+n); if(modal.open) modal.close();
  notify(byId.get(id).name+' '+n+'개를 담았어요.');
}
function showBag(){
  if(page!=='menu') navigate('menu');
  if(small.matches){if(!sheet.open) sheet.showModal()}
  else cart.scrollIntoView({block:'nearest'});
  if(state.pending) $('.pay').focus();
}
function pop(content,cls=''){
  modal.className=cls;
  modal.innerHTML=closeButton+content;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function detail(id){
  if(state.pending) return showBag();
  const item=byId.get(id);
  pop(`${image(item)}<div class="dialogBody"><h2 id="dialogTitle">${item.name}</h2><p>${item.description}</p>
    <div class="spread adjust"><b>${won(item.price)}</b>${stepper(id,tempQty,true)}</div>
    <button class="primary" data-act="confirmAdd" data-id="${id}" ${countFor(id)>=20?'disabled':''}>${countFor(id)>=20?'최대 20개까지 담을 수 있어요':won(item.price*tempQty)+' 담기'}</button></div>`,'detail');
}
function navigate(target) {
  modal.close(); sheet.close();
  page=target;
  document.querySelectorAll('nav button').forEach(b=>b.dataset.act===target?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('#shop').hidden=target!=='menu';
  $('#orders').hidden=target==='menu';
  if(target==='menu') basket(); else orderList();
  window.scrollTo(0,0);
}
function lineList(o) {
  return summary(o.items).lines.map(({item,quantity})=>`<div class="spread row"><span>${item.name} × ${quantity}</span><span>${won(item.price*quantity)}</span></div>`).join('');
}
function orderList(){
  const store=page==='store';
  $('#orders').innerHTML=`<h1>${store?'매장 체험':'주문 내역'}</h1>
    <p>${store?'직원이 되어 주문 상태를 바꾸거나 취소해 보세요. 이 탭에서 만든 주문만 보여요.':'주문을 선택하면 결제 내역과 준비 상태를 확인할 수 있어요.'}</p>
    ${state.pending?`<button class="primary" data-act="bag">응답이 끊긴 주문 확인하기</button>`:''}
    ${!state.orders.length?`<div class="none">${emptyArt}<h2>아직 주문이 없어요</h2><button class="sub" data-act="menu">메뉴 주문하기</button></div>`:''}
    ${state.orders.map(o=>`<article class="ticket">
      <div class="spread"><b>주문 #${code(o.id)}</b><span class="status">${states[o.status]}${o.status==='cancelled'?' · 환불 완료':''}</span></div>
      <small>${time(o.createdAt)} · 컵앤고 강남점</small>
      <div class="items">${lineList(o)}</div>
      <div class="spread"><strong>${won(o.subtotal)}</strong><button class="showbill" data-act="receipt" data-id="${o.id}">영수증 보기 ${icon('chevron')}</button></div>
      ${store&&next[o.status]&&!state.pending?`<div class="actions"><button class="sub" data-act="cancel" data-id="${o.id}">주문 취소</button>
      <button class="primary" data-act="advance" data-id="${o.id}">${({demo_placed:'제조 시작',preparing:'픽업 준비',ready:'픽업 완료'})[o.status]}</button></div>`:''}
    </article>`).join('')}`;
}
function receipt(o,mode=''){
  const refunded=o.status==='cancelled';
  const title=refunded?'모의 환불이 완료됐어요':mode==='replay'?'기존 주문을 찾았어요':mode?'모의 결제가 완료됐어요':'주문 영수증';
  const desc=mode==='replay'?'같은 요청으로 다시 시도해 주문은 한 건만 접수됐어요.':refunded?'취소 사유 · '+o.cancelReason:'컵앤고 강남점 · '+states[o.status];
  pop(`<div class="dialogBody">
    <div class="mark">${icon(mode||refunded?'ok':'receipt')}</div>
    <h2 id="dialogTitle">${title}</h2><p>${desc}</p>
    <div class="paper">
      <div class="spread"><b>주문 #${code(o.id)}</b><small>${time(o.createdAt)}</small></div>
      <div class="items">${lineList(o)}</div>
      <div class="spread"><b>${refunded?'환불':'결제'} 금액</b><strong>${won(o.subtotal)}</strong></div>
      <div class="spread row"><span>${methods[o.payment.method]}</span><span>결제 #${code(o.payment.id)}</span></div>
      ${refunded?`<div class="spread row"><span>환불 완료</span><span>환불 #${code(o.payment.refundId)}</span></div>`:''}
    </div>
    <p class="fine">체험용 영수증으로 실제 거래는 발생하지 않습니다.</p>
    ${mode?`<button class="primary" data-act="history">주문 내역 보기</button>`:''}
    ${page!=='store'&&next[o.status]?`<button class="sub" data-act="store">매장에서 처리해 보기</button>`:''}
    <button class="textBtn" data-act="menu">메뉴로 돌아가기</button>
  </div>`,'receipt');
}
async function pay(){
  if(busy||!state.cart.length) return;
  busy=true;notice='';
  const requestId=state.pending||crypto.randomUUID(),amount=summary(state.cart).subtotal;
  const button=$('.pay'); button.disabled=true;button.textContent='처리 중…';
  try {
    await new Promise(resolve=>setTimeout(resolve,360));
    const result=settle(state,requestId,method,scenario,amount);
    save(result.state);scenario='success';
    if(result.lost){basket();showBag();return}
    sheet.close();basket();receipt(result.order,result.replayed?'replay':'success');
  } catch (err) {
    notice=err.status===402?'모의 결제가 거절됐어요. 장바구니는 그대로예요. 정상 승인으로 다시 시도해 보세요.':'결제에 실패했어요. 다시 시도해 주세요.';
    scenario='success';
  } finally {
    busy=false; basket();
    if(state.cart.length) {showBag();$('.pay').focus()}
  }
}
function act(button){
  if(busy) return;
  const {act,id}=button.dataset;
  const order=state.orders.find(o=>o.id===id);
  switch(act){
    case 'menu': case 'history': case 'store': return navigate(act);
    case 'filter': category=id;products();break;
    case 'all': category='all';$('#query').value='';products();break;
    case 'search': {
      const field=$('#search');
      field.hidden=!field.hidden;$('#find').setAttribute('aria-expanded',String(!field.hidden));
      if(!field.hidden) $('#query').focus();else {$('#query').value='';products();$('#find').focus()}
      break;
    }
    case 'item': tempQty=1;detail(id);break;
    case 'qtyUp': case 'qtyDown': tempQty+=(act==='qtyUp'?1:-1);detail(id);break;
    case 'confirmAdd': add(id,tempQty);break;
    case 'add': add(id,1);break;
    case 'cartUp': case 'cartDown': change(id,countFor(id)+(act==='cartUp'?1:-1));break;
    case 'remove': change(id,0);break;
    case 'clear': if(!state.pending){save({...state,cart:[]});notice='';basket()} break;
    case 'close': button.closest('dialog').close();break;
    case 'bag': showBag();break;
    case 'pay': pay();break;
    case 'receipt': receipt(order);break;
    case 'advance': save(advance(state,id,next[order.status]));orderList(); notify('주문 상태를 변경했어요.');break;
    case 'cancel':
      pop(`<div class="dialogBody"><h2 id="dialogTitle">주문을 취소할까요?</h2>
      <p>주문 #${code(id)} · ${won(order.subtotal)} 전액을 모의 환불합니다.</p>
      <label class="reason">취소 사유<select id="reason">${reasons.map(x=>`<option>${x}</option>`).join('')}</select></label>
      <button class="primary" data-act="refund" data-id="${id}">취소하고 모의 환불하기</button><button class="textBtn" data-act="close">돌아가기</button></div>`);break;
    case 'refund': save(advance(state,id,'cancelled',$('#reason').value));orderList();receipt(state.orders.find(o=>o.id===id));break;
    case 'reset':
      pop(`<div class="dialogBody"><h2 id="dialogTitle">체험을 초기화할까요?</h2><p>이 탭의 장바구니와 주문 내역을 모두 지웁니다.</p>
      <div class="actions"><button data-act="close" class="sub">돌아가기</button><button data-act="doReset" class="primary">초기화</button></div></div>`);break;
    case 'doReset':
      save(empty());method='card';scenario='success';notice='';category='all';$('#query').value='';$('#search').hidden=true;$('#find').setAttribute('aria-expanded','false');
      products();navigate('menu');notify('체험 내역을 지웠어요.');break;
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]');
  if(button){
    try{act(button)}catch(err){notify(err.message)}
  }else if(e.target instanceof HTMLDialogElement && !busy){
    const box=e.target.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) e.target.close();
  }
});
document.addEventListener('change',e=>{
  if(e.target.name==='method') method=e.target.value;
  if(e.target.id==='scenario') scenario=e.target.value;
  if(notice){notice='';$('.warning')?.remove()}
});
for(const dialog of [modal,sheet]) dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
$('#query').addEventListener('input',products);
function moveCart(){
  if(!small.matches)sheet.close();
  (small.matches?sheet:$('#dock')).append(cart);
  basket();
}
small.addEventListener('change',moveCart);
products();moveCart();
if(state.pending) showBag();


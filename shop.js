const products = [
  ['Спиннинг «Тайга» 2,40 м',0,4890,'Тест 5–25 г · быстрый строй'],
  ['Катушка «Течение» 2500',1,3690,'5+1 подшипников · размер 2500'],
  ['Воблер «Омут» 90 мм',2,790,'Суспендер · заглубление до 1,5 м'],
  ['Коробка для приманок «Берег»',3,960,'Две стороны · 12 отделений'],
  ['Фидер «Ангара» 3,60 м',0,5690,'Тест до 100 г · 3 вершинки'],
  ['Катушка «Порог» 4000',1,4290,'6+1 подшипников · размер 4000'],
  ['Блесна «Искра» 12 г',2,390,'Колеблющаяся · медь'],
  ['Подсак складной «Привал»',3,2190,'Рукоять 1,5 м · прорезиненная сетка']
];
const categories=['Удилища','Катушки','Приманки','Аксессуары'];
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat('ru-RU').format(n)+' ₽';
let category=-1;
let basket={};
try {
  const saved=JSON.parse(localStorage.getItem('bereg-cart') || '{}');
  basket=Object.fromEntries(Object.entries(saved).filter(([id,n])=>products[id] && Number.isInteger(n) && n>0 && n<=99));
} catch {}
function renderCatalog() {
  $('filters').innerHTML=['Все товары',...categories].map((name,i)=>`<button data-cat="${i-1}" aria-pressed="${category===i-1}">${name}</button>`).join('');
  const query=$('search').value.trim().toLocaleLowerCase('ru');
  const matches=products.map((p,id)=>({p,id})).filter(({p})=>(category===-1||category===p[1]) && (p[0]+' '+p[3]+' '+categories[p[1]]).toLocaleLowerCase('ru').includes(query));
  const order=$('sort').value;
  if(order) matches.sort((a,b)=>(a.p[2]-b.p[2])*(order==='asc'?1:-1));
  $('found').textContent='Найдено товаров: '+matches.length;
  $('products').innerHTML=matches.map(({p,id})=>`<article><div class="product-image image-${p[1]}"></div><div class="details"><div class="tag">${categories[p[1]]}</div><h3>${p[0]}</h3><p>${p[3]}</p><div class="buy"><strong>${money(p[2])}</strong><button data-add="${id}" aria-label="В корзину: ${p[0]}">В корзину</button></div></div></article>`).join('') || '<p>Товары не найдены. Измените запрос или выберите другую категорию.</p>';
}
let toastTimer;
function change(id,delta) {
  const n=Math.min(99,(basket[id]||0)+delta);
  if(n>0) basket[id]=n; else delete basket[id];
  try { localStorage.setItem('bereg-cart',JSON.stringify(basket)); } catch {}
  updateCount();
}
function updateCount() { $('count').textContent=Object.values(basket).reduce((a,b)=>a+b,0); }
function total() { return Object.entries(basket).reduce((sum,[id,n])=>sum+products[id][2]*n,0); }
function renderCart() {
  const lines=Object.entries(basket);
  $('cartBody').innerHTML=lines.length ? `<ul class="lines">${lines.map(([id,n])=>`<li><strong>${products[id][0]}</strong><div class="line-controls"><button data-id="${id}" data-step="-1" aria-label="Уменьшить количество">−</button><span>${n}</span><button data-id="${id}" data-step="1" aria-label="Увеличить количество" ${n>=99?'disabled':''}>+</button><button data-id="${id}" data-step="${-n}">Удалить</button><b>${money(products[id][2]*n)}</b></div></li>`).join('')}</ul><div class="total"><strong>Итого</strong><strong>${money(total())}</strong></div><button class="cta wide" id="checkout">Оформить демо-заказ</button>` : '<p>В корзине пока пусто.</p>';
}
$('filters').onclick=e=>{const b=e.target.closest('[data-cat]');if(!b)return;category=Number(b.dataset.cat);renderCatalog();$('filters').querySelector('[aria-pressed=true]').focus();};
$('search').oninput=renderCatalog;
$('sort').onchange=renderCatalog;
$('products').onclick=e=>{
  const b=e.target.closest('[data-add]');if(!b)return;
  const id=b.dataset.add;
  $('toast').textContent=basket[id]>=99?'Достигнут лимит количества':'Товар добавлен в корзину';
  change(id,1);
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').textContent='',2300);
};
$('openCart').onclick=()=>{renderCart();$('cart').showModal();};
$('closeCart').onclick=()=>$('cart').close();
$('cart').onclick=e=>{if(e.target===$('cart')){const r=$('cart').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('cart').close();}};
$('cartBody').onclick=e=>{
  const b=e.target.closest('[data-step]');
  if(b){const {id,step}=b.dataset;change(id,Number(step));renderCart();($('cartBody').querySelector(`[data-id="${id}"][data-step="${step}"]:not(:disabled)`)||$('closeCart')).focus();}
  if(e.target.id==='checkout'){
    $('cartBody').innerHTML=`<form id="order"><h3>Демо-оформление</h3><p>Укажите имя для пробного заказа. Оплата и доставка в демо-режиме отсутствуют.</p><label>Имя<input name="customer" required maxlength="80" placeholder="Например, Алексей"></label><div class="total"><strong>Итого</strong><strong>${money(total())}</strong></div><button type="submit" class="cta wide">Подтвердить демо-заказ</button><button type="button" class="wide" id="back">Вернуться в корзину</button></form>`;
    $('order').elements.customer.focus();
  }
  if(e.target.id==='back'){renderCart();$('checkout').focus();}
};
$('cartBody').onsubmit=e=>{
  e.preventDefault();
  const field=e.target.elements.customer;
  if(!field.value.trim()){field.value='';field.reportValidity();return;}
  const price=money(total());
  Object.keys(basket).forEach(id=>change(id,-basket[id]));
  $('cartBody').innerHTML=`<h3>Демо-заказ оформлен</h3><p>Сумма заказа: <strong>${price}</strong>.</p><p>Деньги не списаны.</p>`;
  $('closeCart').focus();
};
renderCatalog();
updateCount();

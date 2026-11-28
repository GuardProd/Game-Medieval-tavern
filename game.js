'use strict';

const recipes = [
  { id: 'ale', name: 'Кружка эля', price: 6, seconds: 1.6 },
  { id: 'wine', name: 'Кубок вина', price: 8, seconds: 2 },
  { id: 'bread', name: 'Хлеб и сыр', price: 8, seconds: 2.2 },
  { id: 'stew', name: 'Похлёбка', price: 13, seconds: 3.2, kitchen: true },
  { id: 'roast', name: 'Жаркое', price: 16, seconds: 4.1, kitchen: true }
];

const guests = [
  { name: 'Мартин', role: 'Торговец', sprite: 'merchant' },
  { name: 'Агата', role: 'Ткачиха', sprite: 'weaver' },
  { name: 'Томас', role: 'Путник', sprite: 'traveler' }
];

const tables = [
  { x: 50, y: 48, guestX: 41, guestY: 56 },
  { x: 81, y: 49, guestX: 71.8, guestY: 56 },
  { x: 71, y: 72, guestX: 61.4, guestY: 82 }
];

const upgrades = [
  { id: 'kitchen', icon: 'fire', name: 'Кухня', cost: 34, action: 'Построить',
    description: 'Открывает похлёбку и жаркое. Гости платят за них больше.' },
  { id: 'server', icon: 'tray', name: 'Официантка Анна', cost: 28, action: 'Нанять',
    requires: 'kitchen', description: 'Принимает заказы и относит готовые блюда к столам.' }
];

const icons = {
  brand: '<path d="M5 10h14M7 10c-1 1-2 3-2 5 0 3 2 5 7 5s7-2 7-5c0-2-1-4-2-5M8 20l-1 2m9-2 1 2M10 7c-1-1 1-2 1-3m3 3c-1-1 1-2 1-4M3 13h2m14 0h2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="m12 9 2 3-2 3-2-3z"/>',
  star: '<path d="m12 2.8 2.7 5.7 6.3.8-4.6 4.5 1.2 6.3-5.6-3-5.6 3 1.2-6.3L3 9.3l6.3-.8z"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1-1.5 2.5m0 2.5h.01"/>',
  pause: '<path d="M9 5v14M15 5v14" stroke-width="2.9"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  hammer: '<path d="m14 5 3-3 4 4-3 3-2-1-9 12-3-3 12-9-2-3zM11 5l-4 4"/>',
  door: '<path d="M5 21h14M7 21V5l10-3v19m-3-8h.01"/>',
  book: '<path d="M5 4h14v16H6a2 2 0 0 1 0-4h13M5 4v13M9 8h6m-6 4h4"/>',
  tray: '<path d="M3 17h18m-1-2a8 8 0 0 0-16 0m8-8V5m-7 14h14"/>',
  fire: '<path d="M12 22c-4.5 0-7-3-7-6.5 0-4 3.3-5 4.5-8.5.5 2 1.5 3 2.5 3 2-2.5 1.5-5 1-8 4 4.5 6 8 6 13 0 4-2.5 7-7 7zm0 0c-2 0-3-1.6-3-3.3 0-1.5 1.1-2.6 3-4.2 2 1.6 3 2.7 3 4.2 0 1.7-1 3.3-3 3.3z"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v2"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>'
};

const SAVE_KEY = 'copper-kettle-v1';
const SHIFT_SIZE = 6;
const ARRIVAL_DELAY = 4;
const pick = id => document.getElementById(id);
const recipeById = Object.fromEntries(recipes.map(recipe => [recipe.id, recipe]));
const modal = pick('modal');
const phaseLabel = { waiting: 'Ждёт заказа', ordered: 'Заказ принят', cooking: 'Готовится', ready: 'Можно подать' };

function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

function itemImage(id) {
  return `<img class="item-image" src="assets/${id}.png" alt="" draggable="false">`;
}

function newState() {
  return {
    version: 1, day: 1, gold: 12, reputation: 0, served: 0, sales: 0, arrivals: 0,
    kitchen: false, server: false, sound: false, started: false, nextArrival: 0,
    selected: null, orders: [], events: []
  };
}

function load() {
  try {
    const snapshot = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (snapshot?.version === 1 && Array.isArray(snapshot.orders) && Array.isArray(snapshot.events)) {
      return snapshot;
    }
  } catch {
    // Storage can be unavailable in a private browser or for a local file.
  }
  return newState();
}

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // The current session remains playable.
  }
}

let state = load();
let paused = false;
let noticeTimeout;
let audio;
let lastTick = performance.now();
let lastSave = lastTick;

function clock() {
  const minutes = 9 * 60 + state.served * 110;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function note(message) {
  pick('scene-note').textContent = message;
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => { pick('scene-note').textContent = ''; }, 2500);
}

function log(message) {
  state.events.unshift({ time: clock(), message });
  state.events.length = Math.min(state.events.length, 3);
}

function playSound(kind) {
  if (!state.sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.connect(gain).connect(audio.destination);
    oscillator.frequency.value = kind === 'serve' ? 610 : 400;
    if (kind === 'serve') oscillator.frequency.setValueAtTime(825, audio.currentTime + .07);
    gain.gain.setValueAtTime(.045, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .17);
    oscillator.start();
    oscillator.stop(audio.currentTime + .18);
  } catch {
    // Audio is optional on browsers that restrict it.
  }
}

function addGuest() {
  if (state.arrivals >= SHIFT_SIZE || state.orders.length >= tables.length) return false;
  const seat = tables.findIndex((_, index) => !state.orders.some(order => order.seat === index));
  const variety = state.arrivals + (state.day - 1) * 2;
  const menu = state.kitchen ? [3, 0, 4, 2, 3, 1] : [0, 2, 1];
  const recipe = recipes[menu[variety % menu.length]];
  const guest = guests[(state.day - 1 + state.arrivals) % guests.length];
  const order = {
    id: state.arrivals + 1, guest: guests.indexOf(guest), seat, recipe: recipe.id,
    phase: 'waiting', assistantTime: 1.2, remaining: 0
  };
  state.orders.push(order);
  state.arrivals += 1;
  state.nextArrival = ARRIVAL_DELAY;
  state.selected ??= order.id;
  log(`${guest.name} у стола ${seat + 1}.`);
  return true;
}

function selection() {
  return state.orders.find(order => order.id === state.selected);
}

function choose(id) {
  if (state.orders.some(order => order.id === id)) {
    state.selected = id;
    refresh();
  }
}

function accept(order, byServer = false) {
  state.started = true;
  order.phase = 'ordered';
  if (byServer) log(`Анна приняла заказ со стола ${order.seat + 1}.`);
  else playSound('tap');
}

function serve(order, byServer = false) {
  const recipe = recipeById[order.recipe];
  state.gold += recipe.price;
  state.sales += recipe.price;
  state.reputation += 1;
  state.served += 1;
  state.orders = state.orders.filter(active => active !== order);
  if (state.selected === order.id) state.selected = state.orders[0]?.id ?? null;
  log(byServer
    ? `Анна обслужила стол ${order.seat + 1}. +${recipe.price} монет.`
    : `Стол ${order.seat + 1} обслужен. +${recipe.price} монет.`);
  note(`+${recipe.price} монет · стол ${order.seat + 1}`);
  playSound('serve');
  if (state.served === SHIFT_SIZE) log('Смена закончилась.');
}

function prepare(id) {
  const order = selection();
  if (paused || modal.open || order?.phase !== 'ordered' || order.recipe !== id) return;
  if (state.orders.some(active => active.phase === 'cooking')) return;
  order.phase = 'cooking';
  order.remaining = recipeById[id].seconds;
  playSound('tap');
  refresh();
}

function tick() {
  const now = performance.now();
  const delta = Math.min((now - lastTick) / 1000, .5);
  lastTick = now;
  if (paused || modal.open || document.hidden || !state.started || state.served >= SHIFT_SIZE) return;
  let changed = false;
  state.nextArrival = Math.max(0, state.nextArrival - delta);
  if (state.nextArrival === 0) changed = addGuest();
  for (const order of state.orders) {
    if (order.phase === 'cooking') {
      order.remaining = Math.max(0, order.remaining - delta);
      if (order.remaining === 0) {
        order.phase = 'ready';
        order.assistantTime = 1.6;
        changed = true;
      }
    } else if (state.server && (order.phase === 'waiting' || order.phase === 'ready')) {
      order.assistantTime -= delta;
      if (order.assistantTime <= 0) {
        if (order.phase === 'waiting') accept(order, true);
        else serve(order, true);
        changed = true;
      }
    }
  }
  if (changed) refresh();
  else updateCooking();
  if (now - lastSave >= 2000) {
    save();
    lastSave = now;
  }
}

function markup(id, html) {
  const target = pick(id);
  if (target.lastMarkup === html) return;
  const focus = target.contains(document.activeElement) ? document.activeElement.dataset.focus : '';
  target.innerHTML = html;
  target.lastMarkup = html;
  if (focus) target.querySelector(`[data-focus="${focus}"]`)?.focus({ preventScroll: true });
}

function renderHall() {
  pick('day').textContent = `День ${state.day}`;
  pick('time').textContent = clock();
  pick('gold').textContent = state.gold;
  pick('reputation').textContent = state.reputation;
  const ended = state.served === SHIFT_SIZE;
  pick('hall-status').textContent = ended ? 'Закрыто' : 'Открыто';
  pick('hall-status').classList.toggle('closing', ended);
  pick('seat-count').textContent = `Занято ${state.orders.length} из ${tables.length}`;
  markup('stage-label', `${icon('door')} ${state.kitchen ? 'Зал и кухня' : 'Стойка и зал'}`);
  pick('paused-overlay').hidden = !paused;
  const pauseLabel = paused ? 'Продолжить' : 'Пауза';
  markup('pause', `<span data-icon>${icon(paused ? 'play' : 'pause')}</span><span>${pauseLabel}</span>`);
  pick('pause').setAttribute('aria-label', pauseLabel);
  const soundLabel = state.sound ? 'Выключить звук' : 'Включить звук';
  markup('sound', icon(state.sound ? 'sound' : 'mute'));
  pick('sound').setAttribute('aria-label', soundLabel);
  pick('sound').title = soundLabel;

  const markers = tables.map((table, seat) => {
    const order = state.orders.find(active => active.seat === seat);
    const guest = order ? guests[order.guest] : null;
    const selected = order?.id === state.selected;
    const label = guest ? `Стол ${seat + 1}: ${guest.name}` : `Стол ${seat + 1} свободен`;
    const marker = order ? icon(order.phase === 'ready' ? 'check' : 'tray') : '';
    return `${guest ? `<img class="guest-sprite" src="assets/${guest.sprite}.png" alt="" draggable="false"
      style="left:${table.guestX}%;top:${table.guestY}%">` : ''}
      <button type="button" class="table-marker ${selected ? 'selected' : ''} ${order ? `is-${order.phase}` : 'is-empty'}"
        style="left:${table.x}%;top:${table.y}%" data-action="table" data-seat="${seat}"
        data-focus="table-${seat}" aria-label="${label}" aria-pressed="${selected}">
        <span>${seat + 1}</span>${marker ? `<span class="marker-icon">${marker}</span>` : ''}
      </button>`;
  });
  if (state.server) markers.push('<img class="guest-sprite" src="assets/server.png" alt="Официантка Анна" draggable="false" style="left:34%;top:58%">');
  markup('tables', markers.join(''));
}

function renderTicket(order) {
  const guest = guests[order.guest];
  const recipe = recipeById[order.recipe];
  const selected = order.id === state.selected;
  const station = recipe.kitchen ? 'Кухня' : 'Стойка';
  const action = {
    waiting: '<button class="main-button" type="button" data-action="accept" data-focus="accept">Принять заказ</button>',
    ordered: `<button class="main-button" type="button" data-action="prepare" data-recipe="${recipe.id}" data-focus="prepare" ${state.orders.some(active => active.phase === 'cooking') ? 'disabled' : ''}>Приготовить</button>`,
    cooking: '<div class="patience-label"><span>Приготовление</span><span id="prep-time"></span></div><div class="track"><span id="prep-progress" class="prep"></span></div>',
    ready: `<button class="main-button" type="button" data-action="serve" data-focus="serve">Подать · ${recipe.price} монет</button>`
  };
  return `<article class="ticket ${selected ? 'selected' : ''}">
    <button type="button" class="ticket-head" data-action="select" data-order="${order.id}" data-focus="order-${order.id}" aria-expanded="${selected}">
      <img class="avatar" src="assets/${guest.sprite}.png" alt="" draggable="false">
      <span class="guest-info"><strong>${guest.name}</strong><small>${guest.role}</small></span>
      <span class="seat-label">Стол ${order.seat + 1}${selected ? '' : `<br><span class="compact-state">${phaseLabel[order.phase]}</span>`}</span>
    </button>
    ${selected ? `<div class="ticket-body">
      <div class="order-item">${itemImage(recipe.id)}<div><strong>${recipe.name}</strong><small>${station} · ${recipe.price} монет</small></div></div>
      ${action[order.phase]}
    </div>` : ''}
  </article>`;
}

function updateCooking() {
  const order = selection();
  const progress = pick('prep-progress');
  if (order?.phase !== 'cooking' || !progress) return;
  progress.style.transform = `scaleX(${1 - order.remaining / recipeById[order.recipe].seconds})`;
  pick('prep-time').textContent = `${Math.ceil(order.remaining)} с`;
}

function renderOrders() {
  pick('order-count').textContent = state.orders.length;
  const ended = state.served === SHIFT_SIZE;
  const empty = ended
    ? '<div class="empty-orders"><p>Все гости обслужены.</p><button class="main-button" type="button" data-action="report">Итоги смены</button></div>'
    : '<p class="empty-orders">Следующий гость скоро подойдёт.</p>';
  markup('orders', state.orders.length ? state.orders.map(renderTicket).join('') : empty);
  updateCooking();

  const next = upgrades.find(upgrade => !state[upgrade.id]);
  markup('goal', next ? `<div class="goal-top"><span class="goal-icon">${icon(next.icon)}</span><div>
      <small>Следующее улучшение</small><strong>${next.name}</strong></div></div>
      <div class="track"><span style="transform:scaleX(${Math.min(1, state.gold / next.cost)})"></span></div>
      <div class="goal-foot"><span>${state.gold >= next.cost ? 'Можно приобрести' : `${state.gold} / ${next.cost} монет`}</span>
      <button class="text-button" type="button" data-action="upgrades" data-focus="goal-upgrades">Открыть улучшения</button></div>`
    : '<div class="goal-top"><span class="goal-icon">' + icon('check') + '</span><div><strong>Таверна расширена</strong><small>Кухня и официантка работают</small></div></div>');
  pick('served').textContent = `Гостей ${state.served} / ${SHIFT_SIZE}`;
  markup('events', state.events.map(event => `<li><time>${event.time}</time><span>${event.message}</span></li>`).join(''));
}

function renderMenu() {
  const order = selection();
  const busy = state.orders.some(active => active.phase === 'cooking');
  const current = order ? recipeById[order.recipe].name.toLowerCase() : '';
  pick('menu-hint').textContent = order?.phase === 'ordered' && !busy
    ? `Сейчас нужно приготовить: ${current}` : busy ? 'Готовится заказ' : 'Стойка и блюда с кухни';
  markup('recipes', recipes.map((recipe, index) => {
    const locked = recipe.kitchen && !state.kitchen;
    const match = order?.phase === 'ordered' && order.recipe === recipe.id && !busy;
    const title = locked ? 'Откроется после постройки кухни' : recipe.name;
    return `<button class="recipe ${locked ? 'locked' : ''} ${match ? 'match' : ''}" type="button" title="${title}"
      data-action="prepare" data-recipe="${recipe.id}" data-focus="recipe-${recipe.id}" ${locked || !match ? 'disabled' : ''}>
      ${itemImage(recipe.id)}
      <span><span class="recipe-title">${recipe.name}</span>
        ${locked ? `<span class="recipe-caption">${icon('lock')} Кухня</span>`
          : `<span class="recipe-price">${icon('coin')} ${recipe.price}</span>`}</span>
      <kbd class="keycap">${index + 1}</kbd></button>`;
  }).join(''));
}

function refresh() {
  renderHall();
  renderOrders();
  renderMenu();
  save();
}

function showModal(title, body) {
  pick('modal-title').textContent = title;
  markup('modal-content', body);
  if (!modal.open) modal.showModal();
}

function purchasePanel() {
  showModal('Улучшения', `<p class="modal-intro">В казне ${state.gold} монет.</p><div class="upgrade-list">${upgrades.map(upgrade => {
    const locked = upgrade.requires && !state[upgrade.requires];
    return `<article class="upgrade"><span class="goal-icon">${icon(upgrade.icon)}</span>
      <div><h3>${upgrade.name}</h3><p>${locked ? 'Сначала постройте кухню.' : upgrade.description}</p></div>
      ${state[upgrade.id] ? '<span class="upgrade-status">Работает</span>'
        : `<button class="main-button" type="button" data-action="buy" data-upgrade="${upgrade.id}"
          ${locked || state.gold < upgrade.cost ? 'disabled' : ''} aria-label="${upgrade.action} — ${upgrade.cost} монет">
          <span>${upgrade.action}</span><span class="upgrade-cost">${icon('coin')} ${upgrade.cost}</span></button>`}</article>`;
  }).join('')}</div>`);
}

function buy(id) {
  const upgrade = upgrades.find(item => item.id === id);
  if (!upgrade || state[id] || state.gold < upgrade.cost || (upgrade.requires && !state[upgrade.requires])) return;
  state.gold -= upgrade.cost;
  state[id] = true;
  log(id === 'kitchen' ? 'Кухня открылась.' : 'Анна заступила на смену.');
  playSound('serve');
  refresh();
  purchasePanel();
  modal.querySelector('[data-action="close"]').focus();
}

function newShift() {
  if (state.served !== SHIFT_SIZE) return;
  state.day += 1;
  state.served = 0;
  state.sales = 0;
  state.arrivals = 0;
  state.events = [];
  addGuest();
  modal.close();
  refresh();
}

function togglePause() {
  paused = !paused;
  renderHall();
  const control = paused ? pick('paused-overlay').querySelector('button') : pick('pause');
  control.focus({ preventScroll: true });
}

document.querySelectorAll('[data-icon]').forEach(element => {
  element.innerHTML = icon(element.dataset.icon);
});

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  const order = selection();
  if (button.id === 'sound') {
    state.sound = !state.sound;
    if (state.sound) playSound('tap');
    refresh();
  } else if (action === 'pause') {
    togglePause();
  } else if (action === 'help') {
    showModal('Как играть', '<ol class="help-steps"><li>Выберите гостя у стола и примите заказ.</li><li>Приготовьте то, что заказал гость, и подайте к столу.</li><li>Купите кухню, чтобы готовить горячее. Официантка сама примет заказ и подаст блюдо. Готовить по-прежнему вам.</li></ol><p class="shortcut-note">Клавиши 1–5 готовят выбранное блюдо. Пробел ставит игру на паузу.</p>');
  } else if (action === 'upgrades') {
    purchasePanel();
  } else if (action === 'close') {
    modal.close();
  } else if (action === 'buy') {
    buy(button.dataset.upgrade);
  } else if (action === 'report') {
    showModal(`Итоги дня ${state.day}`, `<ul class="day-result"><li>Обслужено гостей: ${state.served}</li><li>Выручка: ${state.sales} монет</li><li>В казне: ${state.gold} монет</li></ul><button type="button" class="main-button" data-action="next-day">Открыть таверну на день ${state.day + 1}</button>`);
  } else if (action === 'next-day') {
    newShift();
  } else if (!paused && !modal.open) {
    if (action === 'table') {
      const seat = Number(button.dataset.seat);
      const atTable = state.orders.find(active => active.seat === seat);
      if (atTable) choose(atTable.id);
      else note(`Стол ${seat + 1} свободен`);
    } else if (action === 'select') {
      choose(Number(button.dataset.order));
    } else if (action === 'accept' && order?.phase === 'waiting') {
      accept(order);
      refresh();
    } else if (action === 'prepare') {
      prepare(button.dataset.recipe);
    } else if (action === 'serve' && order?.phase === 'ready') {
      serve(order);
      refresh();
    }
  }
});

document.addEventListener('keydown', event => {
  if (modal.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'Space' && !event.target.closest('button')) {
    event.preventDefault();
    togglePause();
  }
  if (/^[1-5]$/.test(event.key)) prepare(recipes[Number(event.key) - 1].id);
});

document.addEventListener('visibilitychange', () => {
  lastTick = performance.now();
  if (document.hidden) save();
});
window.addEventListener('pagehide', save);
if (state.arrivals === 0) addGuest();
refresh();
setInterval(tick, 100);

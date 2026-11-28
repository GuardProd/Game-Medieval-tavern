'use strict';

const icons = {
  kettle: 'M5 10h14m-2 0c1 2 2 3 2 6a7 4 0 0 1-14 0c0-3 1-4 2-6M8 20l-1 2m9-2 1 2M9 6c0-2 2-2 2-4m3 4c0-2 2-2 2-4M3 13h2m14 0h2',
  pause: 'M9 5v14M15 5v14',
  play: 'm8 5 11 7-11 7z',
  slip: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6m-6 4h6m-6 4h4',
  hall: 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-9h6v9m-4-4h.01',
  pot: 'M3 10h18M5 10v5a5 4 0 0 0 5 4h4a5 4 0 0 0 5-4v-5M2 13h3m14 0h3M7 8l2-2h6l2 2m-5-2V4',
  mug: 'M4 8h12v12H4zM16 10h3a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-3M5 8V6a2 2 0 0 1 4-1 2 2 0 0 1 4 0 2 2 0 0 1 2 2v1M8 11v6m4-6v6',
  rotate: 'M9 4h6a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 15 20H9a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 9 4Zm2 13h2M3 14a9 9 0 0 1 2-8m-2 1h3v3m15 0a9 9 0 0 1-2 8m2-1h-3v-3',
  close: 'm6 6 12 12m0-12L6 18'
};

const SAVE_KEY = 'copper-kettle-hall-v2';
const poseText = {
  entering: 'идёт к столу', sitting: 'садится', waiting: 'ждёт Анну',
  ordering: 'диктует заказ', expecting: 'заказ у Анны', ordered: 'листок на стойке',
  drinking: 'отдыхает с напитком', standing: 'собирается уходить', leaving: 'уходит'
};
const byId = id => document.getElementById(id);
const portrait = matchMedia('(orientation: portrait)');
const room = byId('room-art');
const dialog = byId('order-dialog');
const progress = byId('day-progress').firstElementChild;
const cover = byId('room-cover');
const orders = byId('orders');
const pauseButton = byId('pause');
let state = load();
let paused = false;
let station = 'hall';
let selectedTable = null;
let lastFrame = performance.now();
let lastSave = lastFrame;
let sceneTime = 0;
let oldClock = -1;
let orderListState = '';

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved?.version === 2 && Number.isInteger(saved.day)) return Hall.fresh(saved.day);
    if (saved?.version === 3 && Number.isInteger(saved.day) && saved.waiter?.actor &&
      Array.isArray(saved.visitors) && Array.isArray(saved.orders)) return saved;
  } catch {
    // The hall remains playable when browser storage is unavailable.
  }
  return Hall.fresh();
}

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // The current shift still runs without local storage.
  }
}

function items(order) {
  const lines = Hall.guests[order.profile].items.map(item =>
    `<span class="ticket-line"><span class="qty">${item.quantity} ×</span> ${item.text}</span>`);
  return `<span class="ticket-items">${lines.join('')}</span>`;
}

function updateClock() {
  const now = Hall.minutes(state);
  if (now === oldClock) return;
  oldClock = now;
  byId('time').textContent = Hall.formatTime(now);
  byId('clock-hour').setAttribute('transform', `rotate(${(now % 720) / 2} 16 16)`);
  byId('clock-minute').setAttribute('transform', `rotate(${(now % 60) * 6} 16 16)`);
  progress.style.transform = `scaleX(${state.elapsed / Hall.shiftSeconds})`;
}

function updateTickets() {
  const key = [state.day, selectedTable, ...state.orders.map(order => order.table + ':' + order.time)].join('/');
  if (key === orderListState) return;
  orderListState = key;
  byId('order-count').textContent = state.orders.length;
  if (!state.orders.length) {
    orders.innerHTML = '<p class="no-orders">Анна принесёт сюда заказы гостей.</p>';
    return;
  }
  orders.replaceChildren();
  for (const order of state.orders) {
    orders.insertAdjacentHTML('beforeend', `<div class="ticket-wrap">
      <button class="ticket" aria-pressed="${selectedTable === order.table}" type="button" data-action="ticket" data-table="${order.table}"
        aria-label="Открыть заказ со стола ${order.table + 1}">
        <span class="ticket-meta"><span>Стол ${order.table + 1}</span><span>${Hall.formatTime(order.time)}</span></span>
        ${items(order)}
      </button></div>`);
  }
}

function updateTables() {
  const status = byId('table-status');
  for (const button of byId('table-buttons').children) {
    const index = Number(button.dataset.table);
    const visitor = state.visitors[index];
    const selected = index === selectedTable;
    const occupied = visitor && visitor.pose !== 'gone';
    const description = occupied ? `${Hall.guests[visitor.profile].name} · ${poseText[visitor.pose]}` : 'свободен';
    button.dataset.stage = occupied ? visitor.pose : 'free';
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', `Стол ${index + 1} · ${description}`);
    if (selected) status.textContent = `Стол ${index + 1} · ${description}`;
  }
  status.hidden = selectedTable === null;
}

function updateCover() {
  const coverView = paused ? 'paused' : state.phase;
  if (cover.dataset.view === coverView) return;
  const wasVisible = !cover.hidden;
  const controlledFocus = cover.contains(document.activeElement);
  cover.dataset.view = coverView;
  cover.hidden = coverView === 'open' || coverView === 'closing';
  if (cover.hidden) {
    if (controlledFocus) pauseButton.focus({ preventScroll: true });
    return;
  }
  const card = byId('cover-card');
  if (coverView === 'paused') {
    card.innerHTML = '<h2>Пауза</h2><button type="button" class="primary-button" data-action="pause">Продолжить</button>';
  } else if (coverView === 'closed') {
    card.innerHTML = `<h2>День ${state.day} окончен</h2><p>Гостей пришло ${state.arrivals} · обслужено ${state.served}</p>
      <button type="button" class="primary-button" data-action="next">Начать день ${state.day + 1}</button>`;
  }
  if (controlledFocus || (!wasVisible && coverView === 'paused')) {
    card.querySelector('button')?.focus({ preventScroll: true });
  }
}

function render() {
  const stateLabel = {
    ready: 'До открытия', open: 'Таверна открыта', closing: 'Гости расходятся', closed: 'Таверна закрыта'
  };
  byId('day').textContent = `День ${state.day}`;
  byId('room-state').textContent = stateLabel[state.phase];
  byId('room-state').dataset.tone = state.phase;
  pauseButton.disabled = state.phase === 'ready' || state.phase === 'closed';
  const pauseLabel = paused ? 'Продолжить' : 'Пауза';
  pauseButton.setAttribute('aria-label', pauseLabel);
  pauseButton.title = pauseLabel;
  pauseButton.firstElementChild.innerHTML = icon(paused ? 'play' : 'pause');
  pauseButton.lastElementChild.textContent = pauseLabel;
  updateClock();
  updateTickets();
  updateTables();
  updateCover();
  Bar.refresh();
}

function togglePause() {
  if (state.phase !== 'open' && state.phase !== 'closing') return;
  paused = !paused;
  Bar.stop();
  lastFrame = performance.now();
  render();
  save();
}

function showTicket(index) {
  const order = state.orders.find(entry => entry.table === index);
  if (!order) return;
  selectedTable = index;
  updateTables();
  byId('order-detail').innerHTML = `<h2 id="detail-title">Стол ${index + 1}</h2>
    <p>${Hall.guests[order.profile].name} · ${Hall.formatTime(order.time)}</p>${items(order)}`;
  if (!dialog.open) dialog.showModal();
}

function startShift(nextDay) {
  if (nextDay && state.phase !== 'closed') return;
  if (nextDay) { state = Hall.fresh(state.day + 1); switchStation('hall'); }
  Hall.open(state);
  selectedTable = null;
  paused = false;
  lastFrame = performance.now();
  render();
  save();
}

document.querySelectorAll('[data-icon]').forEach(element => {
  element.innerHTML = icon(element.dataset.icon);
});
byId('table-buttons').innerHTML = Hall.tables.map((table, index) =>
  `<button class="table-marker" type="button" data-action="table" data-table="${index}" aria-label="Стол ${index + 1}"
    style="left:${table.x / Hall.width * 100}%;top:${(table.y - table.width * .39) / Hall.height * 100}%">${index + 1}</button>`
).join('');

function switchStation(name) {
  Bar.stop();
  station = name;
  byId('bar-view').hidden = name !== 'bar';
  byId('table-buttons').hidden = name === 'bar';
  byId('table-status').hidden = true;
  for (const button of document.querySelectorAll('.station[data-action]')) {
    const active = button.dataset.action === name;
    button.classList.toggle('current', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  Bar.refresh();
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled || portrait.matches) return;
  const index = Number(button.dataset.table);
  switch (button.dataset.action) {
    case 'start': startShift(false); break;
    case 'next': startShift(true); break;
    case 'pause': togglePause(); break;
    case 'ticket':
      if (station === 'bar') { selectedTable = index; render(); }
      else showTicket(index);
      break;
    case 'bar': switchStation('bar'); break;
    case 'tap': Bar.tap(Number(button.dataset.tap)); break;
    case 'empty': Bar.empty(); break;
    case 'deliver': Bar.deliver(); break;
    case 'close': dialog.close(); break;
    case 'table':
      selectedTable = selectedTable === index ? null : index;
      updateTables();
      break;
    case 'hall':
      switchStation('hall');
      selectedTable = null;
      updateTables();
      break;
  }
});

document.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.repeat || event.target.closest('button') || dialog.open || portrait.matches) return;
  event.preventDefault();
  togglePause();
});

function frame(now) {
  const delta = Math.min(.075, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!portrait.matches && !document.hidden) {
    if (!paused) {
      const before = state.phase;
      const orderCount = state.orders.length;
      const visitors = state.visitors.map(guest => guest.pose).join();
      Hall.step(state, delta);
      Bar.step(delta);
      if (before !== state.phase && state.phase === 'closing') switchStation('hall');
      sceneTime += delta;
      if (before !== state.phase || orderCount !== state.orders.length) {
        render();
        save();
      } else {
        updateClock();
        if (visitors !== state.visitors.map(guest => guest.pose).join()) updateTables();
      }
    }
    if (station === 'hall') HallArt.draw(room, state, sceneTime);
    if (now - lastSave >= 2000 && (state.phase === 'open' || state.phase === 'closing') && !paused) {
      save();
      lastSave = now;
    }
  }
  requestAnimationFrame(frame);
}

portrait.addEventListener('change', () => {
  lastFrame = performance.now();
  if (portrait.matches) Bar.stop();
  if (portrait.matches && dialog.open) dialog.close();
  save();
});
document.addEventListener('visibilitychange', () => {
  lastFrame = performance.now();
  if (document.hidden) { Bar.stop(); save(); }
});
window.addEventListener('pagehide', save);

render();
requestAnimationFrame(frame);

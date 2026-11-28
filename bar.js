'use strict';

const Bar = (() => {
  const barrels = [
    {name:'Эль', order:'Кружка эля', x:22.5, color:'#bd681d'},
    {name:'Пиво', order:'Кружка пива', x:50, color:'#d69c38'},
    {name:'Вино', order:'Кубок вина', x:78.5, color:'#84253b'}
  ];
  const view = document.getElementById('bar-view');
  const hint = document.getElementById('bar-hint');
  let running = false;
  document.getElementById('taps').innerHTML = barrels.map((b,i) =>
    `<button type="button" class="tap" data-action="tap" data-tap="${i}" style="left:${b.x}%" aria-label="Кран — ${b.name}"><span>${b.name}</span></button>`).join('');

  function cup() { return state.cup ??= {tap:0, fill:0}; }
  function target() { return state.orders.find(o => o.table === selectedTable) || state.orders[0]; }
  function stop() {
    running = false;
    view.classList.remove('pouring');
  }
  function refresh() {
    if (station !== 'bar') return;
    const c = cup(), barrel = barrels[c.tap], order = target();
    const active = !paused && state.phase === 'open';
    const requested = order && Hall.guests[order.profile].items[0].text;
    view.style.setProperty('--spout', barrel.x + '%');
    view.style.setProperty('--liquid', barrel.color);
    view.style.setProperty('--fill', (c.fill * 100) + '%');
    view.classList.toggle('pouring', running);
    view.querySelector('[data-action="deliver"]').disabled = !active || c.fill < 1 || requested !== barrel.order;
    view.querySelector('[data-action="empty"]').disabled = !active || c.fill === 0;
    for (const button of view.querySelectorAll('.tap')) {
      button.disabled = !active || c.fill >= 1 || (c.fill > 0 && Number(button.dataset.tap) !== c.tap);
      button.setAttribute('aria-pressed', String(running && Number(button.dataset.tap) === c.tap));
    }
    const prompt = order ? `Стол ${order.table + 1} · ${requested}` : 'Ждём заказ от Анны';
    hint.textContent = c.fill >= 1 && order && requested !== barrel.order ? prompt + ' · налейте другой напиток' : prompt;
  }
  function tap(index) {
    if (paused || state.phase !== 'open') return;
    const c = cup();
    if (c.fill >= 1 || (c.fill > 0 && c.tap !== index)) return;
    c.tap = index;
    running = !running;
    refresh();
  }
  function empty() { stop(); cup().fill = 0; refresh(); save(); }
  function step(dt) {
    if (!running || station !== 'bar') return;
    const c = cup();
    c.fill = Math.min(1,c.fill + dt / 2.8);
    if (c.fill === 1) stop();
    refresh();
  }
  function deliver() {
    const order = target(), c = cup();
    if (!paused && c.fill === 1 && order && Hall.serve(state,order.table,barrels[c.tap].order)) {
      selectedTable = null;
      empty();
      render();
      save();
    }
  }
  return {refresh, tap, empty, stop, step, deliver};
})();

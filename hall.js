'use strict';

const Hall = (() => {
  const width = 1100;
  const height = 560;
  const opening = 9 * 60;
  const closing = 19 * 60;
  const shiftSeconds = 600;
  const door = [413, 555];
  const handoff = [387, 330];
  const host = { x: 295, y: 257, facing: 1 };
  const tables = [
    { x: 556, y: 321, width: 165, seat: [451, 313], service: [676, 322],
      entrance: [[444, 476], [488, 376]], aisle: [[491, 375], [674, 366]] },
    { x: 892, y: 331, width: 160, seat: [777, 304], service: [794, 364],
      entrance: [[444, 476], [497, 371], [722, 361]], aisle: [[488, 375], [725, 367]] },
    { x: 778, y: 465, width: 170, seat: [635, 454], service: [691, 392],
      entrance: [[444, 476], [566, 485]], aisle: [[488, 375], [645, 372]] }
  ];

  const guests = [
    { name: 'Мартин', clothing: '#9a5737', shade: '#713923', hair: '#502f29', skin: '#e6ae81', accent: '#c48e4f', type: 'merchant',
      items: [{ text: "Кружка эля", quantity: 1 }] },
    { name: 'Агата', clothing: '#835768', shade: '#5d3749', hair: '#654334', skin: '#d99c73', accent: '#e2c19b', type: 'weaver',
      items: [{ text: "Кубок вина", quantity: 1 }] },
    { name: 'Томас', clothing: '#64727d', shade: '#414d5d', hair: '#3f3532', skin: '#cd926f', accent: '#a17b4d', type: 'traveler',
      items: [{ text: "Кружка пива", quantity: 1 }] },
    { name: 'Берта', clothing: '#a46a44', shade: '#71452f', hair: '#643d27', skin: '#e4b08c', accent: '#896d59', type: 'weaver',
      items: [{ text: "Кружка эля", quantity: 1 }] }
  ];

  const staff = {
    waiter: { clothing: '#738050', shade: '#485533', hair: '#744328', skin: '#eab48a', accent: '#e6d3a3', type: 'waiter' },
    host: { clothing: '#926045', shade: '#583a30', hair: '#553b31', skin: '#dfaa81', accent: '#dfc598', type: 'host' }
  };

  function actor([x, y], facing = 1) {
    return { x, y, facing, path: [], stride: 0 };
  }

  function fresh(day = 1) {
    return {
      version: 3, day, phase: 'ready', elapsed: 0, arrivals: 0, served: 0, nextArrival: 1.2,
      visitors: [], orders: [],
      waiter: { pose: 'idle', table: null, timer: 0, actor: actor(handoff, -1) }
    };
  }

  function open(state) {
    if (state.phase === 'ready') state.phase = 'open';
  }

  function minutes(state) {
    const ratio = Math.min(1, state.elapsed / shiftSeconds);
    return opening + Math.floor(ratio * (closing - opening));
  }

  function formatTime(total) {
    const part = value => String(value).padStart(2, '0');
    return `${part(Math.floor(total / 60))}:${part(total % 60)}`;
  }

  function move(body, delta, speed) {
    let distance = speed * delta;
    while (body.path.length) {
      const [x, y] = body.path[0];
      const dx = x - body.x;
      const dy = y - body.y;
      const leg = Math.hypot(dx, dy);
      const step = Math.min(distance, leg);
      if (Math.abs(dx) > .3) body.facing = Math.sign(dx);
      body.stride += step;
      if (step === leg) {
        body.x = x;
        body.y = y;
        body.path.shift();
        distance -= step;
      } else {
        body.x += dx * step / leg;
        body.y += dy * step / leg;
        return false;
      }
    }
    return true;
  }

  function addVisitor(state) {
    const vacant = state.visitors.findIndex(visitor => visitor.pose === 'gone');
    const index = vacant < 0 ? state.visitors.length : vacant;
    const profile = (state.arrivals + state.day - 1) % guests.length;
    const table = tables[index];
    const body = actor(door);
    body.path = [...table.entrance, table.seat];
    state.visitors[index] = { table: index, profile, pose: 'entering', timer: 0, actor: body };
    state.arrivals++;
    state.nextArrival = state.elapsed + 23;
  }

  function updateVisitor(visitor, delta) {
    if (visitor.pose === 'entering' && move(visitor.actor, delta, 151)) {
      visitor.pose = 'sitting';
      visitor.actor.facing = 1;
      visitor.timer = .45;
    } else if (visitor.pose === 'sitting') {
      visitor.timer = Math.max(0, visitor.timer - delta);
      if (visitor.timer === 0) visitor.pose = 'waiting';
    } else if (visitor.pose === 'drinking') {
      visitor.timer -= delta;
      if (visitor.timer <= 0) { visitor.pose = 'standing'; visitor.timer = .48; }
    } else if (visitor.pose === 'standing') {
      visitor.timer -= delta;
      if (visitor.timer <= 0) {
        visitor.pose = 'leaving';
        visitor.actor.path = [...tables[visitor.table].entrance].reverse().concat([door]);
      }
    } else if (visitor.pose === 'leaving' && move(visitor.actor, delta, 138)) {
      visitor.pose = 'gone';
    }
  }

  function updateWaiter(state, delta) {
    const waiter = state.waiter;
    const body = waiter.actor;
    if (waiter.pose === 'idle') {
      const visitor = state.visitors.find(guest => guest.pose === 'waiting');
      if (visitor) {
        const table = tables[visitor.table];
        waiter.table = visitor.table;
        waiter.pose = 'approaching';
        body.path = [...table.aisle, table.service];
      }
      return;
    }
    const visitor = state.visitors[waiter.table];
    const table = tables[waiter.table];
    if (waiter.pose === 'approaching' && move(body, delta, 185)) {
      waiter.pose = 'taking';
      waiter.timer = .96;
      body.facing = -1;
      visitor.pose = 'ordering';
    } else if (waiter.pose === 'taking') {
      waiter.timer -= delta;
      if (waiter.timer <= 0) {
        waiter.pose = 'carrying';
        visitor.pose = 'expecting';
        body.path = [...table.aisle].reverse().concat([handoff]);
      }
    } else if (waiter.pose === 'carrying' && move(body, delta, 187)) {
      waiter.pose = 'handing';
      waiter.timer = .72;
      body.facing = 1;
    } else if (waiter.pose === 'handing') {
      waiter.timer -= delta;
      if (waiter.timer <= 0) {
        state.orders.push({ table: visitor.table, profile: visitor.profile, time: minutes(state) });
        visitor.pose = 'ordered';
        waiter.pose = 'idle';
        waiter.table = null;
        body.facing = -1;
      }
    }
  }

  function step(state, delta) {
    if (state.phase !== 'open' && state.phase !== 'closing') return;
    if (state.phase === 'open') {
      state.elapsed = Math.min(shiftSeconds, state.elapsed + delta);
      const vacant = state.visitors.length < tables.length || state.visitors.some(visitor => visitor.pose === 'gone');
      if (vacant && state.elapsed >= state.nextArrival && state.elapsed < shiftSeconds - 18) addVisitor(state);
      if (state.elapsed === shiftSeconds) state.phase = 'closing';
    }
    for (const visitor of state.visitors) updateVisitor(visitor, delta);
    updateWaiter(state, delta);
    if (state.phase !== 'closing') return;
    for (const visitor of state.visitors) {
      if (visitor.pose === 'ordered') {
        visitor.pose = 'standing';
        visitor.timer = .48;
      }
    }
    if (state.visitors.every(visitor => visitor.pose === 'gone')) state.phase = 'closed';
  }

  function serve(state, table, drink) {
    const index = state.orders.findIndex(order => order.table === table);
    if (state.phase !== 'open' || index < 0 || guests[state.orders[index].profile].items[0].text !== drink) return false;
    state.orders.splice(index, 1);
    const visitor = state.visitors[table];
    visitor.pose = 'drinking';
    visitor.timer = 9;
    state.served++;
    return true;
  }

  return { width, height, shiftSeconds, handoff, host, tables, guests, staff, fresh, open, step, serve, minutes, formatTime };
})();

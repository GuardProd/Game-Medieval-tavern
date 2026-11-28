'use strict';

const Hall = (() => {
  const width = 1100;
  const height = 560;
  const opening = 9 * 60;
  const closing = 19 * 60;
  const shiftSeconds = 45;
  const arrivalsAt = [1.2, 10, 19];
  const door = [169, 264];
  const handoff = [887, 386];
  const counter = { x: 944, y: 357, width: 267 };
  const host = { x: 893, y: 268, facing: -1 };
  const tables = [
    { x: 402, y: 307, width: 156, seat: [313, 304], service: [485, 316],
      entrance: [[169, 293], [233, 328], [282, 327]],
      aisle: [[804, 334], [553, 342]] },
    { x: 284, y: 465, width: 155, seat: [194, 462], service: [371, 456],
      entrance: [[166, 308], [153, 400], [176, 456]],
      aisle: [[811, 404], [799, 517], [416, 519]] },
    { x: 658, y: 437, width: 174, seat: [560, 437], service: [751, 430],
      entrance: [[168, 300], [252, 346], [512, 351], [537, 407]],
      aisle: [[815, 389]] }
  ];

  const guests = [
    { name: 'Мартин', clothing: '#9a5737', shade: '#713923', hair: '#502f29', skin: '#e6ae81', accent: '#c48e4f', type: 'merchant',
      items: [{ text: 'Кружка эля', quantity: 1 }, { text: 'Хлеб и сыр', quantity: 1 }] },
    { name: 'Агата', clothing: '#835768', shade: '#5d3749', hair: '#654334', skin: '#d99c73', accent: '#e2c19b', type: 'weaver',
      items: [{ text: 'Кубок вина', quantity: 1 }] },
    { name: 'Томас', clothing: '#64727d', shade: '#414d5d', hair: '#3f3532', skin: '#cd926f', accent: '#a17b4d', type: 'traveler',
      items: [{ text: 'Похлёбка', quantity: 1 }, { text: 'Кружка эля', quantity: 2 }] },
    { name: 'Берта', clothing: '#a46a44', shade: '#71452f', hair: '#643d27', skin: '#e4b08c', accent: '#896d59', type: 'weaver',
      items: [{ text: 'Хлеб и сыр', quantity: 2 }] }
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
      version: 2, day, phase: 'ready', elapsed: 0, departuresStarted: false,
      visitors: [], orders: [],
      waiter: { pose: 'idle', table: null, timer: 0, actor: actor(handoff, -1) }
    };
  }

  function open(state) {
    if (state.phase === 'ready') state.phase = 'open';
  }

  function minutes(state) {
    const ratio = Math.min(1, state.elapsed / shiftSeconds);
    return opening + Math.floor(ratio * (closing - opening) / 5) * 5;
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
    const index = state.visitors.length;
    const profile = (index + state.day - 1) % guests.length;
    const table = tables[index];
    const body = actor(door);
    body.path = [...table.entrance, table.seat];
    state.visitors.push({ table: index, profile, pose: 'entering', timer: 0, actor: body });
  }

  function updateVisitor(visitor, delta) {
    if (visitor.pose === 'entering' && move(visitor.actor, delta, 151)) {
      visitor.pose = 'sitting';
      visitor.actor.facing = 1;
      visitor.timer = .45;
    } else if (visitor.pose === 'sitting') {
      visitor.timer = Math.max(0, visitor.timer - delta);
      if (visitor.timer === 0) visitor.pose = 'waiting';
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
      if (state.elapsed >= arrivalsAt[state.visitors.length]) addVisitor(state);
      if (state.elapsed === shiftSeconds) state.phase = 'closing';
    }
    for (const visitor of state.visitors) updateVisitor(visitor, delta);
    updateWaiter(state, delta);
    if (state.phase !== 'closing') return;
    if (!state.departuresStarted && state.visitors.every(visitor => visitor.pose === 'ordered')) {
      state.departuresStarted = true;
      state.visitors.forEach((visitor, index) => {
        visitor.pose = 'standing';
        visitor.timer = .48 + index * .6;
      });
    }
    if (state.departuresStarted && state.visitors.every(visitor => visitor.pose === 'gone')) state.phase = 'closed';
  }

  return { width, height, shiftSeconds, handoff, counter, host, tables, guests, staff, fresh, open, step, minutes, formatTime };
})();

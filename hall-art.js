'use strict';

const HallArt = (() => {
  const line = '#3a2a22';
  const leather = '#49332b';
  const cream = '#ead5aa';
  const paths = new Map();
  const sprites = Object.fromEntries(['room.jpg', 'table.png', 'stool.png', 'counter.png', 'cask.png'].map(file => {
    const image = new Image();
    image.src = 'assets/hall/' + file;
    return [file.split('.')[0], image];
  }));

  function ink(ctx, shape, fill, weight = 2.15, edge = line) {
    if (!paths.has(shape)) paths.set(shape, new Path2D(shape));
    const path = paths.get(shape);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (weight) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = weight;
      ctx.stroke(path);
    }
  }

  function ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function prop(ctx, image, x, y, width, height) {
    if (!image.naturalWidth) return;
    height ??= width * image.naturalHeight / image.naturalWidth;
    ctx.drawImage(image, x - width / 2, y - height, width, height);
  }

  function limb(ctx, x, hip, footX, lift, shade) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, hip);
    ctx.lineTo((x + footX) / 2 + 3, (hip - lift) / 2 + 2);
    ctx.lineTo(footX, -7 - lift);
    ctx.strokeStyle = line;
    ctx.lineWidth = 12.5;
    ctx.stroke();
    ctx.strokeStyle = shade;
    ctx.lineWidth = 8.5;
    ctx.stroke();
    ctx.save();
    ctx.translate(footX, -lift);
    ink(ctx, 'M-5 -9 Q0 -12 5 -7 L12 -4 Q14 -1 10 0 L-5 0 Q-8 -1 -5 -9Z', leather, 1.7);
    ctx.restore();
  }

  function head(ctx, profile, speech) {
    const { type, hair, skin, shade, accent } = profile;
    if (type === 'waiter' || type === 'weaver') {
      ink(ctx, 'M-13 2 Q-27 2 -29 -12 Q-31 -26 -19 -29 Q-7 -30 -6 -17Z', hair);
    }
    if (type === 'traveler') {
      ink(ctx, 'M-19 13 Q-30 3 -27 -19 Q-27 -31 -9 -38 Q8 -34 18 -21 L22 13 L9 25Z', shade);
    }
    ink(ctx, 'M-10 17L-11 8Q-22 8 -21 -2Q-20 -9 -14 -6L-14 -17Q-9 -29 3 -27Q16 -27 20 -14L21 -6L27 1Q28 5 23 6L21 12Q18 21 4 20L0 24L-10 23Z', skin);
    ink(ctx, 'M-17 -4Q-24 -14 -20 -22Q-17 -34 -4 -33Q10 -35 17 -24L21 -15Q17 -13 13 -18L9 -23Q5 -14 -8 -14L-12 -7Q-15 -10 -17 -4Z', hair);
    if (type === 'merchant' || type === 'host') {
      ink(ctx, 'M-13 1Q-9 12 -3 9L4 6Q12 7 17 7L22 5L22 13Q19 24 5 24Q-11 24 -15 10Z', hair);
      ink(ctx, 'M0 12Q7 14 12 12M1 19Q8 21 13 18', null, 1, '#b37f55');
    } else {
      ink(ctx, 'M13 11q4 1 6 -1', null, 1.1, '#914e43');
    }
    if (type === 'waiter' || type === 'weaver') {
      ink(ctx, 'M-20 -13Q-25 -19 -20 -28Q-11 -38 4 -33Q15 -32 17 -24Q2 -29 -8 -17Z', accent, 1.65);
      ink(ctx, 'M-18 -13L-25 -8L-22 -17Z', accent, 1.4);
    } else if (type === 'traveler') {
      ink(ctx, 'M-22 -8Q-23 -24 -8 -28Q3 -34 14 -24L19 -22Q11 -34 -9 -39Q-27 -31 -28 -15L-22 -3Z', profile.clothing);
    }
    ink(ctx, 'M3 -9q5 -3 10 -1', null, 1.45);
    ellipse(ctx, 10, -5, 1.8, 2.3, line);
    ellipse(ctx, 5, 4, 4.1, 1.8, '#c77e6177');
    if (speech) ellipse(ctx, 17, 11, 2.9, speech ? 1.9 : .8, '#6f3a31');
  }

  function arms(ctx, swing, profile, service, time) {
    const reach = service === 'handing' ? -1.16 : service ? -.73 : 0;
    ctx.save();
    ctx.translate(-16, -66);
    ctx.rotate(-swing * .21 - (service ? .4 : 0));
    ink(ctx, 'M-3 -5Q5 -7 8 1L8 17Q14 18 14 23Q6 29 -1 23L-6 5Z', profile.shade);
    ctx.restore();
    ctx.save();
    ctx.translate(16, -68);
    ctx.rotate(swing * .25 + reach + (service === 'taking' ? Math.sin(time * 16) * .09 : 0));
    ink(ctx, 'M-6 -4Q3 -9 8 -1L10 16L6 22L-2 20L-6 9Z', profile.clothing);
    ink(ctx, 'M-2 18Q4 15 9 17L12 22Q11 28 6 29L-2 25Z', profile.skin, 1.8);
    ctx.restore();
  }

  function paper(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ink(ctx, 'M-9 -12L8 -12L11 -8L10 12L5 10L1 12L-3 10L-10 12Z', '#f4dfa5', 1.4, '#63472c');
    ink(ctx, 'M-5 -5L5 -6M-5 0L4 -1M-5 5L1 4', null, 1.05, '#74523f');
    ctx.restore();
  }

  function character(ctx, body, profile, appearance, time) {
    const { x, y, facing, path, stride } = body;
    const { seat = 0, service, speaking } = appearance;
    const walking = !!path?.length;
    const gait = walking ? Math.sin(stride / 12) : 0;
    const bounce = walking ? Math.cos(stride / 6) * 2 : Math.sin(time * 3.2 + x) * .62;
    const scale = .76 + y / 560 * .19;
    ellipse(ctx, x, y - 2, 22 * scale, 7.2 * scale, '#241c1850');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);
    const step = gait * 13;
    limb(ctx, -10, -39 + seat * 16, -10 + step + seat * 22, gait < 0 ? -gait * 5 : 0, profile.shade);
    limb(ctx, 8, -42 + seat * 16, 8 - step + seat * 25, gait > 0 ? gait * 5 : 0, '#665044');
    ctx.translate(0, seat * 20 + bounce);
    if (walking) ctx.rotate(.035);
    const skirt = profile.type === 'waiter' || profile.type === 'weaver';
    if (skirt) {
      ctx.save();
      ctx.translate(0, -66);
      ctx.scale(1, 1 - .32 * seat);
      ctx.translate(0, 66);
      ink(ctx, 'M-16 -73Q0 -81 17 -72L19 -46L27 -14Q7 -6 -24 -14L-17 -47Z', profile.clothing);
      ink(ctx, 'M-12 -69L-5 -73L11 -72L15 -65L14 -43L20 -16Q8 -10 -13 -16L-10 -44Z', cream, 1.6);
      ink(ctx, 'M-12 -45Q1 -41 17 -46M-5 -41L-8 -20M8 -41L11 -21', null, 1.2, '#ac8d63');
      ctx.restore();
    } else {
      ink(ctx, 'M-19 -72Q-1 -83 19 -72L24 -48L19 -30Q1 -24 -20 -33L-24 -51Z', profile.clothing);
      ink(ctx, 'M-20 -46Q1 -39 22 -47L21 -39Q5 -34 -20 -40Z', leather, 1.45);
      ink(ctx, 'M-4 -40L5 -42L6 -35L-3 -33Z', profile.accent, 1.25);
      if (profile.type === 'traveler') {
        ink(ctx, 'M-22 -68L-16 -73L17 -70L24 -55L12 -52L-21 -57Z', profile.shade);
        ink(ctx, 'M17 -71L3 -39L-1 -42L11 -72Z', profile.accent, 1.1);
        ink(ctx, 'M-11 -46L3 -45L7 -28Q0 -24 -11 -29Z', profile.accent, 1.7);
      } else if (profile.type === 'host') {
        ink(ctx, 'M-7 -70L10 -68L14 -56L12 -35L-12 -34L-9 -52Z', cream, 1.5);
      } else {
        ink(ctx, 'M-4 -73L6 -67L0 -59L-12 -70Z', profile.accent, 1.25);
      }
    }
    arms(ctx, gait, profile, service, time);
    ctx.save();
    ctx.translate(0, -91 + (speaking ? Math.sin(time * 13) * .85 : 0));
    head(ctx, profile, speaking);
    ctx.restore();
    if (service === 'taking' || service === 'carrying') paper(ctx, 32, -54, .2 + gait * .08);
    if (service === 'taking') {
      ctx.save();
      ctx.translate(Math.sin(time * 15) * 2, 0);
      ink(ctx, 'M32 -53L41 -62', null, 2.6, '#3e302b');
      ctx.restore();
    }
    ctx.restore();
  }

  function bubble(ctx, x, y, receipt) {
    ctx.save();
    ctx.translate(x, y);
    ink(ctx, 'M-15 -11H15Q19 -11 19 -7V7Q19 11 15 11H5L0 16L-3 11H-15Q-19 11 -19 7V-7Q-19 -11 -15 -11Z', '#f7e6bd', 1.65, '#6c4932');
    if (receipt) {
      ink(ctx, 'M-5 -6H5V6L3 4L0 6L-3 4L-5 6ZM-2 -2H2M-2 1H2', null, 1.15, '#765139');
    } else {
      for (const dot of [-7, 0, 7]) ellipse(ctx, dot, 0, 1.6, 1.6, '#765139');
    }
    ctx.restore();
  }

  function floorMark(ctx, x, y, width) {
    ellipse(ctx, x, y, width / 2, width / 9, '#41291f38');
  }

  function draw(canvas, state, time, selectedTable) {
    const ctx = canvas.getContext('2d');
    const { width, height, counter, host, tables, guests, staff, handoff } = Hall;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.fillStyle = '#764c34';
    ctx.fillRect(0, 0, width, height);
    if (sprites.room.naturalWidth) ctx.drawImage(sprites.room, 0, 0, width, height);
    const evening = Math.min(1, state.elapsed / Hall.shiftSeconds);
    if (evening > .55) {
      ctx.fillStyle = `rgba(50, 31, 40, ${(evening - .55) * .46})`;
      ctx.fillRect(0, 0, width, height);
    }

    const layers = [
      { y: 285, paint: () => prop(ctx, sprites.cask, 1050, 285, 67) },
      { y: host.y, paint: () => character(ctx, host, staff.host, {}, time) },
      { y: counter.y, paint: () => {
        floorMark(ctx, counter.x, counter.y - 2, counter.width);
        prop(ctx, sprites.counter, counter.x, counter.y, counter.width, 121);
      } }
    ];
    for (const [index, table] of tables.entries()) {
      const [x, y] = table.seat;
      if (selectedTable === index) ellipse(ctx, table.x, table.y, table.width / 2, 26, '#eec77755');
      floorMark(ctx, table.x, table.y - 2, table.width * .87);
      layers.push(
        { y: y - 1, paint: () => prop(ctx, sprites.stool, x, y + 4, 47, 45) },
        { y: table.y, paint: () => prop(ctx, sprites.table, table.x, table.y, table.width, table.width * .59) }
      );
    }

    for (const visitor of state.visitors) {
      if (visitor.pose === 'gone') continue;
      let seat = 1;
      if (visitor.pose === 'entering' || visitor.pose === 'leaving') seat = 0;
      if (visitor.pose === 'sitting') seat = 1 - visitor.timer / .45;
      if (visitor.pose === 'standing') seat = Math.min(1, visitor.timer / .48);
      layers.push({ y: visitor.actor.y, paint: () => character(ctx, visitor.actor, guests[visitor.profile],
        { seat, speaking: visitor.pose === 'ordering' }, time) });
    }

    const waiter = state.waiter;
    const service = ['taking', 'carrying', 'handing'].includes(waiter.pose) ? waiter.pose : '';
    layers.push({ y: waiter.actor.y, paint: () => character(ctx, waiter.actor, staff.waiter, { service }, time) });
    layers.sort((first, second) => first.y - second.y);
    layers.forEach(layer => layer.paint());

    const lift = Math.sin(time * 4) * 3;
    for (const visitor of state.visitors) {
      if (visitor.pose === 'waiting' || visitor.pose === 'ordering') {
        bubble(ctx, visitor.actor.x + 13, visitor.actor.y - 103 + lift, false);
      }
    }
    if (waiter.pose === 'handing') {
      const phase = 1 - waiter.timer / .72;
      paper(ctx, handoff[0] + 24 + phase * 20, handoff[1] - 53 - phase * 47, .44 - phase * .73);
    }
    if (waiter.pose === 'carrying') {
      bubble(ctx, waiter.actor.x, waiter.actor.y - 127 + lift, true);
    }
  }

  return { draw };
})();

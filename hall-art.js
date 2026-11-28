'use strict';

const HallArt = (() => {
  const images = {};
  for (const file of ['hall.jpg', 'merchant.png', 'server.png', 'weaver.png', 'traveler.png']) {
    const image = new Image();
    image.src = 'assets/' + file;
    images[file.split('.')[0]] = image;
  }

  function figure(ctx, body, kind, seated, time) {
    const sprite = images[kind];
    if (!sprite?.naturalWidth) return;
    const walking = body.path?.length > 0;
    const gait = walking ? Math.sin(body.stride / 11) : 0;
    const height = 93 + body.y * .085;
    const width = height * sprite.naturalWidth / sprite.naturalHeight;
    ctx.save();
    ctx.translate(body.x, body.y);
    ctx.fillStyle = '#190f0a50';
    ctx.beginPath();
    ctx.ellipse(0, -1, width * .32, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(body.facing, 1);
    // Keep the painted face intact. Bend the lower silhouette when sitting and shift weight with each step.
    const bob = walking ? Math.abs(gait) * 2 : Math.sin(time * 2 + body.x) * .45;
    const torso = .58;
    const upperHeight = height * torso;
    const hip = -height * (1 - torso) + seated * 17 - bob;
    ctx.drawImage(sprite, 0, 0, sprite.naturalWidth, sprite.naturalHeight * torso,
      -width / 2, hip - upperHeight, width, upperHeight + .6);
    const bands = 12;
    for (let band = 0; band < bands; band++) {
      const fraction = band / bands;
      const sourceHeight = sprite.naturalHeight * (1 - torso) / bands;
      const step = gait * fraction * fraction * 5;
      const bend = seated * Math.sin(fraction * Math.PI * .6) * 12;
      ctx.drawImage(sprite, 0, sprite.naturalHeight * torso + band * sourceHeight, sprite.naturalWidth, sourceHeight,
        -width / 2 + step + bend, hip * (1 - fraction), width, -hip / bands + .55);
    }
    ctx.restore();
  }

  function paper(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.15);
    ctx.fillStyle = '#efd5a0';
    ctx.fillRect(-7, -10, 14, 20);
    ctx.fillStyle = '#6d5036';
    for (let i = 0; i < 3; i++) ctx.fillRect(-4, -5 + i * 4, 8 - i, 1);
    ctx.restore();
  }

  function draw(canvas, state, time) {
    const ctx = canvas.getContext('2d');
    const {width, height, host, guests, waiter} = {...Hall, waiter: state.waiter};
    if (!images.hall.naturalWidth) return;
    ctx.drawImage(images.hall, 0, 0, width, height);
    figure(ctx, host, 'merchant', 0, time);
    // The counter edge covers the innkeeper's lower body.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(70, 329); ctx.lineTo(345, 225); ctx.lineTo(377, 245);
    ctx.lineTo(158, 365); ctx.lineTo(158, 411); ctx.lineTo(70, 387);
    ctx.closePath(); ctx.clip();
    ctx.drawImage(images.hall, 0, 0, width, height);
    ctx.restore();
    const actors = state.visitors.filter(v => v.pose !== 'gone').map(v => {
      let seated = ['waiting','ordering','expecting','ordered','drinking'].includes(v.pose) ? 1 : 0;
      if (v.pose === 'sitting') seated = 1 - v.timer / .45;
      if (v.pose === 'standing') seated = Math.min(1, v.timer / .48);
      return {body: v.actor, kind: guests[v.profile].type, seated};
    });
    actors.push({body: waiter.actor, kind: 'server', seated: 0});
    for (const actor of actors.sort((a,b) => a.body.y - b.body.y)) {
      figure(ctx, actor.body, actor.kind, actor.seated, time);
      if (actor.kind === 'server' && ['taking','carrying','handing'].includes(waiter.pose)) {
        paper(ctx, actor.body.x + 21 * actor.body.facing, actor.body.y - 58);
      }
    }
    ctx.fillStyle = `rgba(47,27,36,${Math.max(0,state.elapsed / Hall.shiftSeconds - .6) * .45})`;
    ctx.fillRect(0,0,width,height);
  }
  return {draw};
})();

// Ranger, rendered at a fixed low resolution so the sprites stay crisp at any scale.
const W = 480, H = 270;
const { sin, cos, sqrt, hypot, exp, abs, round, floor, PI, min, max } = Math;
const clamp = (v, lo, hi) => max(lo, min(hi, v));
const square = v => v * v;

function seeded(seed) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
}
function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d');
}
function box(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(round(x), round(y), round(w), round(h));
}

// Bake the backdrop once. Celestial bodies, the dust band, and both layers of
// rings share the same pixel grid and ordered colour steps as the foreground.
function backdrop(warm) {
  const c = surface(W, H), img = c.createImageData(W, H), rnd = seeded(117);
  for (let y = 0; y < H; ++y) {
    for (let x = 0; x < W; ++x) {
      const offset = (y * W + x) * 4;
      const noise = sin(x * .051 + y * .09) + sin(x * .071 - y * .021) +
        .55 * sin(.29 * x + .38 * y) + .25 * sin(.71 * x - .53 * y) + rnd() * .6;
      const lane = (y - 244 + x * .38 + noise * 8 + 15 * cos(x * .034)) / 35;
      const dust = floor(6 * (1 + .19 * noise) / (1 + square(lane))) / 6;
      const sky = floor(8 * (y / H + noise * .018)) / 8;
      let r = 6 + sky * 6 + dust * 21, g = 10 + sky * 9 + dust * 28, b = 28 + sky * 19 + dust * 60;
      if (!warm) {
        const dx = x - 409, dy = y - 19;
        const d = hypot(dx, dy) / 103;
        const u = .966 * dx - .259 * dy, v = .259 * dx + .966 * dy;
        const orbit = hypot(u, v * 4.5);
        const haze = exp(-abs(d - 1) * 4) * .6;
        r += haze * 14; g += haze * 54; b += haze * 119;
        if (d < 1) {
          const z = sqrt(1 - d * d) * 103;
          const light = max(0, (-dx + .35 * dy - z * .65) / 108);
          const bands = sin(.21 * v + z * .033 + noise * .2) + .4 * sin(v * .46 + noise);
          const k = floor(10 * light * (1 + .13 * bands)) / 10;
          const rim = d > .965 ? ((d - .965) * 23) * (.2 + light) : 0;
          r = 8 + k * 36 + 99 * rim;
          g = 14 + k * 77 + 115 * rim;
          b = 35 + k * 125 + 88 * rim;
        }
        if ((d >= 1 || v > 0) && orbit > 122 && orbit < 183) {
          const stripe = (orbit > 131 && orbit < 137) || (orbit > 171 && orbit < 177);
          const k = (stripe ? .13 : .59) * (.8 + sin(orbit * 1.8) * .16 + .1 * noise);
          r += (99 - r) * k; g += (123 - g) * k; b += (179 - b) * k;
        }
      } else {
        const u = x - 364, v = y - 90 + u * .17, d = hypot(u, y - 90);
        const rim = abs(d - 53);
        const disk = abs(v - 5 - .07 * noise) / (8 + abs(u) * .04);
        const plasma = .86 + .12 * sin(v * 2 + noise) + .06 * noise;
        const k = plasma * (exp(-disk * 2) * exp(-abs(u) * .009) * 1.8
          + (d < 53 ? .02 : 1) * (exp(-rim / 17) * .85 + exp(-rim / 3) * .8));
        if (d < 53) { r = 4; g = 4; b = 14; }
        r += 163 * k; g += 68 * k + 20 * k * k; b += 32 * k + 9 * k * k;
      }
      img.data[offset] = r; img.data[offset + 1] = g;
      img.data[offset + 2] = b; img.data[offset + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  return c.canvas;
}

function asteroid(radius, n) {
  const rnd = seeded(n * 6357);
  const s = radius + 2, c = surface(2 * s + 1, 2 * s + 1);
  const palette = ['#0a0c20','#212139','#36324a','#4c4050','#705966','#936f69','#bc8d74','#ebba86'];
  const edge = Array.from({ length: 14 }, () => .72 + rnd() * .28);
  const craters = Array.from({ length: 5 }, () => [rnd() - .55, rnd() - .56, rnd() * .17 + .12]);
  for (let y = -s; y <= s; y++) for (let x = -s; x <= s; x++) {
    const u = x / radius, v = y / radius;
    const a = (Math.atan2(y, x) / (2 * PI) + .5) * edge.length;
    const l = floor(a), f = a - l;
    const d = hypot(u, v) / (edge[l % edge.length] * (1 - f) + edge[(l + 1) % edge.length] * f);
    if (d > 1 + .95 / radius) continue;
    let shade = 3.7 - 1.3 * u - 2.7 * v + .5 * cos(u * 11 + v * 8) +
      .3 * sin(v * 24 - u * 15) + .33 * rnd() - d * d;
    if (d > .85 && v < -.3) shade += 1.2;
    for (const [cx, cy, rad] of craters) {
      const h = hypot(cx - u, cy - v) / rad;
      if (h < 1) shade += h > .78 ? (v < cy ? 1 : -.6) : -1.1 + (v - cy) / rad;
    }
    box(c, s + x, s + y, 1, 1, palette[d > 1 ? 0 : clamp(floor(shade), 1, 7)]);
  }
  return c.canvas;
}

const hull = [
  '   #####',
  '   #WWww##',
  '    #OOWww##',
  '     #ooWWww##',
  '  ####bbowWwws##',
  ' #hssWwbbbwwsbbb######',
  ' #bWWWWwwWWWOOWWWWWWWW###',
  ' ##sswwsbbWWOOWWw#CCcccch##',
  '#bhbbsssbshwoowwwbhhhbbbhhw###',
  '#sWwOwwWWWWWWWWWWWWWWWWWWWWWwW###',
  '#hbbobbwwwWWwwoowwwwwwwwWooowwwwW##',
  ' ##ssbbhbbsssoossssssssssbbbbbss##',
  ' #hwwsbbbwWwwsbbbhhhhhhhhhhhh###',
  ' #bssssbWWWwbb################',
  '  ####bOOwwb##',
  '    #OOwws##',
  '   #WWWs##',
  '  #wwss#',
  '  #####'
];
function spacecraft() {
  const colors = {'#':'#060d21', h:'#171e32', b:'#364461', s:'#7486a1', w:'#b9c7d3',
    W:'#fff5db', O:'#ff9639', o:'#c65329', C:'#caffff', c:'#40becd'};
  const c = surface(36, 19);
  hull.forEach((line, y) => [...line].forEach((v, x) => {
    if (colors[v]) box(c, x, y, 1, 1, colors[v]);
  }));
  return c.canvas;
}

function diamond(ctx, x, y, radius, color) {
  for (let j = -radius; j <= radius; j++) {
    const w = radius - abs(j);
    box(ctx, x - w, y + j, w * 2 + 1, 1, color);
  }
}
function beacon(ctx, x, y, t) {
  const d = round(14 + sin(t * 5) * 2);
  ctx.globalAlpha = .14 + .04 * sin(t * 5);
  diamond(ctx, x, y, d + 4, '#21ebfc');
  ctx.globalAlpha = 1;
  for (const i of [-1, 1]) for (const j of [-1, 1]) {
    box(ctx, x + i * d, y + j * d, -i * 6, j, '#7cfaff');
    box(ctx, x + i * d, y + j * d, i, -j * 6, '#7cfaff');
  }
  diamond(ctx, x, y, 11, '#072739');
  diamond(ctx, x, y, 10, '#3bd5e5');
  diamond(ctx, x, y, 8, '#deffff');
  diamond(ctx, x, y, 6, '#1188af');
  diamond(ctx, x, y, 5, '#0c304e');
  diamond(ctx, x, y, 2, '#8cffff');
}

const digits = [0x7b6f,0x2492,0x73e7,0x73cf,0x5bc9,0x79cf,0x79ef,0x7249,0x7bef,0x7bcf];
function hud(ctx, count, hits, t) {
  box(ctx, 8, 8, 57, 20, '#050c20dc');
  for (let i = 0; i < 3; ++i) {
    diamond(ctx, 19 + i * 17, 17, 6, i < count ? '#9cffff' : '#507798');
    diamond(ctx, 19 + i * 17, 17, 4, i < count ? '#28cbdd' : '#0c2541');
  }
  const color = t > .6 ? '#ff7655' : '#ffbf74';
  box(ctx, W - 52, 8, 44, 20, '#050c20dc');
  // Impact counter, independent of the language and installed fonts.
  const impact = ['1000101','0100010','0011100','0011100','0011100','0100010','1000101'];
  impact.forEach((line, j) => [...line].forEach((bit, i) => {
    if (bit === '1') box(ctx, W - 48 + i * 2, 11 + j * 2, 2, 2, color);
  }));
  [...String(min(hits, 99)).padStart(2,'0')].forEach((num, digit) => {
    for (let i = 0; i < 15; i++) {
      if (digits[num] & 1 << (14 - i)) box(ctx, W - 29 + 9 * digit + i % 3 * 2, 13 + 2 * floor(i/3), 2, 2, color);
    }
  });
}

export function startFlight(canvas, {lang, onComplete, onBeacon, sound = () => {}, assist = false, plan, variant = 0}) {
  const ctx = canvas.getContext('2d'), rnd = seeded(12 + variant);
  const sky = backdrop(variant === 1), hullSprite = spacecraft();
  const rocks = [], particles = [], stars = [];
  const ship = {x: 82, y: 139, vx: 0, vy: 0};
  let target = {x: 318, y: variant ? 157 : 85}, t = 0, hits = 0, count = 0, immunity = 0, escape = 0;
  let crossing = null;
  let seed = 4, last, raf, paused = false, finished = false, modal = false;
  const keys = new Set(), listeners = new AbortController();
  const previousTouchAction = canvas.style.touchAction;
  let pointer;
  canvas.style.touchAction = 'none';
  ctx.imageSmoothingEnabled = false;

  for (let n = 0; n < 275; n++) stars.push({
    x: rnd() * W, y: rnd() * H, depth: rnd() ** 2, phase: rnd() * 7
  });
  function addRock(x, y, r) {
    rocks.push({x, y, r, phase: rnd() * PI * 2, sprite: asteroid(r, ++seed)});
  }
  addRock(182, 190, 21);
  addRock(225, 53, 13);
  addRock(340, 211, 14);
  addRock(428, 131, 25);
  function burst(x, y, colors) {
    for (let i = 0; i < 28; ++i) {
      const a = rnd() * 2 * PI, v = 17 + rnd() * 74;
      particles.push({x, y, vx: cos(a) * v - 21, vy: sin(a) * v, life: rnd() * .53 + .15,
        color: colors[floor(rnd() * colors.length)]});
    }
  }
  function nextBeacon() {
    const x = max(W + 18, ship.x + 290);
    const lanes = variant ? [[157,100,210],[60,88,111],[214,185,148]] :
        [[85,121,165,205],[202,170,223,141],[106,64,142,181]];
    const levels = lanes[count];
    // Both rocks and beacons have the same scroll velocity, so this space stays safe.
    const y = levels.find(y => rocks.every(r => hypot(r.x - x, r.y - y) > 48 + r.r));
    target = {x: y ? x : x + 86, y: y ?? levels[0]};
  }
  function update(dt) {
    const speed = assist ? 40 : variant ? 79 : plan==="brake"?49:65;
    if (crossing) crossing.age += dt;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if ((p.life -= dt) <= 0) particles.splice(i, 1);
    }
    for (const star of stars) {
      star.x -= dt * (4 + star.depth * 23 + escape * 575);
      if (star.x < 0) star.x += W;
    }
    for (const rock of rocks) rock.x -= dt * (speed + escape * 155);
    if (count === 3) {
      escape += dt * (variant ? .68 : 1);
      ship.x += dt * 1430 * escape;
      return;
    }
    t += dt;
    immunity = max(0, immunity - dt);
    const direction = (a,b) => Number(keys.has(a) || keys.has(b));
    let dx = direction('ArrowRight','KeyD') - direction('ArrowLeft','KeyA');
    let dy = direction('ArrowDown','KeyS') - direction('ArrowUp','KeyW');
    if (pointer) {
      dx = (pointer.x - ship.x) / 19;
      dy = (pointer.y - ship.y) / 19;
    }
    const scale = 170 / max(1, hypot(dx, dy));
    const friction = 1 - exp(-dt * 16);
    ship.vx += (dx * scale - ship.vx) * friction;
    ship.vy += (dy * scale - ship.vy) * friction;
    ship.x = clamp(ship.x + ship.vx * dt, 23, W - 20);
    ship.y = clamp(ship.y + ship.vy * dt, 32, H - 14);
    target.x -= speed * dt;
    if (rocks[0]?.x < -29) rocks.shift();
    if (!rocks.length || rocks.at(-1).x < W - (assist ? 89 : 48)) {
      const x = W + 32, r = 12 + floor(rnd() * 15);
      let y = 43 + rnd() * 200;
      if (hypot(x - target.x, y - target.y) < 57 + r) y = target.y > H / 2 ? 61 : H - 52;
      addRock(x, y, r);
    }
    for (const rock of rocks) {
      const dy = ship.y - rock.y - sin(t * 1.2 + rock.phase) * 7;
      if (!immunity && hypot((ship.x - rock.x) * .88, dy) < rock.r * .83 + 5) {
        immunity = 1.35;
        hits++;
        ship.vx = -120;
        ship.vy = dy > 0 ? 115 : -115;
        burst(ship.x, ship.y, ['#ff6537', '#ffaf52', '#fff1b3']);
        sound('hit');
      }
    }
    if (hypot(ship.x - target.x, ship.y - target.y) < (assist || plan==="scope" ? 32 : 21)) {
      count++;
      if (variant) crossing = {age:0, y:target.y};
      onBeacon?.(count);
      burst(target.x, target.y, ['#3bdeed','#abffff','#f6ffff']);
      sound(count === 3 ? 'complete' : 'pickup');
      if (count < 3) nextBeacon();
    } else if (target.x < -20) nextBeacon();
  }

  function draw() {
    ctx.drawImage(sky, 0, 0);
    for (const s of stars) {
      if (variant === 1 && hypot(s.x - 364, s.y - 90 + (s.x - 364) * .17) < 54) continue;
      const twinkle = sin(s.phase + t * 2.2);
      ctx.globalAlpha = .31 + .48 * s.depth + .18 * twinkle;
      box(ctx, s.x, s.y, 1 + escape * 39 * s.depth, 1, '#e5fbff');
      if (s.depth > .91 && twinkle > .25) {
        ctx.globalAlpha = .36;
        box(ctx, s.x, s.y - 1, 1, 3, '#abe3ff');
        box(ctx, s.x - 1, s.y, 3, 1, '#abe3ff');
      }
    }
    ctx.globalAlpha = 1;
    if (crossing && crossing.age < 1.4) {
      // Four smaller, distant transports follow the lane opened by the beacon.
      for (let i = 0; i < 4; i++) {
        const x = round(crossing.age * 485 - i * 42 - 25);
        const y = crossing.y + (i % 2 ? 23 : -23) + (i < 2 ? 0 : 9);
        box(ctx,x-18,y,22,1,'#5cb7ec');
        box(ctx,x-5,y,6,1,'#d2f7fa');
        box(ctx,x,y-2,14,5,'#6b83b1');
        box(ctx,x+1,y-2,12,2,'#f1f5dd');
        box(ctx,x+14,y-1,3,3,'#ffb363');
        box(ctx,x+2,y-4,3,9,'#9eb6dc');
      }
    }
    for (const r of rocks) {
      const y = round(r.y + sin(t * 1.2 + r.phase) * 7);
      ctx.drawImage(r.sprite, round(r.x) - r.r - 2, y - r.r - 2);
    }
    if (count < 3) {
      if (target.x < W - 17) beacon(ctx, round(target.x), target.y, t);
      else for (let j = -5; j <= 5; j++) box(ctx, W - 9 - abs(j), target.y + j, 3, 1, '#78ffff');
    }
    const x = round(ship.x), y = round(ship.y);
    const flame = round(10 + 3 * sin((t + escape) * 38) + ship.vx / 22 + escape * 155);
    for (const offset of [-3, 0, 3]) {
      const w = offset ? flame * .64 : flame;
      box(ctx, x - 16, y + offset - 1, -w, 3, '#e65730');
      box(ctx, x - 16, y + offset, -w - 3, 1, '#ffbc46');
      box(ctx, x - 16, y + offset, -w / 2, 1, '#fff5ac');
    }
    if (immunity > 0 && sin(t * 36) > 0) ctx.globalAlpha = .52;
    ctx.drawImage(hullSprite, x - 17, y - 9);
    ctx.globalAlpha = 1;
    for (const p of particles) box(ctx, p.x, p.y, p.life > .34 ? 2 : 1, 1, p.color);
    if (immunity > 1.17) box(ctx, 0, 0, W, H, '#f946222e');
    hud(ctx, count, hits, immunity);
    if (paused) {
      box(ctx, 0, 0, W, H, '#0306199c');
      ctx.textAlign = 'center';
      ctx.font = 'bold 14px monospace';
      ctx.fillStyle = '#ffe6ba';
      ctx.fillText(lang === 'zh' ? '飞行暂停' : 'FLIGHT PAUSED', W / 2, H / 2);
    }
  }

  const on = (obj, event, fn) => obj.addEventListener(event, fn, {signal: listeners.signal});
  function resetInput() {
    keys.clear();
    pointer = undefined;
    last = undefined;
  }
  function stop() {
    cancelAnimationFrame(raf);
    listeners.abort();
    canvas.style.touchAction = previousTouchAction;
    resetInput();
    finished = true;
  }
  function frame(now) {
    if (finished) return;
    if (!paused) {
      const dt = min(.05, (now - (last ?? now)) / 1000);
      last = now;
      update(dt);
      draw();
      if (escape >= .92) {
        stop();
        onComplete({hits, seconds: Math.round(t * 10) / 10});
        return;
      }
    }
    raf = requestAnimationFrame(frame);
  }
  function pause(value) {
    resetInput();
    paused = value || modal;
    draw();
  }
  on(window, 'blur', () => pause(true));
  on(window, 'focus', () => pause(document.hidden));
  on(document, 'visibilitychange', () => pause(document.hidden || !document.hasFocus()));
  on(window, 'keydown', e => {
    if (modal || e.metaKey || e.ctrlKey || e.altKey || e.target?.closest?.('input, textarea, select, [contenteditable]')) return;
    if (!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(e.code)) return;
    e.preventDefault();
    pointer = undefined;
    keys.add(e.code);
  });
  on(window, 'keyup', e => keys.delete(e.code));
  on(document, 'focusin', e => {
    if (e.target?.closest?.('input, textarea, select, [contenteditable]')) resetInput();
  });
  function move(e) {
    if (pointer?.id !== e.pointerId) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - rect.left) / rect.width * W;
    pointer.y = (e.clientY - rect.top) / rect.height * H;
  }
  on(canvas, 'pointerdown', e => {
    if (!e.isPrimary || e.button) return;
    if (paused && !document.hidden) pause(false);
    canvas.setPointerCapture(e.pointerId);
    pointer = {id: e.pointerId};
    move(e);
  });
  on(canvas, 'pointermove', move);
  on(canvas, 'lostpointercapture', e => { if (pointer?.id === e.pointerId) pointer = undefined; });
  draw();
  raf = requestAnimationFrame(frame);
  stop.setModal = (visible) => {
    modal = visible;
    pause(document.hidden);
  };
  stop.setLanguage = (value) => { lang = value; draw(); };
  stop.telemetry=()=>({hits,beacons:count,seconds:Math.round(t),shipY:Math.round(ship.y),targetY:Math.round(target.y)})
  stop.setAssist = (value) => { assist = value; };
  return stop;
}

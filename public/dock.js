// Endurance docking, seen from a chase camera rolling with the Lander.
const TARGET = 68, MAX = 100, ACCEL = 30
const { PI, abs, max, min, sin, cos, floor, round, exp, hypot } = Math

function rect(c, x, y, w, h, fill) {
  c.fillStyle = fill
  c.fillRect(round(x), round(y), w, h)
}
function surface(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  return c
}

// Bake the ice clouds, atmospheric rim and stars once, on the same pixel grid as the ships.
function planet() {
  const c = surface(480, 270)
  const img = c.createImageData(480, 270)
  let s = 11
  const rnd = () => (s = s * 16807 % 2147483647) / 2147483647
  for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
    const off = (y * 480 + x) * 4
    const d = 640 - hypot(x - 568, y - 700)
    const u = (x - 30) * .027, v = d * .32
    const haze = exp(-abs(d) / 21) + exp(-abs(d) / 3) * 1.25
    const shadow = min(1, .24 + x / 430)
    const dust = .5 + .5 * sin(u + v * .06 + 1.5 * sin(v * .05))
    let r = 5 + dust * 6, g = 11 + dust * 8, b = 27 + dust * 13
    if (d > 0) {
      const cloud = sin(v + 2 * cos(u * .7 + v * .34) + sin(v * 1.8 + u * 3)) +
        .48 * cos(3 * v - u) + .6 * sin(2 * u + 9 * v) + rnd() * .75
      const ice = min(1, max(0, floor(4 + 1.6 * cloud) / 8)) * shadow * max(.1, 1 - d / 195)
      r = 33 + 120 * ice
      g = 62 + 128 * ice
      b = 109 + 125 * ice
    } else if (rnd() > .992 && d < -5) {
      const k = rnd()
      r += 167 * k; g += 174 * k; b += 203 * k
    }
    img.data[off] = r + 76 * haze * shadow
    img.data[off + 1] = g + 153 * haze * shadow
    img.data[off + 2] = b + 212 * haze * shadow
    img.data[off + 3] = 255
  }
  c.putImageData(img, 0, 0)
  return c.canvas
}

// Twelve modules, one torn away. The open end is still venting into space.
function endurance() {
  const c = surface(216, 216)
  const dark = '#0d182c', steel = '#586b83', light = '#e2dfcc', gold = '#ef9c46'
  const box = (x,y,w,h,color) => rect(c,x,y,w,h,color)
  c.translate(108,108)
  for (let i = 0; i < 12; i++) {
    c.save()
    c.rotate(i * PI / 6)
    if (i % 3 === 0) {
      box(-6,-79,12,79,dark)
      box(-4,-75,8,69,steel)
      box(-4,-69,2,58,light)
      box(1,-69,2,58,'#1e2d45')
      for (let y = -66; y < -12; y += 9) box(-5,y,10,2,'#a0afbc')
      box(-7,-41,14,9,dark)
      box(-6,-40,11,6,'#a4b2be')
      box(-6,-40,2,6,gold)
    }
    if (i === 2) {
      for (const side of [-1,1]) {
        for (let k = 0; k < 4; k++) {
          const w = [9,5,6,11][k]
          box(side > 0 ? 22-w : -22, -87+k*4,w,3,steel)
          box(side > 0 ? 22-w : -24+w,-87+k*4,3,2,'#ff833c')
        }
      }
    } else {
      box(-22,-83,44,10,dark)
      box(-21,-81,42,6,'#8195a7')
      box(-17,-88,34,22,dark)
      box(-14,-91,28,28,dark)
      box(-15,-87,30,19,steel)
      box(-12,-89,24,23,steel)
      box(-14,-86,25,13,'#acbac6')
      box(-12,-89,24,3,light)
      box(-12,-88,2,18,'#fff4db')
      box(-13,-71,24,3,'#37485f')
      box(-10,-67,18,2,'#293950')
      box(8,-87,2,19,'#465871')
      box(-13,-83,26,2,i % 3 === 1 ? gold : '#d9e3e9')
      box(-8,-80,14,7,'#263950')
      for (let j=0;j<3;j++) box(-7+5*j,-79,3,4,i % 3 ? '#abbcc0' : '#ffd67b')
      box(10,-78,3,4,light)
      if (i % 2 === 1) {
        box(-6,-97,12,6,'#3b516b')
        box(-5,-97,10,2,'#91abc4')
        box(-3,-96,6,3,'#172639')
      }
      if (i === 1 || i === 3) {
        const x = i === 1 ? 10 : -17
        box(x,-85,7,17,'#4e373c')
        box(x,-79,6,7,'#ec5221')
        box(x+1,-78,4,3,'#ffde7f')
      }
    }
    c.restore()
  }
  for (let i = 0; i < 8; i++) {
    c.rotate(PI/4)
    box(-7,-17,14,12,dark)
    box(-6,-15,12,10,'#bdc9d2')
    box(-5,-14,9,3,steel)
    box(-2,-14,4,2,gold)
    box(-4,-9,8,10,dark)
  }
  return c.canvas
}

function lander() {
  const c = surface(60,48)
  const box = (x,y,w,h,color)=>rect(c,x,y,w,h,color)
  const dark='#0b1529', grey='#586981', white='#edeada'
  // Cab between twin cargo arms and maneuvering jets.
  box(11,13,38,22,dark)
  box(14,16,32,15,grey)
  box(20,6,20,28,dark)
  box(23,3,14,31,dark)
  box(22,8,16,23,white)
  box(24,5,12,7,white)
  box(23,11,14,8,grey)
  box(25,12,10,5,dark)
  box(26,12,8,2,'#95daec')
  box(29,12,2,6,dark)
  box(24,21,12,2,'#9ba4ae')
  box(25,26,10,6,grey)
  for (let j = 0; j<2; j++) {
    if (j) { c.translate(60,0); c.scale(-1,1) }
    box(5,8,11,33,dark)
    box(2,14,17,22,dark)
    box(6,10,8,28,'#97a9b9')
    box(4,15,12,17,'#c5cbd0')
    box(6,10,8,6,white)
    box(4,15,3,16,white)
    box(4,21,12,4,'#fa963b')
    box(10,27,5,4,grey)
    box(6,34,9,5,'#334461')
    box(7,37,7,2,'#74efff')
    box(17,29,5,8,grey)
    box(17,34,5,2,white)
  }
  return c.canvas
}

export function startDock(canvas, { lang='zh', onComplete, sound=()=>{}, assist=false, plan }) {
  const c = canvas.getContext('2d')
  c.imageSmoothingEnabled = false
  const sky = planet(), station = endurance(), ship = lander()
  const input = new AbortController()
  const on = (target,event,handler) => target.addEventListener(event,handler,{signal:input.signal})
  const touch = canvas.style.touchAction
  canvas.style.touchAction = 'none'
  const green = '#80ffb9', yellow = '#ffbe70', pale = '#e6f2ff', blue = '#80eaff'
  const text = (zh,en) => lang === 'zh' ? zh : en
  let clamps=0
  const required=plan==='trim'?2:3
  const band = () => assist ? 15 : (plan==='gyro'?2:1)*(6-clamps)
  const inBand = () => abs(speed-TARGET) <= band()
  let elapsed=0, last, angle=0, start=0, speed=0, attempts=0, source=null, end=null
  let stopped=false, modal=false, blurred=false, raf, failed=0, slow=false
  const drawText = (label,x,y,color,align='left',size=12)=>{
    c.font = size+'px Pixel, monospace'
    c.textAlign = align
    c.fillStyle = color
    c.fillText(label,x,y)
  }
  function readSpeed(now) {
    const wasReady = inBand()
    speed = min(MAX, (ACCEL+clamps*9) * (now - start) / 1000)
    if (!wasReady && inBand()) sound('pickup')
  }
  function press(key) {
    if (modal || document.hidden || end!==null || source!==null || stopped) return
    blurred=false
    source=key
    start=performance.now()
    speed=0
    failed=0
    sound('tune')
  }
  function release(key) {
    if (source!==key) return
    source=null
    readSpeed(performance.now())
    attempts++
    if (inBand()) {
      clamps++
      if(clamps<required){
        speed=0
        sound('transmit')
        return
      }
      end=elapsed
      speed=TARGET
      sound('complete')
    } else {
      failed=1.35
      slow=speed<TARGET
      sound('hit')
    }
  }
  function sprite(img,x,y,a,scale) {
    c.save()
    c.translate(round(x),round(y))
    c.rotate(a)
    const w=round(img.width * scale/2), h=round(img.height * scale/2)
    c.drawImage(img,-w,-h,2*w,2*h)
    c.restore()
  }
  function draw() {
    const locked=end!==null
    const progress = locked ? min(1,(elapsed-end)/.99) : 0
    const dock = progress*progress*(3-2*progress)
    const x=240, y=101
    c.drawImage(sky,0,0)
    // Slow-motion telemetry: camera spin cancels the station spin at matching RPM.
    sprite(station,x,y,angle,.89+dock*.12)
    const vent=angle-PI/6
    for (let i=1; i<=48; i++) {
      const f=(elapsed*.52+i*.317)%1
      const a=vent+sin(i*11)*f*.36-f*.64
      const r=71+f*52
      c.globalAlpha=1-f*f
      rect(c,x+cos(a)*r,y+sin(a)*r,i%4===0?3:1,i%2===0?2:1,i%3 ? '#ff8c37' : '#fff69e')
    }
    c.globalAlpha=1
    const shipX=x-(1-dock)*127, shipY=y+(1-dock)*45
    const mark=locked || inBand()?green:blue
    if (progress < .8) {
      for(let i=3;i<16;i++) rect(c,x-i*7.25,y+i*2.55,3,1,mark)
      for(const dx of [-1,1]) for(const dy of [-1,1]) {
        rect(c,x+dx*20,y+dy*20,-dx*7,2,mark)
        rect(c,x+dx*20,y+dy*20,2,-dy*7,mark)
      }
    }
    const tilt = (1-dock)*1.23 + dock*angle
    const scale=1.15-.52*dock
    if (source!==null || locked && progress < .88) {
      c.save()
      c.translate(round(shipX),round(shipY))
      c.rotate(tilt)
      for (const dx of [-20,20]) {
        rect(c,dx*scale-3,15*scale,6,8+round(2*sin(elapsed*49)),blue)
        rect(c,dx*scale-1,15*scale,2,6,pale)
      }
      c.restore()
    }
    sprite(ship,shipX,shipY,tilt,scale)
    rect(c,0,0,95,43,'#040b20cc')
    rect(c,385,0,95,43,'#040b20cc')
    drawText(text('永恒号','ENDURANCE'),10,16,yellow)
    drawText(TARGET+' RPM',10,35,pale,'left',16)
    drawText(text('登陆艇','LANDER'),470,16,blue,'right')
    drawText(round(speed)+' RPM',470,35,locked||inBand()?green:pale,'right',16)

    rect(c,0,201,480,69,'#030a20ef')
    rect(c,0,201,480,1,'#506385')
    const px = n => round(40+4*n)
    const margin=band()
    for(let n=0;n<=100;n+=5) {
      rect(c,px(n),224,1,n%10?3:6,'#7286af')
      if(n%20===0) drawText(n,px(n),218,'#b5c7e2','center',10)
    }
    rect(c,40,229,400,11,'#334668')
    rect(c,px(TARGET-margin),229,margin*8,11,'#28b679')
    rect(c,px(TARGET-margin),229,margin*8,2,green)
    rect(c,px(TARGET)-1,227,2,15,green)
    const cursor=px(speed)
    rect(c,cursor-2,224,5,21,'#061127')
    rect(c,cursor-1,224,3,21,pale)
    for(let j=0;j<6;j++)rect(c,cursor-5+j,220+j,11-2*j,1,pale)

    for(let i=0;i<3;i++)rect(c,16+i*14,250,11,6,locked||i<clamps?green:i===2&&required===2?blue:'#4c618b')
    const over = speed>TARGET+margin
    let label=text('卡爪 '+(clamps+1)+' · 按住加速','CLAMP '+(clamps+1)+' · HOLD TO SPIN'), color=pale
    if (locked) { label=progress<1?text('同步完成','IN SYNC'):text('对接成功','DOCKED'); color=green }
    else if(failed>0) {
      label=slow?text('过早松开，再试一次','TOO SLOW / TRY AGAIN'):text('转速过高，再试一次','TOO FAST / TRY AGAIN')
      color=yellow
    } else if(source!==null && inBand()) {
      label=text('现在松开','RELEASE NOW'); color=green
    } else if(source!==null && over) {
      label=text('松开重试','RELEASE TO RETRY'); color=yellow
    } else if(source!==null) {
      label=text('继续按住','KEEP HOLDING'); color=blue
    }
    drawText(label,240,261,color,'center')
    if (modal || blurred) {
      rect(c,0,0,480,270,'#03091cb9')
      drawText(text('对接暂停','DOCKING PAUSED'),240,140,pale,'center',16)
    }
  }
  function frame(now) {
    if (stopped) return
    if (!modal && !blurred) {
      const dt=min(.08,(now-(last??now))/1000)
      last=now
      elapsed+=dt
      failed=max(0,failed-dt)
      if (source!==null) readSpeed(max(now,start))
      else if (end===null) speed=max(0,speed-145*dt)
      angle+=(TARGET-speed)*.031*dt
      draw()
      if (end!==null && elapsed-end>1.55) {
        stop()
        onComplete({attempts,seconds:round(elapsed*10)/10})
        return
      }
    }
    raf=requestAnimationFrame(frame)
  }
  function pause() {
    source=null
    if (end===null) speed=0
    last=undefined
    draw()
  }
  on(window,'blur',()=>{blurred=true;pause()})
  on(window,'focus',()=>{blurred=document.hidden;pause()})
  on(document,'visibilitychange',()=>{blurred=document.hidden;pause()})
  on(window,'keydown',e=>{
    if (modal || e.code!=='Space' || e.metaKey || e.ctrlKey || e.altKey ||
      e.target?.closest?.('input,textarea,select,button,[contenteditable]')) return
    e.preventDefault()
    if (!e.repeat) press('key')
  })
  on(window,'keyup',e=>{if(e.code==='Space')release('key')})
  on(canvas,'pointerdown',e=>{
    if (!e.isPrimary || e.button) return
    canvas.setPointerCapture(e.pointerId)
    press(e.pointerId)
  })
  on(canvas,'pointerup',e=>release(e.pointerId))
  on(canvas,'lostpointercapture',e=>{if(source===e.pointerId)pause()})
  on(canvas,'contextmenu',e=>e.preventDefault())
  function stop() {
    stopped=true
    cancelAnimationFrame(raf)
    input.abort()
    canvas.style.touchAction=touch
  }
  stop.setModal=visible=>{modal=visible;pause()}
  stop.setLanguage=value=>{lang=value;draw()}
  stop.telemetry=()=>({rpm:round(speed),clamps,required,attempts,band:band()})
  stop.setAssist=value=>{assist=value;draw()}
  draw()
  raf=requestAnimationFrame(frame)
  return stop
}

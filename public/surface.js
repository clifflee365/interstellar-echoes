// Fixed-height side view. Distances and collision envelopes are in canvas pixels.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const floor=215, width=480, height=270
const {sin,cos,round,abs}=Math
const iceGaps=[[355,414],[505,581],[700,766],[872,946]]
const debris=[222,391,561,803,1010]

export function startSurface(canvas,{kind,lang,assist,plan,sound,onComplete}) {
  const ice=kind==='ice'
  const t=(zh,en)=>lang==='zh'?zh:en
  const touch=matchMedia('(pointer:coarse)').matches
  const c=canvas.getContext('2d')
  c.imageSmoothingEnabled=false
  const landscape=new Image()
  landscape.src=ice?'art/mann.png':'art/miller.png'
  const input=new AbortController(),held=new Set()
  const on=(node,event,fn)=>node.addEventListener(event,fn,{signal:input.signal})
  const keys={KeyA:'left',ArrowLeft:'left',ArrowRight:'right',KeyD:'right',KeyW:'jump',ArrowUp:'jump',Space:'jump',KeyJ:'jump',KeyK:'use',KeyE:'use'}
  const buttons=[...document.querySelectorAll('[data-move]')]
  let x,y,vy,vx,direction,time,remaining,phase,hits=0,attempts=0,guard,wind,open,cool,stun,progress,mann,shake,combo
  let camera,feet,frameId,last,modal=false,done=false,running,checkpoint=false,flash,flashTime,care,wave
  const warning=()=>assist?.72:.38
  const limit=()=>ice?22+(plan==='tank'?12:0):32
  const tell=(s,duration=1)=>{flash=s;flashTime=duration}
  const telemetry=()=>({phase,secondsLeft:Math.ceil(remaining),position:round(x),hits,attempts,counters:combo,progress:round(progress*100)})
  function reset() {
    running=false;time=0;guard=0;wind=1.8;open=0;cool=0;stun=0;progress=0;shake=0;combo=checkpoint?3:0
    phase=ice?(checkpoint?'radio':'duel'):'out'
    x=ice?160:86;y=floor;camera=0;vx=vy=0;direction=1;mann=310;flashTime=0;care=0;feet=0;wave=760
    remaining=limit();held.clear()
  }
  reset()
  function fail(){
    sound('hit');attempts++;reset()
    tell(t('再试一次','Try again'),1.4)
  }
  function succeed(){
    if(phase==='won')return
    phase='won';tell(ice?t('布兰德！听得到吗？','Brand! Do you copy?'):t('舱门已关闭','Hatch sealed'),2)
    sound('complete')
  }
  function press(key){
    if(modal||document.hidden||done||phase==='won'||held.has(key))return
    held.add(key)
    running=true
    if(stun>0)return
    if(key==='jump' && y===floor && phase!=='duel'){
      vy=ice && plan==='jets' ? -375 : -315
      sound('tune')
    }
    if(key==='use' && phase==='duel' && cool<=0) {
      if(open>0) {
        open=0; combo++;mann+=36;shake=.1;wind=1.6+.35*sin(combo*5);guard=0
        tell(t('推开！','Counter!'),.55);sound('pickup')
        if(combo===3){
          phase='radio';checkpoint=true;remaining=limit();vx=0
          tell(t('面罩破裂！找回通讯器 →','Visor cracked! Find radio →'),1.7)
        }
      } else {
        guard=assist?.88:.48
        cool=guard+.32
        sound('tune')
      }
    }
  }
  function release(key){held.delete(key)}
  on(window,'keydown',e=>{
    const k=keys[e.code]
    if(!k || modal || e.ctrlKey || e.metaKey || e.target.closest?.('input,textarea,button:not([data-move])'))return
    e.preventDefault()
    if(!e.repeat)press(k)
  })
  on(window,'keyup',e=>release(keys[e.code]))
  buttons.forEach(b=>{
    const k=b.dataset.move
    on(b,'pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(k)})
    on(b,'pointerup',()=>release(k))
    on(b,'pointercancel',()=>release(k))
    on(b,'lostpointercapture',()=>release(k))
    on(b,'contextmenu',e=>e.preventDefault())
    on(b,'click',e=>{if(e.detail===0){press(k);release(k)}})
  })
  function stopInput(){held.clear();last=undefined}
  on(window,'blur',stopInput)
  on(document,'visibilitychange',stopInput)
  const near=()=>phase==='out'?abs(x-1140)<(plan==='winch'?90:32):phase==='radio'&&abs(x-1075)<32
  function collision(){
    hits++;shake=.22;stun=.4;sound('hit')
  }
  function duel(dt) {
    const d=Number(held.has('right'))-Number(held.has('left'))
    x=clamp(x+d*dt*85,35,265)
    mann+=(x+67-mann)*dt*4
    if(open>0) {
      open-=dt
      if(open<=0)wind=1.2
      return
    }
    wind-=dt
    if(wind<=0) {
      mann=x+27
      if(guard>0) {
        open=assist?1.35:.84;cool=0;guard=0;sound('pickup');shake=.09
      } else {
        x-=30;collision();wind=1.55
        if(x<24)fail()
      }
    }
  }
  function run(dt){
    remaining-=dt*(assist?.58:1)
    if(remaining<=0){fail();return}
    const move=Number(held.has('right'))-Number(held.has('left'))
    if(move)direction=move
    const pace=ice?134:(phase==='home'?98:115)*(plan==='fins'?1.25:1)
    vx+=(move*pace-vx)*Math.min(1,dt*(ice?9:14))
    feet+=abs(vx)*dt*.065
    const prev=x
    x=clamp(x+vx*dt,45,1200)
    vy+=735*dt
    y=Math.min(floor,y+vy*dt)
    if(y===floor)vy=0
    if(ice) {
      for(const [a,b] of iceGaps) {
        if(x>a && x<b && y===floor){
          collision();x=a-26;vx=0;remaining-=2
          tell(t('跌落！氧气 −2 s','Slip! O₂ −2 s'))
        }
      }
    } else {
      for(const rock of debris) {
        if(abs(x-rock)<19 && y>floor-20){
          x=prev<rock?rock-19:rock+19;vx=0
          tell(t('跳过残骸','Jump the debris'),.28)
        }
      }
      wave-=dt*(assist?76:104)
      if(wave<camera-50)wave=camera+560
      if(abs(wave-x)<16 && y>floor-23 && care<=0){
        collision();care=1.25;remaining-=1;vx=-80
        tell(t('跳过浪头！','Jump the crest!'))
      }
    }
    if(near() && held.has('use') && y===floor){
      progress+=dt/(ice?1.05:.72)
      if(progress>=1){
        if(ice)succeed()
        else {
          phase='home';progress=0;direction=-1
          tell(t('带她回到左侧舱门！','Return to the left hatch!'),1.7);sound('pickup')
        }
      }
    } else progress=Math.max(0,progress-1.5*dt)
    if(phase==='home'&&x<95)succeed()
    camera=clamp(camera+((x-(phase==='home'?315:150))-camera)*6*dt,0,785)
  }
  function update(dt) {
    if(!running)return
    time+=dt
    for(const b of buttons)b.classList.toggle('down',held.has(b.dataset.move))
    if(phase==='won'){
      flashTime-=dt
      if(flashTime<=.7){stop();onComplete({seconds:round(time),hits,retries:attempts,margin:Math.ceil(remaining)})}
      return
    }
    guard-=dt;cool-=dt;stun-=dt;care-=dt;shake-=dt;flashTime-=dt
    if(stun>0)return
    if(phase==='duel')duel(dt)
    else run(dt)
  }

  function rect(a,b,w,h,col) {c.fillStyle=col;c.fillRect(round(a),round(b),round(w),round(h))}
  function label(str,x,y,col='#f4f7ff',size=12,align='center'){
    c.fillStyle=col;c.font=size+'px Pixel, monospace';c.textAlign=align;c.fillText(str,round(x),round(y))
  }
  const ink='#0d1a36',white='#effcff',blue='#70efff',gold='#ffbe69',red='#ff7668'
  function limb(a,b,x2,y2,w,col) {
    const n=Math.ceil(Math.hypot(x2-a,y2-b))
    for(let i=0;i<=n;i++)rect(a+(x2-a)*i/n-w/2,b+(y2-b)*i/n-w/2,w,w,col)
  }
  function astronaut(cx,cy,dir,trim,step,pose=0,scale=1) {
    c.save();c.translate(round(cx),round(cy));c.scale(dir*scale,scale)
    const swing=round(sin(step)*6)
    for(const side of [-1,1]){
      const toe=side*(5+swing),knee=side*4+swing*.4+2
      const foot=-3-Math.max(0,side*cos(step)*5)*(step?1:0)
      const fabric=side===1?'#d3e1eb':'#889eb1'
      limb(side*4,-18,knee,-10,9,ink);limb(knee,-10,toe,foot,8,ink)
      limb(side*4,-18,knee,-10,6,fabric);limb(knee,-10,toe,foot,5,fabric)
      rect(toe-3,foot,10,4,ink);rect(knee-2,-12,6,3,'#576b85')
    }
    rect(-14,-36,13,21,ink);rect(-13,-34,7,16,'#728ba3');rect(-13,-30,6,2,trim)
    rect(-10,-35,21,21,ink);rect(-9,-34,18,17,'#9db3c5');rect(-6,-34,15,14,white)
    rect(2,-30,7,8,'#3e5268');rect(4,-29,3,2,trim)
    rect(-9,-49,21,14,ink);rect(-6,-52,15,20,ink)
    rect(-8,-48,18,12,'#b8ccda');rect(-5,-51,13,17,white);rect(-8,-46,20,11,ink)
    rect(-4,-45,15,8,'#172b43');rect(-3,-45,14,3,'#597e99')
    rect(3,-44,6,2,trim);rect(-8,-43,3,5,trim)
    const hand=pose===2?24:pose===1?12:4-swing, hy=pose===1?-39:pose===2?-30:-17
    limb(-5,-31,hand*.34,-23,9,ink);limb(hand*.34,-23,hand,hy,8,ink)
    limb(-5,-31,hand*.34,-23,6,white);limb(hand*.34,-23,hand,hy,5,'#b2c7d2')
    rect(-9,-31,8,4,trim);rect(hand-2,hy-2,6,6,ink)
    c.restore()
  }
  function robot(){
    c.save();c.translate(round(x),round(y));c.scale(direction,1)
    for(let i=0;i<4;i++){
      const off=round(Math.sin(feet+i*1.6)*9)
      const a=(i-1.5)*7
      limb(a,-25,a+off,-4,8,'#122136');limb(a,-25,a+off,-4,5,'#778b9e')
      rect(a+off-3,-5,8,4,ink)
      rect(a-4,-44,8,28,'#131d30');rect(a-3,-43,6,25,'#8293a0');rect(a-3,-42,2,23,'#cce5ef')
    }
    rect(-10,-38,21,8,ink);rect(-7,-36,12,2,blue);rect(7,-34,1,1,white)
    if(phase==='home'||phase==='won')astronaut(3,-43,1,gold,0,0,.67)
    c.restore()
  }
  function draw(){
    rect(0,0,width,height,'#526d90')
    if(landscape.naturalWidth)c.drawImage(landscape,-camera*.13,-62,590,334)
    rect(0,0,480,270,ice?'#11234335':'#0a3e5929')
    c.save()
    if(shake>0)c.translate(round(3*cos(time*135)),round(2*sin(time*99)))
    c.translate(-round(camera),0)
    if(ice){
      for(let i=0;i<88;i++){
        const xx=camera-.33*camera+(i*91-time*75%480)%560
        rect(xx+camera*.33,40+i*31%175,3,1,'#eeffffbb')
      }
      rect(0,floor,1280,70,'#1d3551')
      for(const [a,b] of [[26,355],[414,505],[581,700],[766,872],[946,1265]]) {
        rect(a,floor,b-a,62,'#627c9a')
        rect(a,floor,b-a,17,'#aac8dd')
        rect(a,floor,b-a,5,white)
        for(let j=a;j<b-8;j+=6)rect(j,221,6,round(11+8*sin(j*31)),'#badaea')
        rect(a,floor+3,2,36,'#efffff');rect(b-3,floor,3,28,blue)
      }
      if(phase==='duel') {
        astronaut(mann,floor,-1,red,time*4,open>.53?2:wind<.72?1:0,1.1)
        const danger=running && wind<warning() && open<=0
        rect(mann-23,127,46,16,ink)
        label(danger?'! ! !':'MANN',mann,139,danger?red:white)
        if(open>0)rect(mann-17,146,34,3,blue)
      }else{
        rect(1067,201,18,14,ink);rect(1072,189,2,12,ink);rect(1070,204,9,4,gold)
        rect(1071,187,4,4,round(time*4)%2?red:white)
        rect(1050,159,50,21,ink)
        label(t('通讯器','RADIO'),1075,174,blue)
      }
      astronaut(x,y,1,gold,phase==='duel'||abs(vx)<5?0:feet,guard>0?1:flashTime>0&&phase==='duel'?2:0,1.12)
    }else{
      rect(0,208,1300,64,'#255375');rect(0,208,1300,5,'#abcdcd')
      for(let i=0;i<300;i++)rect((i*151+time*14)%1280,210+i*19%62,6+i%19,1,i%3?'#75abbd':'#d6f7ff')
      rect(0,126,90,82,ink);rect(0,121,72,72,'#d3e6ea');rect(30,145,43,58,'#50687f');rect(36,151,37,52,ink)
      rect(39,150,30,4,blue);rect(4,133,47,5,'#5a7889')
      for(const a of debris) {
        rect(a-15,197,32,20,ink);rect(a-9,189,17,19,'#33455e');rect(a-7,190,12,3,'#f4a956')
        for(let i=0;i<3;i++)rect(a-10+8*i,200,5,8,'#d7e7e6')
      }
      if(phase==='out'){
        astronaut(1140,217,-1,gold,0,1,.8)
        label('BRAND',1140,153,white)
        if(near()&&plan==='winch')limb(x,y-32,1135,192,2,gold)
      }
      robot()
      for(let i=0;i<28;i++)rect(wave+i-12,round(215-26*sin(i/28*Math.PI)),2,19,i%4?'#8addf4':white)
      rect(camera,211,480,11,'#6ac8eb9c')
    }
    c.restore()
    rect(0,0,width,33,'#071226ee')
    const duelNow=phase==='duel'
    const goal=duelNow?t('摆脱曼恩','BREAK FREE'):ice?t('找回通讯器','GET THE RADIO'):phase==='out'?t('解救布兰德','FIND BRAND'):t('返回游骑兵号','RETURN TO RANGER')
    label(goal,12,21,white,13,'left')
    if(duelNow) {
      for(let i=0;i<3;i++)rect(202+i*29,13,24,7,i<combo?blue:'#405372')
      label((3-combo)+' '+t('次反击','COUNTERS'),467,21,gold,12,'right')
    } else {
      rect(174,14,178,5,'#3b5270')
      rect(174,14,178*clamp(remaining/limit(),0,1),5,remaining<8?red:blue)
      label((ice?'O₂  ':t('巨浪 ','SURGE '))+Math.ceil(remaining)+' s',466,21,remaining<8?red:white,13,'right')
      if(near()) {
        rect(x-camera-24,y-74,48,6,ink)
        rect(x-camera-23,y-73,46*progress,4,blue)
      }
    }
    let call=flashTime>0?flash:duelNow?
      open>0?(touch?t('现在推开！','PUSH NOW!'):t('破绽！再按 K 推开','OPEN! TAP K AGAIN')):
      wind<warning()?(touch?t('现在格挡！','GUARD NOW!'):t('现在格挡！ K','BLOCK NOW! K')):
      wind<.98?t('准备格挡…','GET READY…'):t('观察他的动作','WATCH HIS HANDS'):
      near()?(ice?t('按住接通','HOLD LINK'):t('按住救援','HOLD RESCUE'))+(touch?'':' · K'):
        phase==='home'?'← '+Math.max(0,round(x-85))+' m':Math.max(0,round((ice?1075:1140)-x))+' m →'
    if(!running)call=attempts?t('失去联络 · 按任意操作键重试','SIGNAL LOST · PRESS A CONTROL TO RETRY'):t('操作任意方向键开始','MOVE TO START')
    rect(0,241,width,29,ink)
    label(call,240,261,open>0||near()?blue:gold,14)
    if(duelNow&&running) {
      rect(126,229,228,6,ink);rect(128,230,224*(1-clamp(wind/1.55,0,1)),4,wind<warning()?red:gold)
      if(guard>0)rect(x-camera-14,145,27,3,blue)
    }
    canvas.dataset.position=round(x)
    canvas.dataset.height=round(floor-y)
    canvas.dataset.phase=phase
    canvas.dataset.cue=duelNow?open>0?'counter':wind<warning()?'guard':'wait':near()?'reach':phase
    const buttonText=duelNow?(open>0?t('推开','Push'):t('格挡','Guard')):ice?t('接通','Link'):t('救援','Rescue')
    if(buttons.at(-1).textContent!==buttonText)buttons.at(-1).textContent=buttonText
    buttons.at(-1).classList.toggle('ready',open>0||near()||(duelNow&&wind<warning()))
    buttons[2].disabled=duelNow
  }
  function frame(now) {
    if(!modal&&!document.hidden) {
      update(Math.min(.04,(now-(last??now))/1000))
      if(done)return
      draw()
    }
    last=now
    frameId=requestAnimationFrame(frame)
  }
  function stop(){done=true;cancelAnimationFrame(frameId);input.abort()}
  stop.setModal=v=>{modal=v;stopInput()}
  stop.setAssist=v=>{assist=v}
  stop.setLanguage=v=>{lang=v}
  stop.telemetry=telemetry
  frameId=requestAnimationFrame(frame)
  return stop
}

// Integrate the same orbit for the guidance display and the actual burn.
export function predict(angle,speed,round) {
  const points=[]
  let x=25,y=146,vx=speed*Math.cos(angle*Math.PI/180),vy=-speed*Math.sin(angle*Math.PI/180)
  const target=round?74:162
  for(let i=0;i<155;i++) {
    points.push([x,y])
    const dx=230-x,dy=136-y,r=Math.hypot(dx,dy)
    if(r<44)return {points,target,miss:'capture'}
    if(x>=425) return {points,target,error:y-target,miss:y>target?'low':'high'}
    if(y<0||y>270)break
    const acceleration=(round?1230:980)/(r**3)
    vx+=acceleration*dx;vy+=acceleration*dy
    x+=vx;y+=vy
  }
  return {points,target,miss:y<0?'high':'low'}
}

export function gravity({stage,t,game,save,button,complete,audio}) {
  const {orbit}=game
  stage.innerHTML='<section class="box tuner puzzle navplot"><h2>'+t('引力弹弓','Gravity assist')+'<small></small></h2>'+
    '<p>'+t('调整出射仰角和速度。绕开内圈，从右侧绿色出口穿过。速度越低，引力偏转越大。','Tune the angle and speed. Avoid the inner ring and cross the green gate. Lower speeds bend more.')+'</p>'+
    '<canvas width="480" height="270"></canvas>'+
    [t('仰角','Elevation'),t('速度','Speed')].map((label,i)=>'<label>'+label+'<input type="range" min="'+(i?4:14)+'" max="'+(i?8:40)+'" value="'+(i?6:18)+'" step="'+(i?.2:1)+'"><output></output></label>').join('')+
    '<div class="actions"><span id="hint" role="status"></span>'+button('burn',t('点火','Burn'),true)+'</div></section>'
  const $=sel=>stage.querySelector(sel)
  const inputs=[...stage.querySelectorAll('input')], burn=$('[data-action=burn]')
  const c=$('canvas').getContext('2d')
  const radius=game.plans.sling==='catch'?16:10
  let flight,frame,paused=false,now=0,progress=0
  function draw(n){
    c.fillStyle='#030a22';c.fillRect(0,0,480,270)
    for(let i=1;i<=250;i++){
      c.fillStyle=['#5b78b6','#263d6b','#94afce'][i%3]
      c.fillRect(i*173%480,(i*i*71)%271,1+(i%3===2),1)
    }
    for(let i=0;i<6;i++){
      c.beginPath()
      c.ellipse(230,136,60+i*9,6+i*1.7,-.25,0,Math.PI*2)
      c.strokeStyle=['#fff8b4','#ffb863','#d1571b','#883427','#5c2543','#431838'][i];c.lineWidth=3;c.stroke()
    }
    c.fillStyle='#020313';c.beginPath();c.arc(230,136,44,0,Math.PI*2);c.fill()
    c.strokeStyle='#f9a953';c.lineWidth=4;c.stroke()
    c.fillStyle='#60ffb1';c.fillRect(425,flight.target-radius,4,2*radius)
    for(const sign of [-1,1])c.fillRect(420,flight.target+radius*sign,15,2)
    c.fillStyle='#85ffbc';c.font='12px Pixel';c.fillText(t('出口','EXIT'),438,flight.target+4)
    const path=flight.points
    const limit=n??(game.plans.sling==='plot'?path.length:Math.min(path.length,35))
    c.fillStyle='#66daff'
    for(let i=0;i<limit;i+=n===undefined?2:1)c.fillRect(Math.round(path[i][0]),Math.round(path[i][1]),3,2)
    const [x,y]=path[n??0]
    c.fillStyle='#fff';c.fillRect(x-6,y-2,12,4);c.fillRect(x-3,y-5,4,10)
    c.fillStyle='#ffa563';c.fillRect(x-10,y-1,5,2)
  }
  function update(){
    const [angle,speed]=inputs.map((e,i)=>{e.nextElementSibling.textContent=e.value+(i?'':'°');return +e.value})
    $('small').textContent=(orbit.round+1)+' / 2'
    flight=predict(angle,speed,orbit.round)
    draw()
  }
  function tick(time) {
    if(!paused&&!document.hidden)progress+=Math.min(48,time-now)*.06
    now=time
    const n=Math.min(Math.floor(progress),flight.points.length-1)
    draw(n)
    if(progress<flight.points.length+14||paused||document.hidden){frame=requestAnimationFrame(tick);return}
    frame=null;inputs.forEach(el=>el.disabled=false);burn.disabled=false
    if(Math.abs(flight.error)<=radius){
      if(orbit.round===1){complete();return}
      orbit.round++;audio.play('pickup');inputs[0].value=24;update()
      $('#hint').textContent=t('第二段引力更强。','Stronger gravity ahead.')
    } else {
      audio.play('error')
      $('#hint').textContent=flight.miss==='capture'?t('落入内圈，提高仰角','Captured. Aim higher.'):
        flight.miss==='low'?t('偏低，提高仰角或速度','Low. Raise angle or speed.'):t('偏高，降低仰角或速度','High. Lower angle or speed.')
    }
    save()
  }
  inputs.forEach(el=>el.oninput=update)
  burn.onclick=()=>{
    inputs.forEach(el=>el.disabled=true);burn.disabled=true
    $('#hint').textContent='';progress=0;now=performance.now()
    orbit.shots++;audio.play('transmit');frame=requestAnimationFrame(tick)
  }
  update()
  const stop=()=>cancelAnimationFrame(frame)
  stop.setModal=v=>{paused=v}
  stop.telemetry=()=>({angle:+inputs[0].value,speed:+inputs[1].value,miss:flight.miss,offset:flight.error})
  return stop
}

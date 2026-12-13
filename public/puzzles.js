// Each grid has a unique solution under rotations. Crosses are optional pencil marks.
const sheets=[['0110','1111','0101','0100'],['00100','01110','11011','01010','11011']]
export function sheet({board,rotation}) {
  let rows=sheets[board].map(s=>[...s].map(Number))
  for(let i=0;i<rotation;i++)rows=transpose(rows).map(row=>row.reverse())
  return rows
}
export const transpose=rows=>rows[0].map((_,i)=>rows.map(r=>r[i]))
export const runs=row=>row.map(v=>v===1?1:0).join('').split(/0+/).filter(Boolean).map(x=>x.length).join(' ') || '0'
export function dustHint(d,t) {
  const grid=sheet(d).flat(), n=Math.sqrt(grid.length)
  let idx=grid.findIndex((v,i)=>d.cells[i] && (v===1)!==(d.cells[i]===1))
  if(idx<0) idx=grid.findIndex((v,i)=>v===1 && d.cells[i]!==1)
  if(idx<0)return t('所有线索都能对上，可以校验了。','The clues agree. Verify the grid.')
  const r=Math.floor(idx/n)+1,c=idx%n+1
  return t('第'+r+'行第'+c+'格应该'+(grid[idx]?'涂满。':'留空。'),'Row '+r+', column '+c+' should be '+(grid[idx]?'filled.':'empty.'))
}
export function morse(digit) {
  return digit===0?'-----':digit<=5?'.'.repeat(digit)+'-'.repeat(5-digit):'-'.repeat(digit-5)+'.'.repeat(10-digit)
}
export const watchDigit=w=>(w.seed+[0,6,3][w.round])%10

export function puzzle(kind,{game,t,stage,save,button,watchFace,audio,complete}) {
  const $=selector=>stage.querySelector(selector)
  const act=name=>$('[data-action="'+name+'"]')
  const feedback=()=>$('#hint')
  const header=(title,stat,info)=>'<section class="box tuner puzzle"><h2>'+title+'<small>'+stat+'</small></h2><p>'+info+'</p>'
  const controls=(left,right)=>'<div id="hint" role="status"></div><div class="actions">'+left+right+'</div></section>'
  let timer,paused=false
  const cleanup=()=>clearTimeout(timer)
  cleanup.setModal=v=>{paused=v}
  cleanup.setLanguage=cleanup.setAssist=()=>{}
  function dust(){
    const d=game.dust
    const rows=sheet(d),cols=transpose(rows),n=rows.length
    let cross=false
    const clue=(row,i,type)=>'<div class="clue '+type+'" data-index="'+i+'">'+runs(row).replaceAll(' ',type==='col'?'\n':' ')+'</div>'
    stage.innerHTML=header(t('墨菲的方格纸','Murph’s notebook'),(d.board+1)+' / 2',
      t('数字是连续厚灰的格数。1 2 表示先涂 1 格，至少空 1 格，再涂 2 格。让每行和每列都符合线索。','Numbers are runs of filled squares. For 1 2, fill one, leave at least one gap, then fill two. Match every row and column.'))+
      '<div class="paper" style="--n:'+n+'"><div class="compass">✦</div>'+cols.map((col,i)=>clue(col,i,'col')).join('')+
      rows.map((row,r)=>clue(row,r,'row')+row.map((_,c)=>'<button type="button" aria-label="'+(r+1)+' / '+(c+1)+'" class="soil"></button>').join('')).join('')+'</div>'+
      controls(button('mark',t('涂色 / 标空','Fill / Cross')),button('hint',t('问墨菲','Ask Murph'))+button('verify',t('校验','Verify'),true))
    const cells=[...stage.querySelectorAll('.soil')]
    function update() {
      const current=rows.map((r,i)=>r.map((_,j)=>d.cells[i*n+j]||0))
      cells.forEach((el,i)=>{
        el.dataset.mark=d.cells[i]||0
        el.textContent=d.cells[i]===2?'×':''
        el.setAttribute('aria-pressed',String(d.cells[i]===1))
      })
      for(const [name,expected,actual] of [['row',rows,current],['col',cols,transpose(current)]]) {
        stage.querySelectorAll('.'+name).forEach((el,i)=>el.classList.toggle('met',runs(expected[i])===runs(actual[i])))
      }
      save()
    }
    function mark(i,v){
      d.cells[i]=d.cells[i]===v?0:v
      feedback().textContent=''
      update()
      audio.play('tune')
    }
    cells.forEach((el,i)=>{
      el.onclick=()=>mark(i,cross?2:1)
      el.oncontextmenu=e=>{e.preventDefault();mark(i,2)}
    })
    act('mark').onclick=()=>{
      cross=!cross
      act('mark').textContent=cross?t('标空 ×','Cross ×'):t('涂色 ■','Fill ■')
      act('mark').classList.toggle('marking',cross)
    }
    act('hint').onclick=()=>{d.hints++;feedback().textContent=dustHint(d,t);save()}
    act('verify').onclick=()=>{
      if($('.clue:not(.met)')) {
        d.checks++;save();audio.play('error')
        feedback().textContent=t('金色线索还没对上。点已涂的格子可以擦掉。','Gold clues still disagree. Tap a filled square to erase it.')
      } else if(d.board===0){
        d.board=1;d.cells=[];audio.play('pickup');dust()
        feedback().textContent=t('纬度解出。第二张是经度。','Latitude found. Now for longitude.')
      } else complete()
    }
    update()
  }
  function threads(){
    const actions=[t('尘埃','Dust'),t('秒针','Hand'),t('书本','Books')]
    const labels=[t('离别前夕','Before launch'),t('沙暴之后','After the storm'),t('重返旧屋','Homecoming')]
    const targets=[t('阻止出发','Stop launch'),t('给出坐标','Give coordinates'),t('传递数据','Send data')]
    const links=game.links??=[0,1,2]
    // A switch at one end moves the old connection to the displaced socket.
    stage.innerHTML=header(t('时间的丝线','Threads of time'),'3 × 3',t('点亮左边的时刻，再接到合适的物体。两条线会交换位置。','Select a moment, then a matching object. The displaced connection swaps places.'))+
    '<div class="loom"><div>'+labels.map((l,i)=>button('time'+i,l+'<small>'+targets[i]+'</small>')).join('')+'</div><svg viewBox="0 0 100 180" preserveAspectRatio="none"></svg><div>'+actions.map((l,i)=>button('object'+i,l)).join('')+'</div></div>'+
    controls('',button('weave',t('施加引力','Apply gravity'),true))
    let selected=0
    function refresh(){
      $('.loom svg').innerHTML=links.map((v,i)=>'<path d="M0 '+(i*60+30)+' C50 '+(i*60+30)+' 50 '+(v*60+30)+' 100 '+(v*60+30)+'" fill="none" stroke="'+['#ffbe71','#84eeff','#e5aeff'][i]+'" stroke-width="'+(selected===i?4:2)+'"/>').join('')
      labels.forEach((_,i)=>act('time'+i).classList.toggle('hot',selected===i))
      save()
    }
    labels.forEach((_,i)=>{
      act('time'+i).onclick=()=>{selected=i;refresh()}
      act('object'+i).onclick=()=>{
        const j=links.indexOf(i)
        links[j]=links[selected];links[selected]=i;selected=(selected+1)%3
        feedback().textContent='';audio.play('tune');refresh()
      }
    })
    act('weave').onclick=()=>{
      const count=links.filter((v,i)=>v===[2,0,1][i]).length
      if(count===3)complete()
      else {feedback().textContent=t('只有 '+count+' 个时刻产生了回声。','Only '+count+' moments echoed.');audio.play('error')}
    }
    refresh()
  }
  function watch(){
    const w=game.watch,digit=watchDigit(w),code=morse(digit)
    const slow=game.plans.clock==='slow'
    stage.innerHTML=header(t('秒针的密语','The ticking hand'),(w.round+1)+' / 3',t('听五次脉冲，观察秒针摆幅。小摆是点，大摆是划。对照下方电码，选出对应的数字。','Read five pulses. A short swing is a dot, a long swing a dash. Match them to a digit below.'))+
      '<div class="pulse-row">'+watchFace()+'<div class="pulse-screen"><div class="meter"></div><span></span></div></div><div class="morse-pad">'+
      Array.from({length:10},(_,i)=>button('digit'+i,i+'<small>'+[...morse(i)].map(v=>'<i class="'+(v==='.'?'dot':'dash')+'"></i>').join('')+'</small>')).join('')+'</div>'+
      controls(button('replay',t('再听一遍','Replay')),button('send',t('发送','Transmit'),true))
    let selected=null,playing=false
    const digits=Array.from({length:10},(_,i)=>act('digit'+i))
    const hand=$('#second-hand')
    function pulse(){
      clearTimeout(timer)
      let i=0,hold=false
      playing=true
      act('replay').disabled=act('send').disabled=true
      digits.forEach(el=>el.disabled=true)
      function frame(){
        if(paused||document.hidden){timer=setTimeout(frame,160);return}
        const n=i%5
        if(hold){
          hand.style.transform='rotate(0deg)'
          $('.meter').className='meter'
          hold=false;i++
          timer=setTimeout(frame,(slow?510:285)+(n===4?460:0))
        }else if(i===(slow?5:10)){
          playing=false;act('replay').disabled=false
          digits.forEach(el=>el.disabled=false)
          $('.pulse-screen span').textContent=t('等待校验','Choose a digit')
          if(w.misses>=2)feedback().textContent=t('TARS 抄录　','TARS copy　')+code.replaceAll('.','·').replaceAll('-','–')
        }else{
          const dash=code[n]==='-'
          hand.style.transform='rotate('+(dash?105:24)+'deg)'
          $('.meter').className='meter '+(dash?'dash':'dot')
          $('.pulse-screen span').textContent=(n+1)+' / 5　'+(dash?t('长','Dash'):t('短','Dot'))
          audio.play(dash?'dash':'dot')
          hold=true
          timer=setTimeout(frame,(dash?620:320)*(slow?2:1))
        }
      }
      timer=setTimeout(frame,580)
    }
    digits.forEach((el,i)=>el.onclick=()=>{
      if(playing)return
      selected=i
      digits.forEach((d,n)=>d.classList.toggle('marking',n===i))
      act('send').disabled=false
    })
    act('replay').onclick=pulse
    act('send').onclick=()=>{
      if(selected===digit){
        w.round++;save()
        if(w.round===3)complete()
        else {audio.play('pickup');watch()}
      } else {
        w.misses++;save();audio.play('error')
        feedback().textContent=t('回声不一致。重听，留意第一次变化。','Echo mismatch. Listen for the first change.')
        pulse()
      }
    }
    pulse()
  }
  if(kind==='dust')dust()
  if(kind==='threads')threads()
  if(kind==='watch')watch()
  return cleanup
}

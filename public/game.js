import { icon, portrait, wordmark, stars, watchFace } from './art.js'
import { audio } from './audio.js'
import { script, chapter, freshGame, context, localAnswer, lastStep, starts, chapters } from './story.js'
import { startSurface } from './surface.js'
import { puzzle } from './puzzles.js'
import { gravity } from './gravity.js'
import { operations, localPlan, planFor } from './crew.js'
import { startDock } from './dock.js'
import { startFlight } from './flight.js'

const $ = selector => document.querySelector(selector)
const stage = $('#stage'), hud = $('#hud'), world = $('#world'), panel = $('#panel'), sky = $('#sky')
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]))
const read = key => { try { return JSON.parse(localStorage.getItem('echo.'+key)) } catch { return null } }
let prefs = {lang:'zh',volume:.45,muted:false,voice:false,assist:false,fast:false,auto:false,reports:true,...read('settings')}
const t = (zh,en) => prefs.lang === 'en' ? en : zh
let radioTask,autoTimer,locks=read('chapters') || 1
// Older checkpoints use different scene numbers. Unlock a corresponding chapter
// without converting an old puzzle or taking the player past new material.
const previous=read('film-v1')
if(Number.isInteger(previous?.step)){
  const reached=[0,1,4,8,10,13,17,22,23,26,28,31,34,38].filter(n=>n<=previous.step).length
  locks=Math.max(locks,reached)
}
let saved = read('film-v2')
if (!Number.isInteger(saved?.step) || saved.step < 0 || saved.step > lastStep) saved = null
let game = saved || freshGame(), inGame = false, hasSave = !!saved
let overlay, stopFlight, selection = 0, typing, toastTimer, bot = 'TARS', pending, recognition
let api = {configured:false,model:'gemini-4-neon'}
const drafts = {}
const muted = () => prefs.muted || !prefs.volume
const write = (key,data) => {
  try { localStorage.setItem('echo.'+key,JSON.stringify(data)) }
  catch { toast(t('无法写入存档，本次进度只在此页有效。','Storage unavailable. Progress lasts for this tab only.')) }
}
const save = () => { hasSave = true; write('film-v2',game) }
const updatePrefs = () => { write('settings',prefs); audio.setVolume(muted()?0:prefs.volume) }
function toast(message) {
  const notice = $('#notice')
  clearTimeout(toastTimer)
  notice.textContent = message
  notice.classList.add('show')
  toastTimer = setTimeout(()=>notice.classList.remove('show'),3500)
}
const control = (action,name,label) => `<button class="square" type="button" data-action="${action}" aria-label="${label}" title="${label}">${icon(name)}</button>`
const button = (action,text,hot=false,symbol='') => `<button class="btn ${hot?'hot':''}" type="button" data-action="${action}">${text}${symbol?icon(symbol):''}</button>`
const chip = (action,name,label) => `<button class="chip" data-action="${action}" title="${label}">${icon(name)}<span>${label}</span></button>`

function topBar() {
  const [n,title,location] = chapter(game.step,t)
  const full = !!document.fullscreenElement
  const sound = control('mute',muted()?'mute':'sound',muted()?t('开启声音','Sound on'):t('静音','Mute'))
  const language = `<button type="button" class="chip lang" data-action="lang" aria-label="${t('Switch to English','切换为中文')}">${icon('globe')}<span class="${t('current','')}">中</span><i>/</i><span class="${t('','current')}">EN</span></button>`
  hud.innerHTML = inGame ? `<div class="chapter"><strong>${n}</strong><div>${title} <small>${location}</small></div></div>
    ${chip('chat','chat',t('船员通讯','Crew radio'))}${sound}${control('settings','gear',t('游戏设置','Settings'))}${control('home','home',t('返回主菜单','Main menu'))}` :
    `${language}${sound}${document.fullscreenEnabled ? control('fullscreen',full?'contract':'expand',full?t('退出全屏','Exit fullscreen'):t('全屏','Fullscreen')):''}`
}

function select(index, cue=true) {
  const options = [...stage.querySelectorAll('.menu-item')]
  selection = (index+options.length)%options.length
  options.forEach((b,i) => b.toggleAttribute('data-selected',i === selection))
  if (cue) audio.play('hover')
}
function titleScreen() {
  audio.setScene('title')
  const resume = hasSave && !game.completed
  const entries = [
    ['start',resume?'resume':'play',resume?t('继续航程','Continue'):t('开始游戏','New game')],
    ...(hasSave||locks>1?[['map','mail',t('航程档案','Chapters')]]:[]),
    ['chat','chat',t('船员通讯','Crew radio')],
    ['settings','gear',t('游戏设置','Settings')]
  ]
  stage.innerHTML = `<div class="title-card">
    <div class="title-name">
      <i class="glint one"></i><i class="glint two"></i>
      ${t(`<h1><span class="sr">星际回响</span>${wordmark()}</h1><div class="subtitle"><span>INTERSTELLAR ECHOES</span></div>`,
      '<h1 class="en-name">INTERSTELLAR<br><strong>ECHOES</strong></h1>')}
    </div>
    <nav class="menu-list" aria-label="${t('主菜单','Main menu')}">
      ${entries.map(([action,name,text])=>`<button class="menu-item" data-action="${action}">${icon(name)}<span>${text}</span></button>`).join('')}
    </nav></div>
    <footer class="title-foot">
      <div class="key-group"><kbd>↑</kbd><kbd>↓</kbd>${t('选择','Select')}</div>
      <div class="key-group"><kbd>Enter</kbd>${t('确认','Confirm')}</div>
      <div class="version">${icon('bars')}V3.0.0</div>
    </footer>`
  stage.querySelectorAll('.menu-item').forEach((b,i) => {
    b.addEventListener('pointerenter',()=>select(i))
    b.addEventListener('focus',()=>select(i))
  })
  select(selection,false)
}

function render(animate = true) {
  radioTask?.abort()
  radioTask=null
  clearTimeout(autoTimer)
  finishText()
  stopFlight?.()
  stopFlight = null
  cancelSpeech()
  document.documentElement.lang = t('zh-Hans','en')
  document.title = t('星际回响 · Interstellar Echoes','Interstellar Echoes')
  world.dataset.view = inGame ? 'play' : 'title'
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
  const layer=$('#starlight')
  layer.hidden=reduce||(inGame && ['flight','rescue','ice','dock','gravity'].includes(script(game,t).kind))
  const bg = inGame ? script(game,t).sky : 'vista'
  layer.dataset.scene=inGame?bg:'title'
  document.querySelectorAll('.fade-sky').forEach(el=>el.remove())
  if(!reduce && inGame && sky.dataset.scene && sky.dataset.scene!==bg && !$('#flight') &&
     !['flight','dock','ice','rescue'].includes(script(game,t).kind)){
    const previousSky=sky.cloneNode(false)
    previousSky.removeAttribute('id')
    previousSky.className='fade-sky'
    previousSky.style.backgroundPosition=getComputedStyle(sky).backgroundPosition
    previousSky.style.backgroundSize=getComputedStyle(sky).backgroundSize
    sky.after(previousSky)
    const motion=previousSky.animate([{opacity:.94},{opacity:0}],{duration:520,easing:'ease-out'})
    motion.onfinish=()=>previousSky.remove()
  }
  sky.style.backgroundImage = 'url(art/'+bg+'.png)'
  sky.dataset.scene = bg
  topBar()
  if (inGame) showScene(animate)
  else titleScreen()
}

function go(step) {
  if (pending) return
  closePanel()
  stopMic()
  inGame = true
  game.step = step
  const part=script(game,t).part
  if(part>locks){locks=part;write('chapters',locks)}
  if (step === lastStep) game.completed = true
  save()
  render()
}
function startOver() {
  game = freshGame()
  for (const key of Object.keys(drafts)) delete drafts[key]
  go(0)
}
function act(action) {
  audio.play('click')
  switch(action) {
    case 'mute':
      prefs.muted = !muted()
      if (!prefs.volume) prefs.volume = .45
      if (muted()) cancelSpeech()
      updatePrefs(); audio.unlock(); topBar()
      break
    case 'fullscreen':
      (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(()=>toast(t('当前窗口不支持全屏','Fullscreen unavailable')))
      break
    case 'lang': changeLanguage(); break
    case 'start':
      if (game.completed) startOver()
      else go(game.step)
      break
    case 'next':
      if (!finishText()) go(game.step+1)
      break
    case 'chat': openChat(); break
    case 'settings': settings(); break
    case 'map': archive(); break
    case 'revise': go(game.step-1); break
    case 'answer0': case 'answer1': {
      const {choice}=script(game,t)
      game.decisions[choice]=Number(action.at(-1));go(game.step+1);break
    }
    case 'askHint': {
      const el=panel.querySelector('input')
      el.value=t('根据现在的情况，我下一步该怎么做？','Given the current situation, what should I do next?')
      el.focus();break
    }
    case 'pick0': case 'pick1': {
      const form=stage.querySelector('form')
      const preset=operations[form.dataset.mode][Number(action.at(-1))+1]
      stopMic();form.elements.text.value=t(preset[1],preset[2]);form.requestSubmit();break
    }
    case 'auto':
      prefs.auto=!prefs.auto;updatePrefs()
      syncAuto();break
    case 'close': closePanel(); break
    case 'home':
      if (pending) break
      closePanel(); stopMic(); inGame = false; selection = 0; render()
      break
    case 'reset': confirmReset(); break
    case 'restart': startOver(); break
    case 'TARS': case 'CASE': bot = action; openChat(false); break
    case 'mic': toggleMic(); break
    case 'lock': lockOn(); break
    case 'back': closePanel(); break
  }
}

function changeLanguage() {
  prefs.lang = t('en','zh')
  stopMic()
  updatePrefs()
  if (stopFlight && $('#flight')) {
    document.documentElement.lang = t('zh-Hans','en')
    topBar()
    flightLabels()
  } else render(false)
  if (overlay === 'settings') settings()
}

document.addEventListener('fullscreenchange',topBar)
document.addEventListener('pointerdown',()=>audio.unlock(),true)
document.addEventListener('click',e=>{
  const target = e.target.closest('button')
  if (target && !target.disabled && target.dataset.action) act(target.dataset.action)
})
document.addEventListener('keydown',e=>{
  if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return
  audio.unlock()
  if (panel.open || pending) return
  if (e.key === 'Escape' && inGame) { settings(); return }
  if (e.target.matches('textarea,input,select')) return
  if (!inGame) {
    if (['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault()
      const opts = stage.querySelectorAll('.menu-item')
      opts[(selection+(e.key==='ArrowUp'?-1:1)+opts.length)%opts.length].focus()
    }
    if (e.key === 'Enter' && (!e.target.closest('button') || e.target.closest('.menu-item'))) {
      e.preventDefault()
      if (!e.repeat) stage.querySelector('[data-selected]').click()
    }
  } else if (!e.target.closest('button') && ['Enter',' '].includes(e.key)) {
    e.preventDefault()
    if (!e.repeat) stage.querySelector('[data-action="next"]')?.click()
  }
})

function cancelSpeech() { window.speechSynthesis?.cancel() }
function finishText() {
  if (!typing) return false
  clearInterval(typing.timer)
  typing.el.textContent = typing.text
  typing = null
  return true
}
function init() {
  updatePrefs()
  render()
  stars($('#starlight'))
  fetch('/api/status').then(res=>res.json()).then(data=>{
    if (!data.model) return
    api=data
    if (overlay==='settings') settings()
    if (!pending && !recognition) document.querySelectorAll('.feedback').forEach(el=>el.textContent=linkLabel())
  }).catch(()=>{})
}

function speak(line,who) {
  if (!prefs.voice || muted() || !window.speechSynthesis || document.hidden) return
  cancelSpeech()
  const u = new SpeechSynthesisUtterance(line)
  u.lang = t('zh-CN','en-US')
  u.volume = prefs.volume
  u.pitch = who === 'TARS' ? .8 : who === 'CASE' ? 1.03 : 1.12
  u.rate = who === 'TARS' ? 1.06 : .96
  window.speechSynthesis.speak(u)
}
function archive(){
  modal('map',t('航程档案','Chapters'),'<p class="archive-note">'+t('从已解锁章节重玩会替换当前进度。','Replaying a chapter replaces current progress.')+'</p><div class="archive">'+
    chapters.map(([zh,en],i)=>'<button type="button" '+(i>=locks?'disabled':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+t(zh,en)+'</button>').join('')+'</div>')
  panel.querySelectorAll('.archive button').forEach((el,i)=>el.onclick=()=>{
    if(i>=locks)return
    modal('confirm',t('从这里启航？','Restart here?'),'<p>'+t(...chapters[i])+'</p><div class="actions">'+button('map',t('返回','Back'))+button('jump',t('确认重玩','Replay'),true)+'</div>')
    panel.querySelector('[data-action=jump]').onclick=()=>{
      const remembered=game
      game=freshGame()
      if(i>6&&!hasSave&&typeof previous?.messages?.letter==='string')game.messages.letter=previous.messages.letter.slice(0,180)
      for(let j=0;j<starts[i];j++){
        const s=script({...remembered,step:j},t)
        if(s.choice)game.decisions[s.choice]=remembered.decisions[s.choice]??0
        if(s.input && remembered.messages[s.input]){
          game.messages[s.input]=remembered.messages[s.input]
          if(remembered.plans[s.input])game.plans[s.input]=remembered.plans[s.input]
        }
      }
      for(const key of Object.keys(drafts))delete drafts[key]
      go(starts[i])
    }
  })
}
function syncAuto() {
  clearTimeout(autoTimer)
  const el=$('[data-action=auto]')
  if(!el || !inGame)return
  el.innerHTML=icon(prefs.auto?'pause':'play')+t(prefs.auto?'暂停连播':'连播',prefs.auto?'Pause':'Auto')
  el.setAttribute('aria-pressed',String(prefs.auto))
  if(!prefs.auto||panel.open||document.hidden)return
  const step=game.step
  const len=script(game,t).line.length
  function advance(){
    if(step!==game.step||!inGame||!prefs.auto||document.hidden||panel.open||pending)return
    if(radioTask||typing || (prefs.voice && window.speechSynthesis?.speaking))autoTimer=setTimeout(advance,450)
    else go(step+1)
  }
  autoTimer=setTimeout(advance,Math.max(3300,1350+len*t(117,52)))
}
function readings(key){
  const data=game[key]
  if(key==='signal')return t('频率 · 振幅 · 相位　','Freq · Amp · Phase　')+game.tune.join(' / ')
  if(key==='gravity')return t('点火次数　','Burns　')+game.orbit.shots
  if(key==='watch')return t('校验失误　','Mismatches　')+game.watch.misses
  if(!data)return ''
  if(key==='flight')return data.seconds+' s　·　'+t('碰撞 ','Impacts ')+data.hits
  if(key==='dock')return data.seconds+' s　·　'+t('锁定尝试 ','Clamp attempts ')+data.attempts
  return t('剩余 ','Left ')+data.margin+' s　·　'+t('重试 ','Retries ')+data.retries
}
async function report(s) {
  if(game.answers[s.answer]||!prefs.reports||!api.configured||game.reports[s.report])return false
  const status=$('.brief small'),line=$('#line')
  const controller=new AbortController()
  radioTask=controller
  game.reports[s.report]=true
  save()
  status.textContent=t(' · 正在分析…',' · Analyzing…')
  const timer=setTimeout(()=>controller.abort(),9500)
  try{
    const r=await fetch('/api/chat',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({
      robot:s.actor,lang:prefs.lang,
      message:'Give Cooper a short in-character radio report of the successful maneuver. React to one actual reading and its human consequence. No orders or spoilers.',
      context:JSON.stringify({mission:s.report,scene:s.line,readings:readings(s.report),plans:game.plans})
    })})
    const data=await r.json()
    if(!r.ok||!data.reply?.trim()||controller!==radioTask)return
    const answer={role:'model',live:true,lang:prefs.lang,text:data.reply}
    game.answers[s.answer]=answer
    game.log[s.actor].push(answer)
    game.log[s.actor]=game.log[s.actor].slice(-40)
    save()
    if(panel.open||document.hidden){status.textContent=t(" · 收录于船员通讯"," · Saved to radio");return}
    finishText()
    line.textContent=data.reply
    line.setAttribute('aria-label',data.reply)
    status.textContent=' · Gemini'
    audio.play('message')
    speak(data.reply,s.actor)
  } catch {} finally {
    clearTimeout(timer)
    if(controller===radioTask){
      radioTask=null
      if(!game.answers[s.answer])status.textContent=t(' · 本地对白',' · Local script')
      syncAuto()
    }
  }
}
function showScene(animate) {
  const s = script(game,t)
  stage.dataset.kind = s.kind || 'story'
  audio.setScene(s.sky)
  if (['flight','dock','ice','rescue'].includes(s.kind)) return fly(s.kind)
  if(['dust','watch','threads','gravity'].includes(s.kind)) {
    const opts={game,t,stage,save,button,watchFace,audio,complete:()=>{audio.play('complete');go(game.step+1)}}
    stopFlight=s.kind==='gravity'?gravity(opts):puzzle(s.kind,opts)
    return
  }
  if (s.kind === 'signal') return tuneSignal()
  if (s.kind === 'ending') return ending()
  const activePlan=operations[s.answer]?planFor(game,s.answer):null
  const planBadge=activePlan?`<span class="installed">${icon('check')} ${t(activePlan[3],activePlan[4])}</span>`:''
  const actions = s.input ? composer(s.input) : s.choice?
    `<div class="actions choices">${s.options.map(([zh,en],i)=>button('answer'+i,t(zh,en),i===0)).join('')}</div>`:
    `<div class="actions"><button class="auto" data-action="auto"></button>${activePlan?button('revise',t('改指令','Revise')):''}${button('next',s.button,true,'next')}</div>`
  const reply = game.answers[s.answer]
  const source = reply ? `<small>${reply.live && reply.lang===prefs.lang ? 'Gemini' : t('本地对白','Local script')}</small>` : ''
  const flightStat = s.flightStat && game.flight ? `<span class="stat">${t('航行用时','Flight')} ${game.flight.seconds} s · ${t('碰撞','Impacts')} ${game.flight.hits}</span>` : ''
  stage.innerHTML = `<section class="box dialogue">
    <div class="story-row">${portrait(s.actor)}
    <div class="story-copy"><h2 class="speaker ${s.who==='CASE'?'CASE':''}">${s.who} ${source}${flightStat}</h2>
    ${s.report?`<div class="brief">${readings(s.report)}<small></small></div>`:''}
    <p id="line" aria-label="${escapeHTML(s.line)}"></p>${planBadge}</div></div>${actions}</section>`
  const el = $('#line')
  if (!prefs.fast && animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const chars = Array.from(s.line)
    let n = 0
    const timer = setInterval(()=>{
      n+=t(1,2)
      el.textContent = chars.slice(0,n).join('')
      if (n>=chars.length) finishText()
    },28)
    typing = {el,text:s.line,timer}
    el.addEventListener('click', finishText)
  } else el.textContent = s.line
  syncAuto()
  const analyzing=s.report&&api.configured&&prefs.reports&&!game.reports[s.report]
  if(analyzing)report(s)
  if (animate) {
    if(s.branch==='sound')audio.play(game.decisions.sound?'rustle':'rain')
    if (s.surf) audio.play('surf')
    audio.play('message')
    if(!analyzing)speak(s.line,s.who)
  }
}

function ending() {
  audio.play('complete')
  stage.innerHTML = `<section class="box ending">
    <div class="eyebrow">INTERSTELLAR　/　${t('终章','EPILOGUE')}</div>
    <h2>${t('在新的太阳下','Under a new sun')}</h2>
    <p>${t('库珀和 TARS 再次启航。','Cooper and TARS set out again.')+(game.messages.letter?t('飞行记录里，还留着你在墨菲生日那天说的话。',' The recorder still holds the words you left on Murph’s birthday.'):'')}</p>
    ${game.messages.letter?`<blockquote>“${escapeHTML(game.messages.letter)}” <small>— ${t('库珀','Cooper')}</small></blockquote>`:''}
    <p class="tally">${t('救援余时 ','Rescue margin ')}${game.rescue?.margin??'—'} s　·　${t('对接次数 ','Clamp attempts ')}${game.dock?.attempts??'—'}　·　${t('变轨点火 ','Burns ')}${game.orbit.shots}</p>
    <div class="actions">${button('reset',t('重新开始','Restart'))}${button('home',t('主菜单','Main menu'),true)}</div>
    </section>`
}
const missionPlans={flight:'approach',rescue:'ocean',ice:'ridge',dock:'spin'}
function fly(kind) {
  stage.dataset.kind = 'flight'
  const surface=kind==='ice'||kind==='rescue'
  const pad=surface?`<div class="pad">${['left','right','jump','use'].map(k=>`<button type="button" class="btn" data-move="${k}"></button>`).join('')}</div>`:''
  stage.innerHTML = `<section id="flight" class="${surface?'surface':''}"><h2></h2><canvas width="480" height="270" id="flightCanvas" tabindex="0"></canvas>${pad}<p></p></section>`
  flightLabels()
  const launch = surface?startSurface:kind==='dock'? startDock : startFlight
  stopFlight = launch($('#flightCanvas'),{
    kind,plan:planFor(game,missionPlans[kind])[0],lang:prefs.lang,assist:prefs.assist,sound:name=>audio.play(name),
    onComplete(stats){game[kind]=stats;go(game.step+1)}
  })
}
function flightLabels() {
  const kind=script(game,t).kind
  const [,,,zh,en]=planFor(game,missionPlans[kind])
  const title={
    dock:t('与永恒号对接','Dock with Endurance'),flight:t('穿过 3 枚青色航标','Cross 3 cyan markers'),
    rescue:t('米勒星 · 巨浪来袭','Miller · Incoming wave'),ice:t('曼恩星 · 冰原求生','Mann · Thin ice')
  }[kind]
  $('#flight h2').textContent=title+'　·　'+t(zh,en)
  $('#flightCanvas').setAttribute('aria-label',title)
  const labels=['◀','▶',t('跳跃','Jump'),t('行动','Act')]
  stage.querySelectorAll('.pad .btn').forEach((b,i)=>b.textContent=labels[i])
  $('#flight p').textContent={
    dock:t('按住空格或画面加速，在绿色区间松开。逐个锁紧卡爪。','Hold Space or press the screen. Release in the green zone for each clamp.'),
    flight:t('方向键 / WASD 或按住拖动飞船　·　避开陨石','Arrows / WASD or hold and drag to steer  ·  Avoid asteroids'),
    ice:t('红色时按 K 格挡，再按 K 反击。脱身后用 ← → 移动，空格跳跃，长按 K 接通。','Press K on red to guard, K again to push. Then use ← →, Space to jump, hold K to connect.'),
    rescue:t('← → 移动，空格跳过残骸和浪头。在布兰德身边长按 K 救援，再返回左侧。','Move with ← →, jump with Space. Hold K near Brand to free her, then return left.')
  }[kind]
  if(matchMedia('(pointer:coarse)').matches && ['ice','rescue'].includes(kind)) {
    $('#flight p').textContent=kind==='ice'?
      t('红色时点格挡，再点推开。向右跳过裂缝，靠近通讯器长按接通。','Guard on red. Tap Push, then jump right across the cracks and hold Link at the radio.'):
      t('跳过残骸与浪头。靠近布兰德时长按救援，再带她返回左侧。','Jump the debris and waves. Hold Rescue by Brand, then carry her back left.')
  }
  stopFlight?.setLanguage(prefs.lang)
}

function tuneSignal() {
  const slider = (i,label) => `<label>${label}<input type="range" min="1" max="9" id="wave${i}" value="${Number(game.tune[i])}"><output></output></label>`
  stage.innerHTML = `<section class="box tuner">
    <h2>${icon('bars')}${t('米勒的信号','Miller\'s signal')}<small></small></h2>
    <p>${t('调节青色波形，让它与橙色信号重合。','Match your cyan wave to the orange signal.')}</p>
    <canvas id="trace" width="270" height="56"></canvas>
    ${slider(0,t('频率','Frequency'))}${slider(1,t('振幅','Amplitude'))}${slider(2,t('相位','Phase'))}
    <div class="actions"><span id="hint" aria-live="polite"></span>${button('lock',t('锁定信号','Lock signal'),true)}</div>
    </section>`
  const ctx = $('#trace').getContext('2d')
  function plot(f,a,p,color) {
    ctx.fillStyle = color
    for (let x=0;x<270;x+=.5) {
      const y = Math.round(27 + a*2.8*Math.sin(x*f*Math.PI/135+(p-1)*Math.PI/5))
      ctx.fillRect(Math.floor(x),y,1,2)
    }
  }
  function refresh() {
    game.tune = [0,1,2].map(i=>{
      const el = $('#wave'+i)
      el.nextElementSibling.textContent = el.value
      return +el.value
    })
    const [f,a,p] = game.tune
    ctx.clearRect(0,0,270,56)
    plot(...game.target,'#ffae58')
    plot(f,a,p,locked()?'#9fff9c':'#63e3ff')
    $('.tuner small').textContent = t('同步 ','Sync ')+ Math.max(0,100-6*game.tune.reduce((sum,x,i)=>sum+Math.abs(x-game.target[i]),0))+'%'
    $('#hint').textContent = locked()?t('波形已重合','Signal aligned'):''
    save()
  }
  stage.querySelectorAll('input').forEach(el=>el.oninput=()=>{ refresh();audio.play(locked()?'pickup':'tune') })
  refresh()
}
function locked() { return game.tune.every((v,i)=>v===game.target[i]) }
function lockOn() {
  if (locked()) { audio.play('complete'); go(game.step+1); return }
  audio.play('error')
  const i=game.tune.findIndex((n,i)=>n!==game.target[i])
  $('#hint').textContent=[t('频率','Frequency'),t('振幅','Amplitude'),t('相位','Phase')][i] + (game.tune[i]<game.target[i]?' ↑':' ↓')
}

function modal(name, title, body) {
  stopMic()
  finishText()
  cancelSpeech()
  overlay = name
  stopFlight?.setModal(true)
  panel.dataset.panel = name
  panel.innerHTML = `<header><h2 id="panelTitle">${title}</h2>${control('close','close',t('关闭','Close'))}</header>${body}`
  if (!panel.open) { panel.showModal(); audio.play('open') }
}
function closePanel() {
  if (!panel.open) return
  if (overlay==='chat' && pending) {
    pending.abort()
    pending=null
  }
  stopMic()
  cancelSpeech()
  panel.close()
  panel.innerHTML=''
  stopFlight?.setModal(false)
  overlay = ''
  syncAuto()
}
panel.addEventListener('cancel', e=>{e.preventDefault(); closePanel()})
panel.addEventListener('click',e=>{
  if (e.target!==panel) return
  const r=panel.getBoundingClientRect()
  if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) closePanel()
})
function settings() {
  if (pending) return
  const toggle = (name, label) => `<label class="pref">${label}<input type="checkbox" role="switch" name="${name}" ${prefs[name]?'checked':''}></label>`
  const volume = muted()?0:Math.round(prefs.volume*100)
  modal('settings',t('游戏设置','Settings'),`
    <div class="pref">${t('语言','Language')}<button class="chip" data-action="lang">${icon('globe')}${t('中文 / EN','EN / 中文')}</button></div>
    <label class="pref">${t('音量','Volume')}<input type="range" min="0" max="100" id="volume" value="${volume}"><output>${volume}%</output></label>
    ${toggle('reports',t('船员主动分析关卡表现','Crew performance reports'))}
    ${toggle('fast',t('即时显示对白','Instant text'))}
    ${window.speechSynthesis?toggle('voice',t('朗读对白','Read dialogue aloud')):''}
    ${toggle('assist',t('动作关卡辅助','Action assist'))}
    <div class="connection">
      <b>${icon('bars')} ${api.configured?escapeHTML(api.model):t('本地对白','Local dialogue')}</b>
      <p>${api.configured?t('已配置 Gemini。发送的文字和近期对话会传给模型。','Gemini configured. Sent text and recent turns go to the model.'):
      t('在服务端 .env 填入 GEMINI_API_KEY 并刷新页面，即可与 Gemini 船员对话。','Set GEMINI_API_KEY in the server .env and reload this page for Gemini dialogue.')}</p>
    </div>
    <div class="actions">${hasSave?button('map',t('章节','Chapters')):''}${hasSave?button('reset',t('重新开始','Restart')):''}${button('close',t('完成','Done'),true)}</div>`)
  $('#volume').oninput = e=>{
    prefs.volume = +e.target.value / 100
    e.target.nextElementSibling.textContent = e.target.value+'%'
    prefs.muted = !prefs.volume
    updatePrefs(); audio.unlock(); topBar()
  }
  panel.querySelectorAll('input[type="checkbox"]').forEach(el=>el.onchange=()=>{
    prefs[el.name] = el.checked
    stopFlight?.setAssist?.(prefs.assist)
    updatePrefs()
    audio.play('click')
    if (el.name === 'voice' && el.checked) speak(t('通信已接通。','Channel open.'),'CASE')
    if (!prefs.voice) cancelSpeech()
  })
}
function confirmReset() {
  modal('reset',t('重新开始？','Restart voyage?'),`
    <p>${t('新的航程将覆盖当前进度和船员对话。','A new voyage will replace your save and radio history.')}</p>
    <div class="actions">${button('back',t('取消','Cancel'))}${button('restart',t('重新开始','Restart'),true)}</div>`)
}

function composer(mode) {
  const key = mode==='chat' ? bot : mode
  const limit = mode==='chat'?800:180
  const prompt = mode==='chat' ? t('与 '+bot+' 对话…','Message '+bot+'…') :
    operations[mode]?t('说说你的想法，或让 '+operations[mode][0]+' 决定…','Tell '+operations[mode][0]+' your priorities…'):t('留给墨菲的话…','A message for Murph…')
  return `<form class="composer" data-mode="${mode}" data-key="${key}">
    ${operations[mode]?`<div class="orders">${operations[mode].slice(1).map((a,i)=>button('pick'+i,t(a[1],a[2]))).join('')}</div>`:''}
    <div class="input-row">
      <input name="text" type="text" maxlength="${limit}" value="${escapeHTML(drafts[key] || '')}" placeholder="${prompt}" aria-label="${prompt}" required autocomplete="off">
      ${control('mic','mic',t('语音输入','Voice input'))}
      <button class="btn hot" type="submit" aria-label="${t('发送','Send')}">${icon('send')}<span>${t('发送','Send')}</span></button>
    </div>
    ${mode==='orders'?`<label class="brief-opt"><input type="checkbox" name="radioReports" ${prefs.reports?'checked':''}>${t('允许船员将关卡成绩交给 Gemini 分析并主动回报','Let crew analyze mission results with Gemini')}</label>`:''}
    <div role="status" class="feedback">${linkLabel()}</div>
  </form>`
}
function linkLabel() {
  return api.configured ? t('将向 Gemini 发送文字与近期对话','Text and recent turns go to Gemini') :
    t('本地对白 · 未连接 Gemini','Local dialogue · Gemini offline')
}
function openChat(pick=true) {
  if (pending) return
  if (pick && inGame) bot = script(game,t).actor==='CASE'?'CASE':'TARS'
  const tab = (id,description) => `<button type="button" data-action="${id}" aria-pressed="${bot===id}" class="operator ${id}">
    ${portrait(id)}<span>${id}<small>${description}</small></span></button>`
  modal('chat',t('船员通讯','Crew radio'),`
    <div class="tabs">${tab('TARS',t('技术与导航','Navigation'))}${tab('CASE',t('驾驶与救援','Flight & rescue'))}</div>
    <section aria-label="${t('对话记录','Radio log')}" class="radio-log" role="log"></section>
    ${inGame?button('askHint',t('询问当前任务','Ask about this task')):''}
    ${composer('chat')}`)
  fillLog()
}
function fillLog(outgoing) {
  const log = panel.querySelector('.radio-log')
  const intro = bot==='TARS'?t('库珀，TARS 在听。你想先检查任务，还是先检查我的幽默值？','TARS here, Cooper. Want a mission briefing or a check on my humor setting?') :
    t('我是 CASE。飞行、对接、搜救。库珀，你需要我做什么？','CASE here. Flight, docking and rescue. What do you need, Cooper?')
  const lines = [{role:'model',text:intro},...game.log[bot]]
  if (outgoing) lines.push({role:'user',text:outgoing})
  log.innerHTML=lines.map(({role,text,live},i)=>{
    const user = role==='user'
    const name = user?t('你','You'):bot
    const source = user||!i?'':(live?' / Gemini':t(' / 本地',' / Local'))
    return `<div class="entry ${user?'self':bot}"><small>${name}${source}</small><p>${escapeHTML(text)}</p></div>`
  }).join('')
  log.scrollTop=log.scrollHeight
}
function stopMic() {
  if (!recognition) return
  const old = recognition
  recognition = null
  old.abort()
  document.querySelectorAll('.listening').forEach(el=>el.classList.remove('listening'))
  const feedback = old.form?.querySelector('.feedback')
  if (feedback) feedback.textContent = linkLabel()
}
function toggleMic() {
  const form = document.querySelector(panel.open?'#panel form':'#stage form')
  const status = form.querySelector('.feedback')
  if (recognition) { recognition.stop(); return }
  cancelSpeech()
  const Recognizer = window.SpeechRecognition || window.webkitSpeechRecognition
  const unavailable=t('语音不可用，请检查麦克风权限或改用文字。','Check microphone access or use the keyboard.')
  if (!Recognizer) { status.textContent = unavailable; return }
  const rec = new Recognizer()
  const input = form.elements.text
  rec.form = form
  rec.lang = t('zh-CN','en-US')
  rec.interimResults = true
  rec.continuous = false
  let outcome = t('没有听清，请再试一次或用文字。','No speech heard. Try again or type.')
  const prefix = input.value.trim()
  rec.onresult = e=>{
    if (recognition!==rec) return
    const spoken = Array.from(e.results,r=>r[0].transcript).join('')
    input.value = (prefix+(prefix?t('',' '):'')+spoken).slice(0,input.maxLength)
    drafts[form.dataset.key]=input.value
    outcome=t('请核对文字后发送。','Review the text before sending.')
  }
  rec.onerror = e=>{ if (e.error !=='no-speech') outcome=unavailable }
  rec.onend = ()=>{
    if (recognition!==rec) return
    recognition = null
    form.querySelector('[data-action="mic"]').classList.remove('listening')
    status.textContent = outcome
  }
  try {
    recognition = rec
    rec.start()
    form.querySelector('[data-action="mic"]').classList.add('listening')
    status.textContent=t('正在聆听… 再次点击麦克风结束','Listening… tap the microphone to stop')
  } catch { recognition = null; status.textContent = unavailable }
}
function errorReason(code) {
  switch(code){
    case 'auth':return t('密钥或模型权限异常','Check API key or model access')
    case 'model':return t('找不到模型','Unknown model')
    case 'rate_limited':return t('请求过多或配额不足','Rate or quota limit reached')
    case 'timeout':return t('响应超时','Timed out')
    case 'not_configured':return t('未配置密钥','API key missing')
    default:return t('通信中断','Connection failed')
  }
}

async function transmit(form) {
  if (pending) return
  const input = form.elements.text
  const message = input.value.trim()
  const status = form.querySelector('.feedback')
  if (!message) { status.textContent = t('请输入文字或使用麦克风','Type a message or use the microphone'); input.focus(); return }
  stopMic()
  cancelSpeech()
  finishText()
  const {mode,key} = form.dataset
  const chat = mode==='chat'
  const operation=operations[mode]?mode:undefined
  const robot=chat?bot:operation?operations[mode][0]:'CASE'
  const controller = new AbortController()
  pending = controller
  const log = game.log[robot]
  const payload = {
    lang:prefs.lang,robot,message,operation,
    history:log.slice(-12).map(({role,text})=>({role,text})),
    context:context(game,t,mode,stopFlight?.telemetry?.())
  }
  if (chat) fillLog(message)
  audio.play('transmit')
  const controls = [...form.querySelectorAll('button,input'),...document.querySelectorAll(chat?'.operator':'#hud button')]
  controls.forEach(el=>el.disabled=true)
  status.textContent = t('等待 '+robot+' 回复…','Waiting for '+robot+'…')
  const skip = document.createElement('button')
  skip.type='button'
  skip.textContent=t('使用本地对白','Use local script')
  skip.onclick=()=>controller.abort()
  if (api.configured) status.append('　',skip)
  let reply, failure, chosen
  const timer = setTimeout(()=>controller.abort('timeout'),28000)
  try {
    if (api.configured) {
      const r = await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal})
      const data = await r.json()
      if (r.ok && data.reply?.trim() && (!operation || operations[mode].slice(1).some(a=>a[0]===data.action))) {
        reply=data.reply;chosen=data.action
      }
      else if (data.error==='not_configured') api.configured=false
      else failure = errorReason(data.error)
    }
  } catch {
    if (controller.signal.reason==='timeout') failure=errorReason('timeout')
    else if (!controller.signal.aborted && api.configured) failure=errorReason('unavailable')
  } finally {
    clearTimeout(timer)
  }
  if (pending!==controller) return
  pending=null
  controls.forEach(el=>el.disabled=false)
  const answer = {role:'model',live:!!reply,lang:prefs.lang,text:reply||''}
  if (chat) {
    if (!reply) answer.text=localAnswer(game,robot,message,t)
  } else {
    if(operation)game.plans[mode]=chosen || localPlan(mode,message)
    game.messages[mode]=message
    game.answers[mode]=answer
    if (!reply) answer.text=script({...game,step:game.step+1},t).line
  }
  log.push({role:'user',text:message},answer)
  if (log.length>40) log.splice(0,log.length-40)
  drafts[key]=''
  const fallback = (failure?failure+' · ':'')+t('使用本地对白','Using local script')
  if (chat) {
    if (hasSave) save()
    fillLog()
    input.value=''
    input.focus({preventScroll:true})
    status.textContent=reply?linkLabel():api.configured || failure ? fallback : linkLabel()
    audio.play('message')
    speak(answer.text,robot)
  } else {
    go(game.step+1)
    if (failure) toast(fallback)
  }
}
document.addEventListener('submit',e=>{
  e.preventDefault()
  if (e.target.matches('.composer')) transmit(e.target)
})
document.addEventListener('input',e=>{
  if(e.target.name==='radioReports'){prefs.reports=e.target.checked;updatePrefs()}
  if (e.target.name==='text') drafts[e.target.form.dataset.key]=e.target.value
})
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) { stopMic(); cancelSpeech() }
  else syncAuto()
})

init()

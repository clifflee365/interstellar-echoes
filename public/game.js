import { icon, portrait, wordmark, stars, watchFace } from './art.js'
import { audio } from './audio.js'
import { script, chapter, freshGame, context, localAnswer, lastStep, signals } from './story.js'
import { startDock } from './dock.js'
import { startFlight } from './flight.js'

const $ = selector => document.querySelector(selector)
const stage = $('#stage'), hud = $('#hud'), world = $('#world'), panel = $('#panel'), sky = $('#sky')
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]))
const read = key => { try { return JSON.parse(localStorage.getItem('echo.'+key)) } catch { return null } }
let prefs = {lang:'zh',volume:.45,muted:false,voice:false,assist:false,fast:false,...read('settings')}
const t = (zh,en) => prefs.lang === 'en' ? en : zh
let saved = read('film-v1')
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
const save = () => { hasSave = true; write('film-v1',game) }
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
      <div class="version">${icon('bars')}V2.0.0</div>
    </footer>`
  stage.querySelectorAll('.menu-item').forEach((b,i) => {
    b.addEventListener('pointerenter',()=>select(i))
    b.addEventListener('focus',()=>select(i))
  })
  select(selection,false)
}

function render(animate = true) {
  finishText()
  stopFlight?.()
  stopFlight = null
  cancelSpeech()
  document.documentElement.lang = t('zh-Hans','en')
  document.title = t('星际回响 · Interstellar Echoes','Interstellar Echoes')
  world.dataset.view = inGame ? 'play' : 'title'
  $('#starlight').hidden = inGame || matchMedia('(prefers-reduced-motion:reduce)').matches
  const bg = inGame ? script(game,t).sky : 'vista'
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
  if (stopFlight) {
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
  if (panel.open) return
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
function showScene(animate) {
  const s = script(game,t)
  stage.dataset.kind = s.kind || 'story'
  audio.setScene(s.sky)
  if (['flight','dock'].includes(s.kind)) return fly(s.kind)
  if (['dust','watch'].includes(s.kind)) return codePanel(s.kind)
  if (s.kind === 'signal') return tuneSignal()
  if (s.kind === 'ending') return ending()
  const actions = s.input ? composer(s.input) : `<div class="actions">${button('next',s.button,true,'next')}</div>`
  const reply = game.answers[s.answer]
  const source = reply ? `<small>${reply.live && reply.lang===prefs.lang ? 'Gemini' : t('本地对白','Local script')}</small>` : ''
  const flightStat = s.flightStat && game.flight ? `<span class="stat">${t('航行用时','Flight')} ${game.flight.seconds} s · ${t('碰撞','Impacts')} ${game.flight.hits}</span>` : ''
  stage.innerHTML = `<section class="box dialogue">
    <div class="story-row">${portrait(s.actor)}
    <div class="story-copy"><h2 class="speaker ${s.who==='CASE'?'CASE':''}">${s.who} ${source}${flightStat}</h2>
    <p id="line" aria-label="${escapeHTML(s.line)}"></p></div></div>${actions}</section>`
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
  if (animate) {
    if (s.surf) audio.play('surf')
    audio.play('message')
    speak(s.line,s.who)
  }
}

function ending() {
  audio.play('complete')
  stage.innerHTML = `<section class="box ending">
    <div class="eyebrow">INTERSTELLAR　/　${t('终章','EPILOGUE')}</div>
    <h2>${t('在新的太阳下','Under a new sun')}</h2>
    <p>${t('库珀和 TARS 再次启航。飞行记录里，还留着你在墨菲生日那天说的话。','Cooper and TARS set out again. The recorder still holds the words you left on Murph’s birthday.')}</p>
    <blockquote>“${escapeHTML(game.messages.letter || '')}” <small>— ${t('库珀','Cooper')}</small></blockquote>
    <div class="actions">${button('reset',t('重新开始','Restart'))}${button('home',t('主菜单','Main menu'),true)}</div>
    </section>`
}
function fly(kind) {
  stage.dataset.kind = 'flight'
  stage.innerHTML = `<section id="flight"><h2></h2><canvas width="480" height="270" id="flightCanvas" tabindex="0"></canvas><p></p></section>`
  flightLabels()
  const launch = kind==='dock' ? startDock : startFlight
  stopFlight = launch($('#flightCanvas'),{
    lang:prefs.lang,assist:prefs.assist,sound:name=>audio.play(name),
    onComplete(stats){ game[kind]=stats; go(game.step+1) }
  })
}
function flightLabels() {
  const docking = script(game,t).kind==='dock'
  const title = docking ? t('与永恒号对接','Dock with Endurance') : t('穿过 3 枚青色航标','Fly through 3 cyan markers')
  $('#flight h2').textContent = title
  $('#flightCanvas').setAttribute('aria-label',title)
  $('#flight p').textContent = docking ?
    t('按住空格键或画面加速，指针进入绿色区域时松开','Hold Space or press the screen to spin up. Release in the green zone.') :
    t('方向键 / WASD 或按住拖动飞船　·　避开陨石','Arrows / WASD or hold and drag to steer  ·  Avoid asteroids')
  stopFlight?.setLanguage(prefs.lang)
}

function codePanel(mode) {
  const dust = mode==='dust'
  const sequence = signals[mode]
  const options = dust ? ['0','1'] : ['.','-']
  const labels = dust ? [t('细线 0','Thin 0'), t('粗线 1','Thick 1')] : [t('短 ·','Dot ·'),t('长 —','Dash —')]
  const title = dust ? t('尘埃中的二进制','Binary in the dust') : t('拨动手表秒针','Move the second hand')
  stage.innerHTML=`<section class="box tuner cipher">
    <h2>${title}<small></small></h2>
    <div class="cipher-info">${dust?'':watchFace()}<p>${dust ? t('从左到右读出第一组条纹。细线是 0，粗线是 1。','Read the first group from left to right. Thin lines are 0, thick lines are 1.') :
      t('跟随 TARS 的摩斯码，依次发送短脉冲和长脉冲。','Trace the Morse sequence from TARS using short and long pulses.')}</p></div>
    <div class="sequence ${mode}">${[...sequence].map((v,i)=>`<div class="bit" aria-label="${v}"><i class="${v===options[0]?'short':'long'}"></i><b></b></div>`).join('')}</div>
    <div class="actions">${button('first',labels[0])}${button('second',labels[1])}</div>
    <div class="actions"><span id="hint" role="status"></span>${button('decode',dust?t('解读坐标','Decode'):t('发送数据','Transmit'),true,'next')}</div>
    </section>`
  const decode=$('[data-action=decode]')
  const keys=[$('[data-action=first]'), $('[data-action=second]')]
  const status=$('#hint')
  function update(){
    const n = game[mode].length
    if (!dust) {
      const ticks = [...game.watch].reduce((k,v)=>k+(v==='.'?1:3),0)
      $('#second-hand').style.transform='rotate('+(ticks*6)+'deg)'
    }
    const done = n===sequence.length
    $('.cipher small').textContent=n+' / '+sequence.length
    stage.querySelectorAll('.bit').forEach((el,i)=>{
      el.classList.toggle('current',i===n)
      el.classList.toggle('correct',i<n)
      el.querySelector('b').textContent = i>=n?'':dust?sequence[i]:sequence[i]==='.'?'·':'—'
    })
    keys.forEach(el=>el.disabled=done)
    decode.disabled=!done
    status.textContent=done?t('校验通过','Verified'):''
    if(done)decode.focus({preventScroll:true})
  }
  keys.forEach((el,i)=>el.onclick=()=>{
    if (sequence[game[mode].length] !== options[i]) {
      status.textContent=dust?t('再看看线条的粗细','Check the line width'):t('核对脉冲长短','Check pulse length')
      audio.play('error')
      return
    }
    game[mode]+=options[i]
    save()
    audio.play(i?'pickup':'tune')
    update()
  })
  decode.onclick=()=>{if(game[mode]===sequence){audio.play('complete');go(game.step+1)}}
  update()
}

function tuneSignal() {
  const slider = (i,label) => `<label>${label}<input type="range" min="1" max="9" id="wave${i}" value="${Number(game.tune[i])}"><output></output></label>`
  stage.innerHTML = `<section class="box tuner">
    <h2>${icon('bars')}${t('米勒的信号','Miller\'s signal')}<small></small></h2>
    <p>${t('调节青色波形，让它与橙色信号重合。','Match your cyan wave to the orange signal.')}</p>
    <canvas id="trace" width="270" height="56"></canvas>
    ${slider(0,t('频率','Frequency'))}${slider(1,t('振幅','Amplitude'))}
    <div class="actions"><span id="hint" aria-live="polite"></span>${button('lock',t('锁定信号','Lock signal'),true)}</div>
    </section>`
  const ctx = $('#trace').getContext('2d')
  function plot(f,a,color) {
    ctx.fillStyle = color
    for (let x=0;x<270;x+=.5) {
      const y = Math.round(27 + a*2.8*Math.sin(x*f*Math.PI/135))
      ctx.fillRect(Math.floor(x),y,1,2)
    }
  }
  function refresh() {
    game.tune = [0,1].map(i=>{
      const el = $('#wave'+i)
      el.nextElementSibling.textContent = el.value
      return +el.value
    })
    const [f,a] = game.tune
    ctx.clearRect(0,0,270,56)
    plot(7,3,'#ffae58')
    plot(f,a,locked()?'#9fff9c':'#63e3ff')
    $('.tuner small').textContent = t('同步 ','Sync ')+ Math.max(0,100-8*Math.abs(f-7)-7*Math.abs(a-3))+'%'
    $('#hint').textContent = locked()?t('波形已重合','Signal aligned'):''
    save()
  }
  stage.querySelectorAll('input').forEach(el=>el.oninput=()=>{ refresh();audio.play(locked()?'pickup':'tune') })
  refresh()
}
function locked() { return game.tune[0]===7 && game.tune[1]===3 }
function lockOn() {
  if (locked()) { audio.play('complete'); go(game.step+1); return }
  audio.play('error')
  const [f,a] = game.tune
  $('#hint').textContent = f!==7 ? (f<7?t('提高频率','Raise frequency'):t('降低频率','Lower frequency')) :
    (a<3?t('增大振幅','Raise amplitude'):t('减小振幅','Lower amplitude'))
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
    ${toggle('fast',t('即时显示对白','Instant text'))}
    ${window.speechSynthesis?toggle('voice',t('朗读对白','Read dialogue aloud')):''}
    ${toggle('assist',t('飞行与对接辅助','Flight and docking assist'))}
    <div class="connection">
      <b>${icon('bars')} ${api.configured?escapeHTML(api.model):t('本地对白','Local dialogue')}</b>
      <p>${api.configured?t('已配置 Gemini。发送的文字和近期对话会传给模型。','Gemini configured. Sent text and recent turns go to the model.'):
      t('在服务端 .env 填入 GEMINI_API_KEY 并刷新页面，即可与 Gemini 船员对话。','Set GEMINI_API_KEY in the server .env and reload this page for Gemini dialogue.')}</p>
    </div>
    <div class="actions">${hasSave?button('reset',t('重新开始','Restart')):''}${button('close',t('完成','Done'),true)}</div>`)
  $('#volume').oninput = e=>{
    prefs.volume = +e.target.value / 100
    e.target.nextElementSibling.textContent = e.target.value+'%'
    prefs.muted = !prefs.volume
    updatePrefs(); audio.unlock(); topBar()
  }
  panel.querySelectorAll('input[type="checkbox"]').forEach(el=>el.onchange=()=>{
    prefs[el.name] = el.checked
    stopFlight?.setAssist(prefs.assist)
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
    mode==='orders'?t('向 TARS 提问或下达指令…','Ask TARS or give an order…'):t('留给墨菲的话…','A message for Murph…')
  return `<form class="composer" data-mode="${mode}" data-key="${key}">
    <div class="input-row">
      <input name="text" type="text" maxlength="${limit}" value="${escapeHTML(drafts[key] || '')}" placeholder="${prompt}" aria-label="${prompt}" required autocomplete="off">
      ${control('mic','mic',t('语音输入','Voice input'))}
      <button class="btn hot" type="submit" aria-label="${t('发送','Send')}">${icon('send')}<span>${t('发送','Send')}</span></button>
    </div>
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
  const robot=chat?bot:mode==='letter'?'CASE':'TARS'
  const controller = new AbortController()
  pending = controller
  const log = game.log[robot]
  const payload = {
    lang:prefs.lang,robot,message,
    history:log.slice(-12).map(({role,text})=>({role,text})),
    context:context(game,t,mode)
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
  let reply, failure
  const timer = setTimeout(()=>controller.abort('timeout'),28000)
  try {
    if (api.configured) {
      const r = await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal})
      const data = await r.json()
      if (r.ok && data.reply?.trim()) reply=data.reply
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
  if (e.target.name==='text') drafts[e.target.form.dataset.key]=e.target.value
})
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) { stopMic(); cancelSpeech() }
})

init()

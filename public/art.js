// Pixel glyphs use a 16-unit grid so the silhouettes stay sharp at HUD size.
const glyphs = {
  play: 'M3 1h2v1h2v2h3v1h2v2h2v2h-2v2h-2v1H7v2H5v1H3z',
  resume: 'M1 2h2v2h2v2h2v4H5v2H3v2H1zM8 2h2v2h2v2h2v4h-2v2h-2v2H8z',
  gear: 'M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2zm0 5v1H5v4h1v1h4v-1h1V6h-1V5z',
  sound: 'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zm10-1h1v1h1v4h-1v1h-1zm2-3h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1h-1v-2h1v-2h1V6h-1V4h-1z',
  mute: 'M0 6h3V5h1V4h1V3h1V2h2v12H6v-1H5v-1H4v-1H3v-1H0zm10-1h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z',
  expand: 'M1 1h5v2H3v3H1zM10 1h5v5h-2V3h-3zM1 10h2v3h3v2H1zm12 0h2v5h-5v-2h3z',
  contract:'M4 1h2v5H1V4h3zm6 0h2v3h3v2h-5zM1 10h5v5H4v-3H1zm9 0h5v2h-3v3h-2z',
  globe:'M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2zm1 2H4v1H3v2H2v2h2V5h1V3h1zm4 0v1h1v2h1v2h2V5h-1V3h-1V2zM7 2v3H6v2h4V5H9V2zM2 9v2h1v2h1v1h2v-1H5v-2H4V9zm4 0v2h1v3h2v-3h1V9zm6 0v2h-1v2h-1v1h2v-1h1v-2h1V9z',
  chat: 'M2 1h12v1h1v1h1v8h-1v1h-1v1H7v1H5v1H3v-2H2v-1H1v-1H0V3h1V2h1zm0 2v8h3v1h1v-1h8V3zm1 3h2v2H3zm4 0h2v2H7zm4 0h2v2h-2z',
  close:'M2 2h2v2H2zm2 2h2v2H4zm2 2h4v4H6zm4 4h2v2h-2zm2 2h2v2h-2zM2 12h2v2H2zm2-2h2v2H4zm6-6h2v2h-2zm2-2h2v2h-2z',
  home: 'M7 1h2v1h2v2h2v2h2v2h1v1h-2v6h-4v-5H6v5H2V9H0V8h1V6h2V4h2V2h2z',
  next: 'M5 2h2v2h2v2h2v4H9v2H7v2H5v-3h2V9h2V7H7V5H5z',
  mic: 'M7 0h2v1h1v1h1v6h-1v1H9v1H7V9H6V8H5V2h1V1h1zM2 6h2v4h2v1h4v-1h2V6h2v4h-1v1h-1v1h-2v1H9v1h2v2H5v-2h2v-1H6v-1H4v-1H3v-1H2z',
  send:'M14 1h2v3h-1v3h-1v3h-1v3h-1v2h-2v-2H8v-2H6v2H4V9H2V8H0V6h3V5h3V4h3V3h3V2h2zm-3 4v1H9v1H7v1H5v1h2V8h2V7h2V6h1V5z',
  mail:'M0 2h16v12H0zm2 3v7h12V5h-2v2h-2v2H6V7H4V5zm2-1v1h2v2h4V5h2V4z',
  check:'M1 7h2v2h2v2h2V9h2V7h2V5h2V3h2v4h-2v2h-2v2H9v2H7v2H5v-2H3v-2H1z',
  pause:'M3 2h4v12H3zm6 0h4v12H9z',
  bars:'M1 11h2v4H1zm4-3h2v7H5zm4-3h2v10H9zm4-4h2v14h-2z',
  back:'M6 2h2v2H6v2H4v1h8V4h2v5H4v1h2v2h2v2H6v-2H4v-2H2V9H1V7h1V6h2V4h2z',
}
export const icon = name => `<svg aria-hidden="true" class="icon" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="${glyphs[name]}"/></svg>`

// Hand-drawn, wide strokes with a continuous sky-coloured bevel.
const letters = [
  'M2 0h15v9H2zm3 2v1h9V2zm0 3v2h9V5zM2 10h3v1h3v-1h3v1h7v2h-7v1h6v2h-6v1h8v2H0v-2h8v-1H3v-2h5v-1H3v1H2v1H0v-3h1v-1h1z',
  'M0 0h8v4H7v2H6v2h1v2h1v5H7v1H4v-3h1v-3H4V8H3v11H0zm3 2v5h1V4h1V2zM9 0h9v3H9zM8 5h11v3h-4v10h-1v1h-4v-3h2V8H8zm1 5h2v3h-1v2H9v2H7v-2h1v-3h1zm7 0h2v3h1v4h-2v-2h-1z',
  'M0 0h19v19H0zm3 3v13h13V3zm2 2h9v9H5zm3 3v3h3V8z',
  'M0 3h6v13H2v1H0zm2 2v9h2V5zM11 0h3v2h-1v1h6v15h-1v1h-4v-2h2V5h-6v14H7V3h3V2h1zM11 7h4v8h-4zm1 2v4h1V9z',
]
export function wordmark() {
  return `<svg class="wordmark" viewBox="0 0 85 21" aria-hidden="true" shape-rendering="crispEdges">
    <defs><linearGradient id="face" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".49" stop-color="#fffdf3"/><stop offset=".50" stop-color="#f1f5ff"/>
      <stop offset=".86" stop-color="#ecf1ff"/><stop offset=".87" stop-color="#d2dff8"/>
    </linearGradient><g id="han">${letters.map((d,i)=>`<path transform="translate(${22*i} 0)" fill-rule="evenodd" d="${d}"/>`).join('')}</g></defs>
    <use href="#han" y="1.65" fill="#202d52"/><use href="#han" y=".72" fill="#758cba"/><use href="#han" fill="url(#face)"/></svg>`
}

export function portrait(who) {
  who=({dad:'log',adult:'birthday',old:'elder',boy:'tom'})[who]||who
  const machine = who==='TARS'||who==='CASE'
  const suit = who==='log'||who==='amelia'||who==='romilly'||who==='mann'
  const hair = {grandpa:'#f2edd8',elder:'#d3cfcc',doyle:'#9c6550',murph:'#ab5227',birthday:'#b4552a',tom:'#925436',professor:'#bec0ce',doctor:'#644939',mann:'#b78c54'}[who]||'#382731'
  const face = who==='romilly'?'#9e664a':'#efb283'
  const shade = who==='romilly'?'#674239':'#c6805b'
  const long = ['murph','birthday','amelia','elder'].includes(who)
  const columns = [6,11,16,21].map((x,i)=>`<g transform="translate(${x} ${who==='TARS'?3:4})">
    <rect width="5" height="25" fill="#171c2a"/>
    <rect width="4" height="24" fill="${i%2?'#8993aa':'#b8c1cf'}"/>
    <path d="M0 0h4v1H0zM0 1h1v22H0z" fill="#dde3e9"/>
    <path d="M1 12h3v1H1zM1 20h3v1H1zM1 2h2v1H1z" fill="#59627b"/>
    </g>`).join('')
  const bot = `${columns}<path d="M11 8h10v6H11zM7 7h2v1H7zM22 7h2v1h-2z" fill="#10192c"/>
    <path d="M12 9h7v1h-7zM12 11h3v1h-3zM18 12h2v1h-2zM7 9h1v1H7z" fill="currentColor"/>
    <path d="M13 15h2v1h-2zM16 15h3v1h-3z" fill="#202539"/>`
  const person = `<path fill="#171d2d" d="M9 6h2V4h10v2h2v3h2v11h-3v3h-3v2h6v2h3v4H4v-4h3v-2h6v-2h-3v-3H7V9h2z"/>
    <path fill="${hair}" d="M9 7h2V5h10v2h2v2h1v10H8V9h1z${long?'M7 11h3v14H6v-6h1zM22 12h3v7h1v6h-4z':''}"/>
    <path fill="${shade}" d="M10 12h12v8h-2v2h-2v4h-5v-4h-2v-2h-1zM8 15h2v3H8zM22 15h2v3h-2z"/>
    <path fill="${face}" d="M11 12h3v-2h5v1h2v2h1v6h-2v2h-2v1h-4v-1h-2v-3h-1z"/>
    <path fill="#302433" d="M12 14h2v2h-2zM18 14h2v2h-2zM15 19h3v1h-3z"/>
    <path fill="${suit?'#c2ccda':'#48577c'}" d="M7 26h5v-2h2v2h5v-2h2v2h4v2h2v3H5v-3h2z"/>
    <path fill="${suit?'#f7f5eb':'#7f90aa'}" d="M7 26h5v1h3v1H7zM20 26h5v2h-6v-1h1z"/>
    <path fill="#d7793b" d="M7 29h4v1H7z"/>`
  return `<span class="portrait ${machine?who:'person'}"><svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">${machine?bot:person}</svg></span>`
}

export function stars(canvas) {
  const ctx = canvas.getContext('2d')
  const points = Array.from({length: 115}, () => [Math.random(), Math.random() * .66, Math.random() * 10])
  let last = 0
  function frame(t) {
    requestAnimationFrame(frame)
    if (t - last < 85 || canvas.hidden || document.hidden) return
    last = t
    const w = Math.ceil(innerWidth/2), h = Math.ceil(innerHeight/2)
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    ctx.clearRect(0,0,w,h)
    const scene=canvas.dataset.scene
    if(scene!=='title' && scene!=='saturn' && scene!=='orbit' && scene!=='vista'){
      const snow=scene==='mann', dust=['farm','room','station','edmunds','time'].includes(scene)
      if(scene==='messages'){
        ctx.fillStyle='#84d8ff10'
        for(let y=(t*.018)%5;y<h;y+=5)ctx.fillRect(0,Math.floor(y),w,1)
        return
      }
      if(!snow&&!dust)return
      for(const [a,b,o] of points){
        const x=(a*w+t*(snow?.027:.003)*(1+o*.2))%w
        const y=(b*h*1.6+t*(snow?.042:.002)+Math.sin(o+t*.0007)*3)%h
        ctx.globalAlpha=.28+.21*Math.sin(t*.001+o*3)
        ctx.fillStyle=snow?'#eaffff':'#ffe8a3'
        ctx.fillRect(Math.floor(x),Math.floor(y),o>7?2:1,1)
      }
      ctx.globalAlpha=1
      return
    }
    for (const [a,b,offset] of points) {
      if (a > .52 && b < .58) continue
      const x = Math.floor(a*w), y = Math.floor(b*h)
      const v = (.5+.5*Math.sin(t*.0015+offset*2))**2
      ctx.fillStyle = offset < 2 ? '#ffdb94' : '#b6dfff'
      ctx.globalAlpha = .15+.65*v
      ctx.fillRect(x,y,1,1)
      if (offset > 8 && v>.7) {
        ctx.globalAlpha = v*.55
        ctx.fillRect(x-1,y,3,1); ctx.fillRect(x,y-1,1,3)
      }
    }
    const u = (t%11500)/1400
    if (u < 1) {
      for (let i=0;i<32;i++){
        ctx.globalAlpha = Math.sin(u*Math.PI)*(1-i/32)
        ctx.fillStyle='#eef5ff'
        ctx.fillRect(Math.floor(w*(.39-u*.21))+i,Math.floor(h*(.02+u*.17)-i*.42),1,1)
      }
    }
  }
  requestAnimationFrame(frame)
}


export function watchFace() {
  const ticks=Array.from({length:60},(_,i)=>`<path d="M32 11v${i%5?1:4}" stroke-width="${i%5?1:2}" transform="rotate(${i*6} 32 32)" />`).join('')
  return `<svg class="watch-face" aria-hidden="true" viewBox="0 0 64 64" shape-rendering="crispEdges">
    <rect x="20" width="24" height="64" fill="#67392d"/>
    <path d="M22 0v64M42 0v64" stroke="#eda769" stroke-dasharray="3 2"/>
    <rect x="57" y="29" width="5" height="7" fill="#91a0ba"/>
    <circle cx="32" cy="32" r="27" fill="#52647e"/>
    <circle cx="32" cy="31" r="26" fill="#e5e6dd"/>
    <circle cx="32" cy="32" r="24" fill="#0a1121" stroke="#74889a" stroke-width="2"/>
    <g stroke="#ffe6b8">${ticks}</g>
    <path d="M21 25L32 32L46 23" fill="none" stroke="#e5f5ff" stroke-width="2"/>
    <path id="second-hand" d="M32 38V12" stroke="#ff8f40" stroke-width="1.5"/>
    <circle cx="32" cy="32" r="2" fill="#ffb762"/>
  </svg>`
}

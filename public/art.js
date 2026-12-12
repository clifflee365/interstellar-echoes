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
  if (who !== 'TASK' && who !== 'CASE') return `<span class="portrait mira">${icon('mail')}</span>`
  const task = who === 'TASK'
  return `<span class="portrait ${who}"><svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#546684" d="M7 24h18v2h3v4H4v-4h3zM2 12h28v9H2z"/>
    <path fill="#a2abc1" d="M6 8h20v14h-2v2H8v-2H6z"/>
    <path fill="#e1e6ec" d="M5 10h2V8h2V6h14v2h2v2h2v10h-2v2H7v-2H5z"/>
    <path fill="#283247" d="M7 12h2v-2h14v2h2v6h-2v2H9v-2H7zM11 24h10v4H11z"/>
    <path fill="#0a1121" d="M9 12h14v6H9z"/>
    ${task ? '<path fill="currentColor" d="M3 13h2v6H3zm24 0h2v6h-2zM10 14h12v2H10zm4 12h4v2h-4zM7 7h3v2H7z"/><path fill="#fff9db" d="M16 14h4v2h-4z"/>' :
    '<path fill="#607493" d="M15 3h2v4h-2z"/><path fill="currentColor" d="M14 2h4v3h-4zM11 13h3v4h-3zm7 0h3v4h-3zM2 14h3v4H2zm25 0h3v4h-3zM14 26h4v2h-4z"/>'}
    </svg></span>`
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

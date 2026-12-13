// Shared allow-list. The model may choose one tool per mission, never send executable code.
export const operations = {
  orders:['TARS',
    ['wry','幽默值调到 75%','Humor to 75%','幽默值 75%','Humor 75%'],
    ['quiet','保持通讯简短','Keep the channel clear','极简汇报','Brief reports']],
  approach:['CASE',
    ['scope','帮我扩大航标接收范围','Widen beacon capture','航标捕获半径 +50%','Capture radius +50%'],
    ['brake','减速，我来控制方向','Slow down for me','相对速度降低 25%','Approach 25% slower']],
  ocean:['CASE',
    ['winch','把救援索抛给布兰德','Throw Brand a lifeline','接近 90 米内自动牵引','Tow Brand from 90 m away'],
    ['fins','让水下推进器全开','Give me full thrust','涉水速度 +25%','Wading speed +25%']],
  ridge:['TARS',
    ['tank','给我多备一点氧气','Pack spare oxygen','氧气储备 +12 秒','12 s extra oxygen'],
    ['jets','帮我调好肘部喷口','Tune my thrusters','跳跃高度 +40%','Jump height +40%']],
  spin:['CASE',
    ['gyro','帮我稳定转速','Steady the spin','转速容差扩大一倍','Double RPM tolerance'],
    ['trim','接管最后的微调','Fine-tune the last approach','最后一轮自动校准','Auto-align final clamp']],
  sling:['TARS',
    ['plot','推演完整轨迹','Project my full path','显示全部预测轨迹','Full trajectory preview'],
    ['catch','留燃料修正出口','Save fuel for corrections','出口捕获半径 +60%','Exit radius +60%']],
  clock:['TARS',
    ['slow','我需要放慢节拍','Slow down the pulse','发报速度减半','Half-speed playback'],
    ['repeat','把每组都发两遍','Repeat each group','每组自动重播','Automatic repeat']]
}

export const planFor = (g,key) => operations[key]?.slice(1).find(a=>a[0]===g.plans[key]) || operations[key]?.[1]
export function localPlan(key,msg) {
  const [,first,second]=operations[key]
  if (first.includes(msg)) return first[0]
  const secondChoice={
    orders:/安静|少说|闭嘴|简短|严肃|quiet|brief|serious|silent/i,
    approach:/慢|减速|缓|slow|brake/i, ocean:/速度|快|推进|fast|thrust|speed/i,
    ridge:/高|跳|喷|飞|jet|jump|thrust/i, spin:/微调|最后|自动|fine|final|last|auto/i,
    sling:/出口|燃料|修正|exit|fuel|correct/i, clock:/两遍|重|再|twice|repeat|again/i
  }
  return second.includes(msg)||secondChoice[key].test(msg)?second[0]:first[0]
}
export function planLine(g,key,t) {
  const [id,,,zh,en]=planFor(g,key)
  const replies={
    quiet:['收到。要紧的事，我才会叫醒你。','Understood. Only the essentials.'],
    wry:['剩下的 25% 我攒着，等你们冬眠的时候说给自己听。','I’ll save the other 25 percent for cryosleep. Tough audience.'],
    scope:['我来接收弱信号，你只管躲开岩石。','I’ll pick up weak signals. You watch the rocks.'],
    brake:['反推已接通。现在可以慢一点过环了。','Retro thrusters engaged. Take the rings slowly.'],
    winch:['救援索在我左侧。靠近她，我会自动收紧。','Line ready on my left. Get close and I’ll reel her in.'],
    fins:['推进器已开。别在残骸旁浪费时间。','Thrusters on. Don’t get caught on debris.'],
    jets:['喷口调好了。在冰上落地的时候屈膝，库珀。','Jets calibrated. Bend your knees when you land.'],
    tank:['备用氧气接好了。多出来的这几秒，请别拿去欣赏风景。','Reserve connected. Don’t spend the extra seconds sightseeing.'],
    gyro:['我会抵消转速偏差。三个卡爪都要锁紧。','I’ll cancel some drift. Lock all three clamps.'],
    trim:['前两个卡爪交给你，最后一个我来。','You take the first two clamps. I’ll take the last.'],
    plot:['已投射轨迹。弯过去，别碰到内圈。','Path projected. Swing wide of the inner ring.'],
    catch:['我留了一点燃料给出口修正。尽量靠近绿色航标。','I held a little fuel for the exit. Get close to the green marker.'],
    slow:['把每一次停顿也算进去。我们有时间。','Count the silence between the pulses. We have time.'],
    repeat:['我会发两遍。第一次用耳朵听，第二次看秒针。','Twice through. Listen first. Watch the hand the second time.']
  }
  return t(...replies[id]) || t(zh,en)
}

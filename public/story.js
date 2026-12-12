// All written dialogue lives in paired strings. Free-form radio messages are preserved verbatim.
export const freshGame = () => ({
  step: 0, callsign: '', letter: '', route: '', flight: null, escort: null, tune: [3,7],
  log: {TASK:[], CASE:[]}, answers: {}, completed: false
})

export const chapter = (step,t) => {
  if (step < 4) return ['01', t('离开地球','Departure'), '2187']
  if (step < 7) return ['02', t('失落的灯塔','The lost beacon'), step === 4 ? '2187' : '2190']
  if (step < 12) return ['03', t('时间的彼岸','Across time'), '2190']
  return ['04', t('潮声依旧','Homecoming'), '']
}

export const escorting = g => g.step === 12 && g.route === 'crew' && !g.escort

export function script(g,t) {
  const name = g.callsign
  const crew = g.route === 'crew'
  const flight = g.flight || {}
  if (escorting(g)) return {who:'TASK',line:'',kind:'flight',sky:'vista'}
  const first = t('小满  /  地球来信','Mira  /  Earth')
  const saved = t('来自地球的录音','Recording from Earth')
  const taskReply = g.answers.TASK
  const caseReply = g.answers.CASE
  const recorded = (reply, canned) => reply?.lang === t('zh','en') && reply?.live ? reply.text : canned
  const scenes = [
    [first, t('临走前，你把海边的灯塔钥匙给了我。灯我会开，雾笛也学会了。可你没告诉我，等你回来，还要过几个夏天？',
      'You left me the keys to the lighthouse. I know how to light the lamp now. Even got the foghorn working. But you never told me how many summers until you\'re home.'),
      t('接通驾驶舱','Open the bridge')],
    ['TASK',t('指挥官，黑洞边缘的灯塔站熄灭了。十二艘移民船正在靠近，它们需要灯塔引航。归潮号是唯一能赶到的船。',
      'Commander, the beacon at the edge of the black hole has gone dark. Twelve colony ships need its signal to cross. Only the Tidewalker can reach it in time.')],
    ['TASK',t('出发前，请告诉我你的呼号。哪怕时钟走散了，我也能从无线电里认出你。','One last check. Give me a call sign for the flight log. Even if our clocks drift apart, I\'ll know you on the radio.'), null,'callsign'],
    ['TASK',recorded(taskReply, t(`收到，${name}。航线上有三枚青色信标。驾驶归潮号穿过它们，避开碎石。请尽量把船漆留在船上。`,
      `Copy, ${name}. Fly through three cyan beacons and dodge the debris. Do try to keep the paint on the ship.`)), t('开始驾驶','Take the helm')],
    ['TASK', '', null, 'flight'],
    ['CASE',t(`三枚信标都收到了。${flight.hits ? '船壳上的划痕我来处理。' : '漂亮，一次碰撞都没有。'}船上才过了四小时，地球已过去三年。听，灯塔里藏着一段发给你的录音。`,
      `All three beacons acquired. ${flight.hits ? 'I\'ll take care of those scratches.' : 'Not a scratch on us.'} Four hours here, three years on Earth. Listen. There\'s a recording in the beacon addressed to you.`),
      t('校准接收器','Tune receiver')],
    ['CASE', '', null, 'signal'],
    [saved,t('今天是第三个夏至。有人说海浪永远不会重复，可我录了七千多次，终于找到两朵一样的了。你听。要是听见了，给我回个信吧。','Third midsummer without you. They say no two waves sound the same. After seven thousand recordings, I found a pair that do. Listen. If you hear them, write back.')],
    ['CASE',t(`${name}，信号窗口只剩十秒。我把发送时钟停在了这里。想对小满说什么？我会替你把话带回地球。`,
      `${name}, we have ten seconds of bandwidth. I\'ve held the transmission clock here. What would you like to tell Mira? I\'ll carry your words home.`), null, 'letter'],
    ['CASE',recorded(caseReply,t('信已经寄出去了。我把最后一秒留给了船舱里的声音。这样她能听见你在这里，听见你还在呼吸。',
      'Your message is on its way. I left a second of cabin sound at the end. Now she\'ll hear you there, still breathing.'))],
    ['TASK',t('灯塔的导航核心坏了。我们可以留在这里为十二艘船引航，再一起回家。你只会老去一天，地球却要再过十八年。','The beacon\'s guidance core is gone. We could guide all twelve ships ourselves and go home together. One more day for us. Eighteen more years for Earth.')],
    ['CASE',t('还有一个办法。把我和 TASK 留在灯塔，接替导航核心。你今年就能回家。两条航线都能救下船队。你来选。','Or you can leave TASK and me here to run the beacon. You\'ll be home this year. Both routes save the fleet. It\'s your call.'),null,'choice'],
    [crew ? 'TASK' : 'CASE',crew ? t(`${name}，第十二艘船刚刚通过。小满在这十八年里传来了六千多条潮汐记录。我把它们编成了一首曲子。回家路上，正好够听。`,
      `${name}, the twelfth ship is clear. Mira has sent over six thousand tide readings in eighteen years. I set them to music. Just long enough for the trip home.`) :
      t(`${name}，我们接上了。等你到了海边，朝天上闪两下灯。我和 TASK 会轮流回答。别让他先来，他的节拍实在太准了。`,
        `We\'re online, ${name}. Flash the lighthouse twice when you get home. TASK and I will take turns replying. Don\'t let him go first. His timing is far too perfect.`),
      t('返回地球','Return to Earth')],
    [t('小满','Mira'),crew ? t('你还是出发时的样子。别这么看我，我头发里那些白的都是海盐。来，帮我把门推开，这把锁卡了二十一年。','You look just as you did that day. Don\'t stare. All that white in my hair is sea salt. Help me with the door. This lock\'s been sticking for twenty-one years.') :
      t('才三个夏天，你就忘了灯怎么开？来，把手给我。一下，两下……你看，天上有两颗星星在抢着回答。','Only three summers and you\'ve forgotten how the lamp works? Here, give me your hand. Once, twice… Look! Two stars are trying to answer at the same time.'),
      t('听潮声','Listen to the tide')],
    [null,'',null,'ending']
  ]
  const [who, line, button, kind] = scenes[g.step]
  const sky = g.step < 5 ? 'bridge' : g.step < 10 ? 'relay' : g.step < 13 ? 'vista' : 'home'
  return {who, line, button:button || t('继续','Continue'), kind, sky}
}

export function tips(g,t) {
  if (escorting(g)) return t('驾驶归潮号穿过三枚信标。每通过一枚，就能送走四艘船，地球会过去六年。','Steer through three beacons. Each guides four ships across and costs six Earth years.')
  if (g.step === 2) return t('输入一个喜欢的名字作为呼号，再发送给 TASK。','Send TASK a name you like as your call sign.')
  if (g.step === 3 || g.step === 4) return t('用方向键或拖动飞船，碰到三枚青色菱形。错过的信标会再次出现。','Use arrow keys or drag to touch three cyan diamonds. Missed beacons will reappear.')
  if (g.step === 5 || g.step === 6) return t('录音的频率是 7，振幅是 3。调到这两个数，再锁定信号。','The recording has a frequency of 7 and an amplitude of 3. Match those values and lock on.')
  if (g.step === 7 || g.step === 8) return t('给小满留一句话，CASE 会将它送回地球。','Leave a few words for Mira. CASE will send them home.')
  if (g.step === 11) return t('亲自引航会再花掉地球十八年。留下两台机器人，今年就能返航。两种选择都能救下全部十二艘船。','Staying costs another eighteen Earth years. Leave both robots and you\'ll be home this year. All twelve ships make it either way.')
  if (g.step >= 12) return g.route === 'crew' ? t('船队已安全通过，我们一起回家。','The fleet is safe. We\'re going home together.') : t('我们留在这里引航。回家记得闪两次灯。','We\'re staying at the beacon. Flash the light twice when you\'re home.')
  return t('十二艘移民船正驶向失去信号的灯塔。归潮号要赶在它们之前恢复引航。','Twelve colony ships are heading for a dark beacon. We have to restore its signal before they arrive.')
}

export function context(g,t,mode) {
  const {line} = script(g,t)
  const mission = mode === 'callsign' ? 'The commander just supplied a call sign. Acknowledge it and instruct them to fly through three cyan beacons and avoid asteroids.' :
    mode === 'letter' ? 'The commander has supplied a personal letter to Mira. Acknowledge one detail with empathy as CASE. The ship has already sent the letter. Do not answer as Mira.' : 'Free conversation. No game actions.'
  return JSON.stringify({scene:chapter(g.step,t)[1], callsign:mode==='callsign'?'':g.callsign, mission, latestScene:line, guidance:mode==='callsign'?tips({...g,step:3},t):tips(g,t), flight:g.flight, route:g.route, tuner:g.step === 6?g.tune:undefined})
}

export function localAnswer(g,robot,msg,t) {
  const nav = robot==='TASK'
  if (/你是谁|介绍|who are you|your name/i.test(msg)) return nav ?
    t('我是 TASK，负责航行与轨道计算。幽默模块也归我管，虽然 CASE 对此有异议。','I\'m TASK. Navigation, orbital mechanics and, over CASE\'s objections, humor.') :
    t('我是 CASE，负责通信。就算只剩一丁点杂音，我也会试着从里面听出你的声音。','I\'m CASE. I listen for voices in the static. Especially yours.')
  if (/你好|在吗|嗨|hello|^hi\b|^hey\b/i.test(msg)) return nav ?
    t('信号清晰，指挥官。要我汇报当前任务吗？','Reading you clearly, Commander. Need the mission brief?') :
    t('我在。你那里听得到海浪声吗？是小满给我的一段录音。','I\'m here. Can you hear the waves? That\'s a recording Mira sent me.')
  if (/害怕|想家|难过|孤独|miss|scared|afraid|lonely/i.test(msg)) return nav ?
    t('我把地球的坐标算了好几遍。大概这就是机器人的想家。','I\'ve checked Earth\'s coordinates six times. I suppose that\'s how machines get homesick.') :
    t('我会一直听着。你想家的时候，可以跟我讲讲灯塔下的那片海。','I\'m listening. When you miss home, tell me about the sea under the lighthouse.')
  if (/小满|mira|妹妹/i.test(msg)) return t('你妹妹在地球守着灯塔。她总把潮声录在每段通信的开头。','Your sister tends a lighthouse on Earth. She starts each message with a few seconds of surf.')
  if (/黑洞|black hole|时间|time dilation/i.test(msg)) return t('越靠近黑洞，船上的时钟相对地球就走得越慢。两个时钟都没坏。','Near the black hole, our clock ticks more slowly relative to Earth\'s. Both clocks work.')
  return (nav?t('任务简报：','Briefing: '):t('我查了通信记录。','I checked the radio log. ')) + tips(g,t)
}

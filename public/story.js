// Adapted from the supplied screenplay. Page numbers in comments count the title page.
export const freshGame = () => ({
  step:0, log:{TARS:[], CASE:[]}, answers:{}, messages:{}, tune:[3,7],
  dust:'', watch:'', flight:null, dock:null, completed:false,
})
// Only a small fragment of each signal is played by hand.
export const signals = { dust:'10110010', watch:'..---....-' }
const chapters = [
  ['尘埃里的坐标','In the dust'],
  ['土星之外','Beyond Saturn'],
  ['一小时，七年','Seven years an hour'],
  ['冰封的谎言','Frozen lies'],
  ['引力与时间','Gravity and time'],
  ['书架背后','Behind the shelves'],
  ['新的家园','A new home']
]
const cast = {
  log:['库珀 · 飞行日志','Cooper · Flight log'], murph:['墨菲','Murph'],
  professor:['布兰德教授','Professor Brand'], amelia:['艾米莉亚·布兰德','Amelia Brand'],
  romilly:['罗米利','Romilly'], tom:['汤姆 · 地球录像','Tom · Earth recording'],
  birthday:['墨菲 · 地球录像','Murph · Earth recording'], doctor:['空间站医生','Station doctor'],
  mann:['曼恩博士','Dr. Mann'], TARS:['TARS','TARS'], CASE:['CASE','CASE']
}
function say(part,sky,actor,zh,en,zhAction='继续',enAction='Continue',extra={}) {
  return {part,sky,actor,words:[zh,en],action:[zhAction,enAction],...extra}
}
const play = (part,sky,kind,actor='TARS') => ({part,sky,kind,actor})
const scenes = [
  // pp. 2–41. Dust, coordinates, the mission and the watches.
  say(1,'room','log','我叫库珀。以前，我替 NASA 试飞飞机。现在，地里的麦子死光了，我只能种玉米。昨晚沙尘暴过后，女儿墨菲又说她房间里有个幽灵。',
    "I'm Cooper. I used to test aircraft for NASA. Now the wheat is gone and I grow corn. After the dust storm last night, my daughter Murph started talking about her ghost again.",'走进墨菲的房间',"Enter Murph's room"),
  say(1,'room','murph','爸爸，书又自己掉下来了。你看，地板上的灰尘排成了一条一条的。我把硬币扔过去，它就直直地砸在那条线上。',
    "Dad, the books fell again. Look at the lines in the dust. When I tossed a coin across one, it dropped straight down.",'检查引力异常','Inspect the lines'),
  play(1,'room','dust'),
  say(1,'room','log','引力把一对坐标写在了地板上。我开车跟着坐标走。到了山脚才发现，墨菲躲在副驾的毯子下面。铁丝网后面，NASA 还在工作。',
    "Gravity had written coordinates across her floor. I drove to the mountains. Murph was hiding under a blanket in the passenger seat. Behind the fence, NASA was still at work.",'进入地下基地','Enter NASA'),
  say(1,'nasa','professor','枯萎病迟早会毁掉玉米。土星附近出现了一个虫洞，我们派去的先遣队里，有三个人发回了好消息。库珀，我们需要你驾驶永恒号去确认。',
    "The blight will take the corn too. Three scouts beyond the wormhole near Saturn have sent promising signals. Cooper, we need you to pilot the Endurance and find us a home."),
  say(1,'nasa','professor','A 计划是解开引力方程，让空间站带着人们离开地球。要是我没能解出来，就得靠 B 计划，用船上的近五千枚受精卵重建人类文明。',
    "Plan A is to solve gravity and lift entire stations off Earth. If I fail, there's Plan B. Nearly five thousand fertilized eggs on your ship could start a new colony.",'回家道别','Go home to say goodbye'),
  say(1,'room','murph','我量过书架上每一个空隙，拼出了一个摩斯码单词。STAY。爸爸，它在叫你留下。',
    "I measured every gap between the books. The dots and dashes spell STAY. Dad, it's telling you to stay.",'拿出两块手表','Take out both watches'),
  say(1,'room','log','我把一块表留给了墨菲。我说，等我回来，我们可以把两块表放在一起。说不定那时候，我们的年纪就一样了。她没有回头。',
    "I left one watch with Murph. When I got back, we could put them side by side. We might even be the same age then. She never turned around.",'发射','Launch'),

  // pp. 43–60. The two robots, Saturn and the wormhole.
  say(2,'bridge','TARS','库珀，永恒号已入轨。我的幽默值是 100%，诚实度是 90%。趁布兰德、道尔和罗米利还没冬眠，你想问我什么，或者给我下什么指令？',
    "Cooper, we're in orbit. Humor at 100%, honesty at 90%. Before Brand, Doyle and Romilly go into cryosleep, any questions or orders for me?",null,null,{input:'orders'}),
  say(2,'bridge','TARS','收到，库珀。到土星还有两年。你们可以睡过去，我得醒着。看来没人替我考虑过这两年的娱乐问题。',
    "Copy, Cooper. Two years to Saturn. You get to sleep through them. I see no one planned for my entertainment.",'进入冬眠','Enter cryosleep',{answer:'orders'}),
  say(2,'bridge','CASE','冬眠结束。前面那个球体就是虫洞。穿过土星环时，跟紧三枚青色航标。到了另一头，我们就要靠自己了。',
    "Wake up, Cooper. That sphere ahead is the wormhole. Follow the three cyan navigation markers past Saturn. Beyond it, we're on our own.",'飞向虫洞','Approach the wormhole'),
  play(2,'bridge','flight','CASE'),
  say(2,'orbit','amelia','穿过虫洞时，有什么东西碰了一下我的手。像是有人在跟我握手。现在我们收到了米勒和曼恩的信号，埃德蒙斯的信号已经中断了。',
    "Something reached out in the wormhole. It felt like a handshake. We have signals from Miller and Mann. Edmunds has gone quiet.",'定位米勒星',"Locate Miller's planet",{flightStat:true}),

  // pp. 60–85. Miller, Doyle and twenty-three years of messages.
  say(3,'vista','romilly','米勒星离黑洞卡冈图雅太近了。在那里待一小时，地球上大约就过去七年。我留在永恒号上。你们得快去快回。',
    "Miller's planet is too close to Gargantua. One hour down there costs about seven years on Earth. I'll stay with the Endurance. Make it quick.",'锁定米勒的信号',"Find Miller's signal"),
  play(3,'vista','signal','CASE'),
  say(3,'miller','CASE','游骑兵号已着陆。水只到膝盖。布兰德找到了米勒的残骸。库珀，地平线上那一排山在动。那是浪！',
    "Ranger down. Knee-deep water. Brand found the wreckage of Miller's pod. Cooper, those mountains on the horizon are moving. They're waves!",'让 CASE 去救布兰德','Send CASE for Brand',{surf:true}),
  say(3,'miller','log','CASE 把布兰德抱回了舱里。道尔没来得及进门。巨浪淹了发动机。等水排干的每一分钟，地球上都过去了一个多月。',
    "CASE carried Brand back. Doyle didn't make it through the hatch. The wave flooded our engines. Every minute we waited for them to drain cost more than a month back home.",'重启引擎，返回永恒号','Restart engines and return'),
  say(3,'orbit','TARS','罗米利一直在等你们。他试过冬眠，后来就不想再睡了。库珀，你们离开了二十三年、四个月、八天。',
    "Romilly waited for you. He tried sleeping through it, then chose to stay awake. You've been gone twenty-three years, four months and eight days.",'查看积压的录像','Play the recordings'),
  say(3,'room','tom','爸，我毕业了。……这是露易丝，旁边是你孙子杰西。……后来，我们把杰西葬在了外公旁边。我不能再一直对着这台机器说话了。再见，爸。',
    "Dad, I graduated. … This is Lois. Say hello to your grandson, Jesse. … We buried Jesse next to Grandpa. I can't keep talking to this machine. Goodbye, Dad.",'播放最后一条','Play the last message'),
  say(3,'room','birthday','爸，今天是我生日。你走的时候说，等你回来，我们也许会一样大。今天，我跟你离开时一样大了。你现在回来，就刚刚好。',
    "Dad, it's my birthday. You said we might be the same age when you came home. Today I'm as old as you were when you left. Today would be a good day to come back.",'返回通讯舱','Back to the radio'),
  say(3,'orbit','CASE','库珀，地球只能把消息送进来。这里发不回去。你想对墨菲说的话，我可以替你留在飞行记录里。',
    "Cooper, messages only come through one way. We can't transmit back to Earth. I can keep what you want to tell Murph in the flight recorder.",null,null,{input:'letter'}),
  say(3,'orbit','CASE','录好了。我把它放在她的生日录像旁边。等哪天你能坐到她身边，就亲口说给她听。',
    "It's saved beside her birthday message. When you get to sit next to her again, tell her yourself.",'查看剩余燃料','Check fuel',{answer:'letter'}),

  // pp. 85–126. Mann and the Lander.
  say(4,'orbit','amelia','燃料只够再去一颗星球。我想去埃德蒙斯那里。我爱他，库珀。但我也看过他的数据。你还是决定去找那个一直在发信号的人，是吗？',
    "We have fuel for just one more planet. I want to go to Edmunds. I love him, Cooper, but I've also seen his data. You're choosing the man who kept broadcasting, aren't you?",'前往曼恩星',"Fly to Mann's planet"),
  say(4,'mann','mann','我以为再也见不到人了。你们看到的这些都是冻云。下面……下面有地面。让我带你去看看。',
    "I never thought I'd see another face. These are clouds of ice. Below them… there's a surface. Let me show you.",'接听来自地球的消息','Receive a message from Earth'),
  say(4,'room','birthday','布兰德教授去世了。他早就知道，少了黑洞内部的数据，方程根本解不开。你们走的时候，就打算把我们都留在这儿吗？爸爸，你知道吗？',
    "Professor Brand died. He knew all along the equation needed data from inside a black hole. Were we always going to be left here? Dad, did you know?",'返回冰原','Back to the ice'),
  say(4,'mann','log','曼恩承认他伪造了数据。他把我丢在冰原，抢走了游骑兵号。布兰德听见我的呼救时，营地那边传来爆炸声。罗米利没能出来。',
    "Mann admitted he'd faked the data. He left me on the ice and took the Ranger. As Brand answered my distress call, an explosion tore through camp. Romilly was gone.",'乘登陆艇追上曼恩','Pursue Mann in the Lander'),
  say(4,'mann','CASE','曼恩在对接未密封时打开了舱门。永恒号爆炸失压，他死了。飞船正在坠落，转速每分钟六十七……六十八转。库珀，你要做什么？',
    "Mann opened the hatch without a seal. The airlock blew. He's gone. The Endurance is falling, spinning at sixty-seven… sixty-eight RPM. Cooper, what are you doing?",'对接','Dock'),
  play(4,'mann','dock','CASE'),

  // pp. 127–139. Slingshot and separation.
  say(5,'vista','CASE','锁定成功！永恒号已经稳定。燃料不够回地球了。借卡冈图雅的引力弹弓，我们还能把布兰德送去埃德蒙斯星。代价是五十一年。',
    "Locked! The Endurance is stable. We can't get back to Earth. A slingshot around Gargantua could get Brand to Edmunds. It'll cost us fifty-one years.",'进入黑洞近轨','Begin the slingshot'),
  say(5,'vista','TARS','我的登陆艇燃料耗尽，准备分离。如果我能拿到奇点的量子数据，就得想办法把它送出去。库珀，咱们另一边见。',
    "My Lander is spent. Ready to detach. If I get the quantum data from the singularity, we'll have to find a way to send it out. See you on the other side, Cooper.",'分离 TARS 的登陆艇','Detach the Lander'),
  say(5,'vista','amelia','库珀，你为什么也要分离？你说过我们还有办法一起过去的。库珀，回答我！',
    "Cooper, why is your Ranger detaching too? You told me we could both make it. Cooper, answer me!",'减轻永恒号的负荷 · 分离','Detach the Ranger'),

  // pp. 140–149. The two signals and the seconds hand.
  say(6,'time','log','弹射之后，我掉进了墨菲的书架背后。每一格都是她房间里的某一刻。我拼命推落书本，敲出 STAY。可那天的我，还是走了。',
    "I ejected and fell behind Murph's bookshelf. Each opening is a different moment in her room. I knocked the books down to spell STAY. I watched myself leave anyway."),
  say(6,'time','TARS','库珀，你还活着。我拿到了量子数据。这里的引力能穿过时间。你已经知道了，对吗？那个幽灵一直都是你。',
    "Cooper, you're alive. I have the quantum data. Gravity can cross time in here. You've worked it out, haven't you? You were her ghost.",'用引力写下 NASA 坐标','Write the NASA coordinates'),
  say(6,'time','log','我让尘埃落回那些粗细不一的线上。我把自己送上了这趟旅程。现在，我得找到长大后的墨菲。她一定会回来拿那块表。',
    "I drew those lines in the dust. I sent myself here. Now I need to reach Murph as an adult. She'll come back for the watch. I know she will.",'找到秒针','Find the second hand'),
  say(6,'time','TARS','我会把量子数据转成摩斯码。你来拨动秒针。先跟着我发完开头两组，剩下的照这个节奏继续。',
    "I'll translate the quantum data into Morse. You move the second hand. Follow my first two groups, then keep that rhythm going.",'传递量子数据','Transmit the data'),
  play(6,'time','watch'),
  say(6,'room','murph','秒针一直在重复同一段节奏。爸，我知道是你了。把这些数填进方程里……我解出来了！',
    "The second hand keeps repeating a pattern. Dad, I know it's you. Put those numbers into the equation and… I've got it!",'穿过坍缩的超立方体','Through the collapsing tesseract'),
  say(6,'vista','log','是未来的人类造了这个地方。在超立方体合拢的一刻，我看到了穿过虫洞的永恒号。我伸出手，碰到了布兰德的手。',
    "People built this place. Our descendants. As the tesseract closed, I saw the Endurance entering the wormhole. I reached through and touched Brand's hand.",'睁开眼睛','Open your eyes'),

  // pp. 150–157. Cooper Station and Edmunds.
  say(7,'station','doctor','库珀先生，你已经 124 岁了。巡逻艇在土星附近发现了你。欢迎来到库珀空间站。别误会，这里是以你女儿的名字命名的。',
    "Mr. Cooper, you're 124 years old. A patrol found you near Saturn. Welcome to Cooper Station. Just to be clear, it's named after your daughter.",'去见墨菲','Visit Murph'),
  say(7,'station','murph','爸，他们都以为是我一个人解开了方程。可我一直戴着这块表。我知道你会回来，因为你答应过我。',
    "Dad, they thought I solved it all by myself. I've been wearing this watch the whole time. I knew you'd come back. You promised me."),
  say(7,'station','murph','我的孩子们都在这儿。你去找布兰德吧。她一个人在那么远的地方，也许已经在新的太阳底下安顿好了。',
    "My children are here with me. Go find Brand. She's out there in another galaxy, maybe settling in under the light of a new sun.",'和 TARS 走进机库','Enter the hangar with TARS'),
  say(7,'edmunds','log','埃德蒙斯没能等到她。布兰德和 CASE 在山脚搭起了营地。夕阳下，她摘掉头盔，吸了一口气。土星轨道上，机库里少了一架游骑兵号。',
    "Edmunds didn't live to see her arrive. Brand and CASE set up camp. In the last light she takes off her helmet and breathes. Back at Saturn, a Ranger is missing from the hangar.",'飞向新的家园','Set a course for home'),
  play(7,'edmunds','ending')
]
export const lastStep = scenes.length-1
export function chapter(step,t) {
  const {part,sky} = scenes[step]
  const location = {
    room:['地球','Earth'], nasa:['NASA','NASA'],orbit:['永恒号','Endurance'],bridge:['永恒号','Endurance'],
    miller:['米勒星',"Miller's planet"], mann:['曼恩星',"Mann's planet"], vista:['卡冈图雅','Gargantua'],
    time:['超立方体','Tesseract'],station:['库珀空间站','Cooper Station'], edmunds:['埃德蒙斯星',"Edmunds' planet"]
  }
  return [String(part).padStart(2,'0'),t(...chapters[part-1]),t(...location[sky])]
}
export function script(g,t) {
  const s=scenes[g.step]
  const result = g.answers[s.answer]
  return {...s, who:t(...cast[s.actor]), line:result?.live && result.lang===t('zh','en') ? result.text : s.words ? t(...s.words) : '',
    button:s.action?t(...s.action):'',kind:s.input || s.kind || 'story'}
}

export function tips(g,t) {
  const s=script(g,t)
  const hints={
    dust:['从左往右读，粗线是 1，细线是 0。开头这一段是 10110010。','Read left to right. Thick is 1 and thin is 0. The first group reads 10110010.'],
    orders:['你可以让我把幽默值调到 75%，也可以问我关于虫洞的问题。','Ask me to lower humor to 75%, or ask about the wormhole.'],
    flight:['用方向键或拖动飞船穿过三枚青色航标。错过的航标会再次出现。','Use arrows or drag to cross three cyan markers. Missed markers return.'],
    signal:['把接收频率调到 7，振幅调到 3，再锁定信号。','Tune frequency to 7 and amplitude to 3, then lock the signal.'],
    letter:['说说你看完生日录像后的感受。CASE 会把这句话留在船上。','Tell CASE how you felt watching the birthday message. It stays in the ship log.'],
    dock:['按住空格键或画面，在绿色区间松手，目标是每分钟 68 转。','Hold Space or press the canvas. Release in the green zone at 68 RPM.'],
    watch:['按顺序输入两短三长，再四短一长，发出量子数据的前两组。','Two short, three long, then four short and one long pulse.'],
    ending:['墨菲让你去找布兰德。你和 TARS 已经出发了。','Murph asked you to find Brand. You and TARS are on your way.']
  }
  return hints[s.kind]?t(...hints[s.kind]):s.line
}
export function context(g,t,mode) {
  const s=script(g,t)
  const mission=mode==='orders'?'Cooper is talking to TARS in Earth orbit before cryosleep. Respond naturally to his question or humor setting. Saturn is two years away.' :
    mode==='letter'?'Cooper has just dictated a private message to Murph after her birthday recording. As CASE, acknowledge one detail with care. This is a local ship log. It cannot be transmitted back to Earth. Do not answer as Murph.' :
    'Talk with Cooper. Offer help grounded in the current scene. Never introduce events beyond this moment.'
  return JSON.stringify({scene:chapter(g.step,t).slice(1).join(' / '),mission,latestScene:s.line,objective:s.button,
    guidance:mode==='chat'?tips(g,t):'',flight:g.flight,docking:g.dock,tuning:s.kind==='signal'?g.tune:undefined})
}
export function localAnswer(g,robot,msg,t) {
  const tars=robot==='TARS'
  if (/你是谁|介绍|who are you|your name/i.test(msg)) return tars?
    t('我是 TARS。诚实度 90%。你大概想问剩下那 10% 在哪儿。',"I'm TARS. Honesty at 90 percent. You're wondering about the other ten.") :
    t('我是 CASE。飞行、对接和搜救都可以交给我。',"CASE here. Flight, docking and rescue are my department.")
  if (/你好|在吗|嗨|hello|^hi\b|^hey\b/i.test(msg)) return tars ?
    t('信号清晰，库珀。想聊任务还是我的幽默值？','Loud and clear, Cooper. The mission or my humor setting?') :
    t('听得见，库珀。需要帮你核对下一步吗？','I hear you, Cooper. Should we check the next step?')
  if (/幽默|humou?r/i.test(msg)) return tars?t('我可以把幽默值降到 75%。其实你笑了。','I can take it down to 75 percent. You did smile.') : t('这部分我交给 TARS。','I leave that to TARS.')
  if (/墨菲|murph|女儿|想家|miss home/i.test(msg)) return t('她记得你给她的手表，也记得你说过要回家。','She remembers the watch you gave her, and your promise to come home.')
  if (/黑洞|black hole|时间膨胀|time dilation/i.test(msg)) return t('越靠近卡冈图雅，我们的时钟相对地球就走得越慢。','Near Gargantua, our clocks run more slowly relative to Earth.')
  return tips(g,t)
}

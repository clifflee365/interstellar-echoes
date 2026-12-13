import { operations, planLine } from './crew.js'
import { dustHint } from './puzzles.js'

export const freshGame = () => ({
  step:0, log:{TARS:[],CASE:[]}, answers:{}, messages:{}, decisions:{}, plans:{},
  tune:[3,7,5], target:[6+Math.floor(Math.random()*3),2+Math.floor(Math.random()*3),1+Math.floor(Math.random()*4)],
  dust:{board:0,rotation:Math.floor(Math.random()*4),cells:[],checks:0,hints:0},
  watch:{round:0,misses:0,seed:Math.floor(Math.random()*10)}, orbit:{round:0,shots:0},
  reports:{},flight:null, rescue:null, ice:null, dock:null, completed:false
})
export const chapters = [
 ['风暴前夕','Before the storm'],['尘埃里的坐标','In the dust'],['留下来','Stay'],
 ['最后的蓝色','The last blue'],['土星之外','Beyond Saturn'],['一小时，七年','Seven years an hour'],
 ['二十三年','Twenty-three years'],['两封遗书','Two farewells'],['冰封的谎言','Frozen lies'],
 ['失控的永恒号','Free fall'],['五十一年','Fifty-one years'],['书架背后','Behind the shelves'],
 ['秒针','The second hand'],['新的家园','A new home']
]
const cast = {
  log:['库珀 · 飞行日志','Cooper · Flight log'], murph:['墨菲','Murph'], dad:['库珀','Cooper'],
  professor:['布兰德教授','Professor Brand'], amelia:['艾米莉亚·布兰德','Amelia Brand'],
  romilly:['罗米利','Romilly'], tom:['汤姆 · 地球录像','Tom · Earth recording'],
  boy:['汤姆','Tom'], grandpa:['唐纳德','Donald'], doyle:['道尔','Doyle'],
  adult:['墨菲 · 地球','Murph · Earth'], birthday:['墨菲 · 地球录像','Murph · Earth recording'],
  doctor:['空间站医生','Station doctor'], old:['墨菲','Murph'],
  mann:['曼恩博士','Dr. Mann'], TARS:['TARS','TARS'], CASE:['CASE','CASE']
}
function say(part,sky,actor,zh,en,zhAction='继续',enAction='Continue',extra={}) {
  return {part,sky,actor,words:[zh,en],action:[zhAction,enAction],...extra}
}
const play = (part,sky,kind,actor='TARS') => ({part,sky,kind,actor})
const scenes=[]
function act(part,sky) {
  const add=(actor,zh,en,cz,ce,extra)=>scenes.push(say(part,sky,actor,zh,en,cz,ce,extra))
  function order(key,zh,en) {
    const [actor]=operations[key]
    add(actor,zh,en,null,null,{input:key})
    add(actor,'','',undefined,undefined,{answer:key})
  }
  function choose(key,actor,zh,en,a,b) {
    add(actor,zh,en,null,null,{choice:key,options:[a,b]})
    add(actor,a[2],a[3],undefined,undefined,{branch:key,other:[b[2],b[3]]})
  }
  return {add,choose,order}
}
let {add,choose,order}=act(1,'farm')
function at(part,sky) { ({add,choose,order}=act(part,sky)) }

// Each chapter interleaves its scripted scenes with the player's own transmissions.
add('murph','爸。爸，醒醒。你又在梦里说飞行高度了。','Dad. Wake up. You were calling out numbers in your sleep again.')
add('log','我最后一次试飞是在十二年前。每次梦里，飞机都在同一个地方往下掉。这次醒来，枕头上多了一层土。','My last test flight was twelve years ago. Every night I lose altitude at the same spot. This morning there’s a film of dirt on my pillow.','下楼吃早饭','Go downstairs')
add('grandpa','碗口朝下放，等粥上桌再翻过来。汤姆，送你妹妹上学之前，记得把车胎补了。','Bowls upside down until breakfast is ready. Tom, patch that tire before you drive your sister to school.')
add('boy','爸，你听。那声音不像收割机。快看玉米上面！','Listen, Dad. That’s no combine. Look over the corn!')
choose('drive','murph','它没有驾驶员？那是谁在带它回家？','No pilot? Who’s taking it home?',
  ['把电脑递给墨菲','Let Murph fly','我只把手指放在触控板上，它就转了个弯。爸，它在跟着我！','I barely touched the pad and it banked. Dad, it’s following me!'],
  ['让汤姆追上它','Let Tom drive','哥哥把车开进了玉米地。爸，你笑起来的时候和照片里穿飞行服的那个人一模一样。','Tom drove straight through the corn. Dad, when you smile you look just like that pilot in the old photo.'])
add('dad','它大概一个人在天上转了十年。太阳能板还能让一座农场亮起来。走吧，我们送它到湖边降落。','It’s been up there on its own for ten years. Those solar panels could power a farm. Let’s land it by the lake.')
add('log','家长会开到一半，老师说汤姆适合种地。说到墨菲，她把一本旧课本推到我面前。墨菲因为坚持人类真的登上过月球，和同学打了一架。','At school they told me Tom would make a fine farmer. Then the teacher pushed an old textbook across the desk. Murph got into a fight insisting we really did land on the moon.')
add('murph','如果有一天他们连怎么上去都忘了，你还记得吗？','If one day nobody remembers how to get up there, will you?')
add('dad','我记得几样。剩下的，咱们一起算。','I remember a few things. We’ll figure out the rest together.','去看球赛','Head to the ball game')
add('log','第七局还没打完，太阳就不见了。看台上的人熟练地掏出口罩。回到家，墨菲突然抓住了我的袖子。','Before the seventh inning was over the sun disappeared. Everyone reached for a mask. Back at the house Murph caught my sleeve.')
add('murph','我的窗户……我早上没关。','My window. I left it open this morning.','冲上楼','Run upstairs')

at(2,'room')
scenes.push(say(2,'room','murph','爸爸，书又自己掉下来了。你看，地板上的灰尘排成了一条一条的。我把硬币扔过去，它就直直地砸在那条线上。',
    "Dad, the books fell again. Look at the lines in the dust. When I tossed a coin across one, it dropped straight down.",'检查引力异常','Inspect the lines'))
add('dad','先别扫。要是幽灵想跟你说话，咱们就当科学家。先记录，再猜。','Don’t sweep. If your ghost wants to talk, we’ll be scientists. Measure first, guess later.')
add('murph','刚才有风，把中间吹花了。还好我记下了每一排、每一列有几段厚灰。能把原来的图补回来吗？','A gust blew out the middle. I wrote down the lengths of the thick patches in each row and column. Can we draw it back?','摊开墨菲的笔记','Open Murph’s notebook')
scenes.push(play(2,'room','dust','murph'))
add('murph','把两张图叠在地图上……山那边有个交点。你明天会去，对不对？','Lay the two grids over the map… they meet beyond the mountains. You’re going tomorrow, aren’t you?')
at(2,'farm')
scenes.push(say(2,'farm','log','引力把一对坐标写在了地板上。我开车跟着坐标走。到了山脚才发现，墨菲躲在副驾的毯子下面。铁丝网后面，NASA 还在工作。',
    "Gravity had written coordinates across her floor. I drove to the mountains. Murph was hiding under a blanket in the passenger seat. Behind the fence, NASA was still at work.",'进入地下基地','Enter NASA'))
at(2,'nasa')
add('TARS','请解释你是怎么找到这里的。顺便提醒一句，我的审讯程序没有更新儿童选项。','Explain how you found us. Fair warning, my interrogation software doesn’t have a setting for children.')
add('murph','你那双脚底下有轮子。你也是我爸造的吗？','You’ve got wheels under your feet. Did my dad build you too?')
add('amelia','放松，TARS。库珀，十二年前你开的试验机还在下面。你要不要带你女儿去看看？','Easy, TARS. Cooper, the craft you flew twelve years ago is still downstairs. Would you like to show your daughter?')

at(3,'nasa')
scenes.push(say(3,'nasa','professor','枯萎病迟早会毁掉玉米。土星附近出现了一个虫洞，我们派去的先遣队里，有三个人发回了好消息。库珀，我们需要你驾驶永恒号去确认。',
    "The blight will take the corn too. Three scouts beyond the wormhole near Saturn have sent promising signals. Cooper, we need you to pilot the Endurance and find us a home."))
add('professor','十二个人，十二艘船，单程。每个人只有一枚信标。我们把这个计划叫作拉撒路。','Twelve people. Twelve ships. One way. A beacon each. We called it Lazarus.')
choose('plan','professor','你还没问，找到家园之后，地面上的人怎么过去。','You haven’t asked how we’ll get everyone off the ground.',
 ['这座基地能飞吗？','Can this building fly?','你一路走进来的走廊是弧形的。这整座基地建在一个离心筒里。','Notice the slope of the corridors? This entire facility is built inside a centrifuge.'],
 ['如果我们来不及呢？','What if time runs out?','隔壁有个冷库。里面每一支小管都足够让一个姓氏延续下去。','Next door is a cold room. Every little tube in there could carry a family name into the future.'])
scenes.push(say(3,'nasa','professor','A 计划是解开引力方程，让空间站带着人们离开地球。要是我没能解出来，就得靠 B 计划，用船上的近五千枚受精卵重建人类文明。',
    "Plan A is to solve gravity and lift entire stations off Earth. If I fail, there's Plan B. Nearly five thousand fertilized eggs on your ship could start a new colony.",'回家道别','Go home to say goodbye'))
at(3,'farm')
add('grandpa','你这两天一直在修那辆根本没坏的车。去跟孩子们说吧。','You’ve spent two days fixing a truck that isn’t broken. Go talk to your kids.')
add('boy','等你走了，皮卡能算我的吗？……不，我是说，我会替你照看它。','Can I have the truck when you go? … I mean, I’ll look after it for you.')
at(3,'room')
scenes.push(say(3,'room','murph','我量过书架上每一个空隙，拼出了一个摩斯码单词。STAY。爸爸，它在叫你留下。',
    "I measured every gap between the books. The dots and dashes spell STAY. Dad, it's telling you to stay.",'拿出两块手表','Take out both watches'))
choose('promise','murph','你说过剩下的要一起算。你究竟什么时候回来？','You said we’d work it out together. When exactly will you be back?',
 ['我一定会回来','I promise I’ll come back','那就说两遍。这样我生气不理你的时候，也能听见一遍。','Say it twice. That way I’ll hear it once even if I’m too mad to listen.'],
 ['我也不知道','I don’t know yet','那我来算。你带一块表走，另外一块留给我。','Then I’ll do the math. Take a watch. Leave the other one here.'])
scenes.push(say(3,'room','log','我把一块表留给了墨菲。我说，等我回来，我们可以把两块表放在一起。说不定那时候，我们的年纪就一样了。她没有回头。',
    "I left one watch with Murph. When I got back, we could put them side by side. We might even be the same age then. She never turned around.",'走向皮卡','Walk to the truck'))
at(3,'farm')
add('log','我在车道口停下来，掀开副驾上的毯子。这次，下面什么也没有。等我从后视镜看见她跑出来的时候，倒计时已经开始了。','I stopped at the end of the drive and lifted the blanket on the passenger seat. Empty this time. By the time I saw her running in the mirror, the countdown had begun.','十，九，八……','Ten, nine, eight…')

at(4,'bridge')
add('doyle','一级分离。你一直盯着窗外，库珀。','First stage away. You keep looking out that window, Cooper.')
add('dad','想看看从多高的地方开始，就看不见尘土了。','I wanted to see how high we had to go before you couldn’t see the dust.')
at(4,'orbit')
add('log','永恒号像一只没上发条的表，悬在最后一点蓝色上方。我把游骑兵号送进它中央的阴影，听见三声金属轻响。','The Endurance hung like an unwound watch over the last strip of blue. I slid the Ranger into its shadow and heard three little clicks.')
at(4,'bridge')
order('orders','库珀，我的幽默值是 100%，诚实度是 90%。两年航程还很长。要我怎么跟你汇报？','Cooper, humor at 100%, honesty at 90%. Two years to Saturn. How would you like your reports?')
at(4,'sleep')
add('romilly','这层金属有几毫米厚？闭上眼，我就能听见外面什么都没有。','How many millimeters thick is that hull? I close my eyes and I can hear all that nothing outside.')
choose('sound','romilly','你在耳机里放的是什么？','What’s playing in your headphones?',
 ['给他听雨声','Play the rain','有一滴水总落在同一片叶子上。好奇怪，我刚才居然在等下一滴。','One drop keeps hitting the same leaf. Funny. I caught myself waiting for the next one.'],
 ['给他听农场的风声','Play the cornfield','那种沙沙声是叶子？我还以为是海。能借我听到睡着吗？','That rustling is leaves? I thought it was the sea. Can I keep these until I fall asleep?'])
add('amelia','第一次躺进去会觉得冷。不要屏住呼吸。等你觉得水暖和了，我们就到了。','It’s cold getting in. Don’t hold your breath. By the time the water feels warm, we’ll be there.','闭上眼睛','Close your eyes')

at(5,'saturn')
scenes.push(say(5,'saturn','CASE','冬眠结束。前面那个球体就是虫洞。穿过土星环时，跟紧三枚青色航标。到了另一头，我们就要靠自己了。',
    "Wake up, Cooper. That sphere ahead is the wormhole. Follow the three cyan navigation markers past Saturn. Beyond it, we're on our own.",'飞向虫洞','Approach the wormhole'))
order('approach','土星环的碎冰在干扰导航。电力只够给一个系统增压。你担心错过航标，还是担心反应时间太短？','Ice in the rings is disrupting navigation. Power for one assist. Are you more worried about missing markers or reaction time?')
scenes.push(play(5,'saturn','flight','CASE'))
scenes.push(say(5,'saturn','CASE','三个航标全部通过。剩下的距离我会跟着你的航向走。','Three markers cleared. I’ll follow your heading the rest of the way.','继续','Continue',{report:'flight',answer:'report-flight'}))
add('romilly','拿一张纸，在两端画两个点。把纸折起来，让两点碰在一起。现在想想，纸上的一个圆洞，在三维空间里是什么形状？','Draw a dot at each end of a page. Fold it until they meet. What does a circular hole in the paper look like in three dimensions?')
add('dad','球。难怪从这里能看到另一边的星星。','A sphere. That’s why I can see the stars on the other side.')
add('amelia','这里的光在拐弯……等等。把手电关了。有什么东西正在朝我的手伸过来。','The light’s bending… Wait. Kill the torch. Something’s reaching for my hand.','让飞船自由滑行','Let the ship drift')
scenes.push(say(5,'orbit','amelia','穿过虫洞时，有什么东西碰了一下我的手。像是有人在跟我握手。现在我们收到了米勒和曼恩的信号，埃德蒙斯的信号已经中断了。',
    "Something reached out in the wormhole. It felt like a handshake. We have signals from Miller and Mann. Edmunds has gone quiet.",'定位米勒星',"Locate Miller's planet",{flightStat:true}))

at(6,'vista')
scenes.push(say(6,'vista','romilly','米勒星离黑洞卡冈图雅太近了。在那里待一小时，地球上大约就过去七年。我留在永恒号上。你们得快去快回。',
    "Miller's planet is too close to Gargantua. One hour down there costs about seven years on Earth. I'll stay with the Endurance. Make it quick.",'锁定米勒的信号',"Find Miller's signal"))
add('doyle','让永恒号停在时间偏移之外，只有游骑兵号下去。每次转弯都在烧燃料。','Keep Endurance outside the time shift. Take just the Ranger down. Every turn costs fuel.')
scenes.push(play(6,'vista','signal','CASE'))
scenes.push(say(6,'vista','TARS','信号锁定。注意，收到重复信号只能证明发射器还在工作。','Locked. A repeating signal only tells us the transmitter is still working.','继续','Continue',{report:'signal',answer:'report-signal'}))
at(6,'miller')
add('amelia','这里的水很浅。定位器就在前面。我看到一片金属，上面有米勒的名字。','The water is shallow. The locator’s just ahead. There’s a piece of metal with Miller’s name on it.')
add('dad','我们到的时候她也许才落地几分钟。她发回来的第一条消息，还在不停重复。','From down here she may have landed just minutes ago. We’ve been hearing the very same message over and over.')
scenes.push(say(6,'miller','CASE','游骑兵号已着陆。水只到膝盖。布兰德找到了米勒的残骸。库珀，地平线上那一排山在动。那是浪！',
    "Ranger down. Knee-deep water. Brand found the wreckage of Miller's pod. Cooper, those mountains on the horizon are moving. They're waves!",'让 CASE 去救布兰德','Send CASE for Brand',{surf:true}))
order('ocean','布兰德被残骸压住了。库珀，我能下水。你来指挥，我带救援索还是把功率全给推进器？','Brand is pinned. I can reach her. Your call, Cooper. A rescue line or full power to my thrusters?')
scenes.push(play(6,'miller','rescue','CASE'))
scenes.push(say(6,'miller','CASE','布兰德已回舱。我还在听道尔的频道。只有水声。','Brand is inside. I’m still monitoring Doyle’s channel. All I hear is water.','继续','Continue',{report:'rescue',answer:'report-rescue'}))
scenes.push(say(6,'miller','log','CASE 把布兰德抱回了舱里。道尔没来得及进门。巨浪淹了发动机。等水排干的每一分钟，地球上都过去了一个多月。',
    "CASE carried Brand back. Doyle didn't make it through the hatch. The wave flooded our engines. Every minute we waited for them to drain cost more than a month back home.",'排空发动机','Drain the engines'))
add('amelia','道尔刚才就在我后面。我拿到的……只是一块空的数据盒。','Doyle was right behind me. And all I brought back… was an empty box.')
add('dad','先坐好。回来路上别看表。','Strap in. Don’t look at the clock on the way up.','返回永恒号','Return to Endurance')

at(7,'orbit')
add('log','舱门开了。我差点没认出那个扶在扶手上的老人。罗米利的耳机上缠了好几层胶带。','The hatch opened. I almost didn’t recognize the old man holding the rail. Layers of tape held his headphones together.')
scenes.push(say(7,'orbit','TARS','罗米利一直在等你们。他试过冬眠，后来就不想再睡了。库珀，你们离开了二十三年、四个月、八天。',
    "Romilly waited for you. He tried sleeping through it, then chose to stay awake. You've been gone twenty-three years, four months and eight days.",'坐在他身边','Take a seat'))
add('romilly','先别进去。给我一分钟。我有很久没和一个真的站在我面前的人说过话了。','Wait. Just give me a minute. It’s been a long time since I spoke to somebody who was actually there.',undefined,undefined,{memory:'sound'})
at(7,'messages')
add('log','我拉上帘子。屏幕上的汤姆十七岁。我把画面停在他刚要开口的那一秒，坐了很久。','I pulled the curtain. Tom was seventeen on the screen. I paused it just as his mouth opened. I sat there a long time.')
add('tom','爸，我毕业了。你猜怎么着？墨菲偷开外公的车，把车撞了！她没事。你的皮卡也没事，放心。','Dad, I graduated. Guess what? Murph borrowed Grandpa’s car and wrecked it! She’s fine. Your truck is fine too. Relax.')
add('tom','还记得我上次提起的姑娘吗？露易丝，过来。爸，这是杰西。来，小家伙，跟爷爷打个招呼。','Remember the girl I told you about? Lois, come over here. Dad, this is Jesse. Go on, little guy. Say hi to Grandpa.')
add('log','屏幕黑了又亮。窗外的土星早就不见了。画面里那把婴儿椅也不在了。','The screen went dark and lit up again. Saturn was long gone from my window. The high chair was gone from his.')
add('tom','我们把杰西葬在外公旁边。露易丝说我得让你走了。她说得对。我不能一直坐在这里等。再见，爸。','We buried Jesse next to Grandpa. Lois says I have to let you go. She’s right. I can’t keep sitting here waiting. Goodbye, Dad.','播放最后一封录像','Play the last recording')
scenes.push(say(7,'messages','birthday','爸，今天是我生日。你走的时候说，等你回来，我们也许会一样大。今天，我跟你离开时一样大了。你现在回来，就刚刚好。',
    "Dad, it's my birthday. You said we might be the same age when you came home. Today I'm as old as you were when you left. Today would be a good day to come back.",'返回通讯舱','Back to the radio'))
scenes.push(say(7,'messages','CASE','库珀，地球只能把消息送进来。这里发不回去。你想对墨菲说的话，我可以替你留在飞行记录里。',
    "Cooper, messages only come through one way. We can't transmit back to Earth. I can keep what you want to tell Murph in the flight recorder.",null,null,{input:'letter'}))
scenes.push(say(7,'messages','CASE','录好了。我把它放在她的生日录像旁边。等哪天你能坐到她身边，就亲口说给她听。',
    "It's saved beside her birthday message. When you get to sit next to her again, tell her yourself.",'查看剩余燃料','Check fuel',{answer:'letter'}))

at(8,'orbit')
add('amelia','从这里看不见我父亲的办公室了。可我闭上眼睛，还是知道他把粉笔搁在哪儿。','I can’t see my father’s office from here. But if I close my eyes I know exactly where he left the chalk.')
at(8,'nasa')
add('adult','教授，这一步总把答案带回起点。你把时间当成了常量。我们算了这么多年，为什么从没把它擦掉？','Professor, this step keeps bringing us back to the beginning. You held time constant. In all these years why did we never erase it?')
add('professor','墨菲……我以为只要让他们相信有办法，他们就会一起把空间站建完。我想让你原谅我。','Murph… I thought if people believed there was a way, they’d finish building the stations together. I wanted you to forgive me.')
add('adult','我不在乎你要我原谅什么。告诉我，我爸走的时候知不知道？他到底知不知道？','I don’t care what you want me to forgive. Tell me. Did my father know when he left? Did he know?')
at(8,'bridge')
add('romilly','曼恩的信标还亮着。埃德蒙斯的数据好得多，可他已经三年没有发出新的信号了。','Mann’s beacon is still active. Edmunds had much better data. But he hasn’t sent anything in three years.')
choose('vote','amelia','要是我告诉你，我知道埃德蒙斯听见我的声音一定会回答，你会把这当成证据吗？','If I told you Edmunds would answer the moment he heard my voice, would you count that as evidence?',
 ['你爱他吗？','Do you love him?','是。我想再见到他。我也想知道，为什么隔着这么远，想念一个人还是这么具体。','Yes. I want to see him. And I want to know why missing someone feels so precise across all that distance.'],
 ['让我看看读数','Show me the readings','氧气和有机物都比曼恩星多。我标了每一次采样的误差。你可以自己看。','More oxygen and organics than Mann’s planet. I marked the margin of error on every sample. See for yourself.'])
scenes.push(say(8,'orbit','amelia','燃料只够再去一颗星球。我想去埃德蒙斯那里。我爱他，库珀。但我也看过他的数据。你还是决定去找那个一直在发信号的人，是吗？',
    "We have fuel for just one more planet. I want to go to Edmunds. I love him, Cooper, but I've also seen his data. You're choosing the man who kept broadcasting, aren't you?",'前往曼恩星',"Fly to Mann's planet"))
add('TARS','曼恩星航线已设定。库珀，你留了刚够返航的燃料。我想布兰德也看见了。','Course set for Mann. You kept just enough fuel for the trip home, Cooper. I think Brand noticed.','降落在冰原','Land on the ice')

at(9,'mann')
add('log','营地里只剩一个休眠舱在耗电。舱盖掀开时，曼恩博士伸手抱住我。他哭得像个孩子。','One sleeping pod was drawing all the power in camp. As the lid lifted, Dr. Mann reached out and held me. He cried like a child.')
scenes.push(say(9,'mann','mann','我以为再也见不到人了。你们看到的这些都是冻云。下面……下面有地面。让我带你去看看。',
    "I never thought I'd see another face. These are clouds of ice. Below them… there's a surface. Let me show you.",'接听来自地球的消息','Receive a message from Earth'))
at(9,'messages')
scenes.push(say(9,'messages','birthday','布兰德教授去世了。他早就知道，少了黑洞内部的数据，方程根本解不开。你们走的时候，就打算把我们都留在这儿吗？爸爸，你知道吗？',
    "Professor Brand died. He knew all along the equation needed data from inside a black hole. Were we always going to be left here? Dad, did you know?",'返回冰原','Back to the ice'))
at(9,'mann')
add('mann','他很久以前就解过一次方程。奇点藏在视界里面，谁能进去，再活着把答案带出来？','He solved it once, long ago. The singularity is hidden inside the horizon. Who could go in there and come out alive with the answer?')
add('romilly','也许不需要人出来。TARS，如果你能在最后一秒把数据发给我……','Maybe nobody has to come out. TARS, if you could send me the readings in that last second…')
add('TARS','先让我把曼恩的机器人拆开。基普最后一次保存的地表读数，和他们给我们的对不上。','Let me get inside Mann’s robot first. KIPP’s last surface readings don’t match what they sent us.')
order('ridge','曼恩要带你去看冰层下的地面。我留在营地。出发前，我还能替你改一件装备。最怕什么？','Mann wants to show you the ground below the ice. I’m staying here. I can make one change to your suit. What worries you most?')
add('mann','临走那天，我真的以为自己准备好去死了。我唯独没想过，第一个发现自己选错星球的人会是我。','When I left Earth I really thought I was ready to die. I never thought I’d be the first to find I’d picked the wrong planet.')
add('log','他伸手扯下我的通讯器。它滑过冰面，停在蓝色的裂缝旁。曼恩突然朝我扑了过来。','He ripped my transmitter free. It skated across the ice and stopped by a blue fissure. Mann lunged.','稳住脚步','Stand your ground')
scenes.push(play(9,'mann','ice'))
add('dad','布兰德……能听见吗？我的面罩……','Brand… do you read? My visor…')
add('CASE','信号锁定。发动机已启动。看着天上，库珀。你会先看到我们的灯。','Got a fix. Engines are running. Look up, Cooper. You’ll see our lights first.')
scenes.push(say(9,'mann','CASE','面罩压力正在恢复。库珀，可以松开通讯器了。我们接住你了。','Suit pressure recovering. You can let go of the radio, Cooper. We’ve got you.','继续','Continue',{report:'ice',answer:'report-ice'}))

at(10,'farm')
add('boy','外公、妈妈、杰西都在这块地里。你要我连他们也一起丢下？','Grandpa, Mom, Jesse. They’re all in this ground. You want me to leave them too?')
add('adult','你儿子已经咳得睡不着了，汤姆。带他们走吧。趁我们还能走。','Your little boy coughs all night, Tom. Take them away. While we still can.')
at(10,'mann')
add('amelia','慢慢吸气。我在这儿。曼恩呢？……罗米利，听得到吗？','Easy breaths. I’m here. Where’s Mann? … Romilly, do you copy?')
add('TARS','基普在罗米利打开档案时爆炸了。我找到他的耳机。别等我们，曼恩抢走了游骑兵号。','KIPP exploded when Romilly opened the archive. I found his headphones. Don’t wait. Mann’s taken the Ranger.')
at(10,'bridge')
add('mann','库珀，要是我按下呼叫键，就会有人来接我。我盯着那个按钮看了好多年。你一个人在这里，也会明白的。','One press of that button and somebody would come. I stared at it for years, Cooper. A few years here alone and you’d understand.')
add('CASE','我关掉了他的自动对接。他正在手动接合。还有一处没有密封。','I disabled his automatic docking. He’s doing it manually. One seal is still open.')
add('dad','曼恩，别开舱门！听我说，先看一下压力表！','Mann, keep that hatch shut! Listen to me. Look at the pressure gauge!')
scenes.push(say(10,'orbit','CASE','曼恩在对接未密封时打开了舱门。永恒号爆炸失压，他死了。飞船正在坠落，转速每分钟六十七……六十八转。库珀，你要做什么？',
    "Mann opened the hatch without a seal. The airlock blew. He's gone. The Endurance is falling, spinning at sixty-seven… sixty-eight RPM. Cooper, what are you doing?",'对接','Dock'))
order('spin','我们只剩三组卡爪。要我抵消每次转速偏差，还是接管最后一轮？','Three clamps left. Should I compensate for drift on each pass or take over the final lock?')
scenes.push(play(10,'mann','dock','CASE'))
scenes.push(say(10,'orbit','CASE','三个卡爪闭合。等机身停稳了再松手。我也得缓一缓。','All three clamps are secure. Keep your hands there until the shaking stops. I need a moment too.','继续','Continue',{report:'dock',answer:'report-dock'}))

at(11,'vista')
scenes.push(say(11,'vista','CASE','锁定成功！永恒号已经稳定。燃料不够回地球了。借卡冈图雅的引力弹弓，我们还能把布兰德送去埃德蒙斯星。代价是五十一年。',
    "Locked! The Endurance is stable. We can't get back to Earth. A slingshot around Gargantua could get Brand to Edmunds. It'll cost us fifty-one years.",'进入黑洞近轨','Begin the slingshot'))
add('amelia','五十一年。我们刚才说出这个数字的时候，你有没有在心里算她几岁了？','Fifty-one years. When we said that number, did you work out how old she would be?')
add('dad','每次都算。','Every time.')
order('sling','两次变轨。航线要借用黑洞的引力，又不能擦进内圈。需要我替你多算几步，还是多留点燃料？','Two burns. We need its pull without crossing the inner ring. Do you want a longer projection or a fuel reserve?')
scenes.push(play(11,'vista','gravity'))
scenes.push(say(11,'vista','TARS','第二次变轨完成。布兰德现在能飞到埃德蒙斯星了。差一点，我们就错过那个窗口。','Second burn complete. Brand can reach Edmunds now. That window was narrow.','继续','Continue',{report:'gravity',answer:'report-gravity'}))
scenes.push(say(11,'vista','TARS','我的登陆艇燃料耗尽，准备分离。如果我能拿到奇点的量子数据，就得想办法把它送出去。库珀，咱们另一边见。',
    "My Lander is spent. Ready to detach. If I get the quantum data from the singularity, we'll have to find a way to send it out. See you on the other side, Cooper.",'分离 TARS 的登陆艇','Detach the Lander'))
scenes.push(say(11,'vista','amelia','库珀，你为什么也要分离？你说过我们还有办法一起过去的。库珀，回答我！',
    "Cooper, why is your Ranger detaching too? You told me we could both make it. Cooper, answer me!",'减轻永恒号的负荷 · 分离','Detach the Ranger'))
add('dad','要让你过去，就得把多余的重量留在这里。艾米莉亚，替我看一眼那边的太阳。','To get you there we have to leave some weight behind. Amelia, take a look at that sun for me.')
add('log','最后消失的是布兰德的声音。驾驶舱在震动，仪表一个接一个熄灭。刻度都没了，我仍然把手放在操纵杆上。','Brand’s voice went last. The cabin shook. The instruments died one by one. Long after the numbers vanished I kept my hand on the stick.','弹射','Eject')

at(12,'farm')
add('adult','我在路口把车调了头。浓烟能把汤姆从屋里引开。我只有这一次机会回自己的房间。','I turned the truck around. The smoke would draw Tom out of the house. I had one chance to get back to my room.')
at(12,'time')
scenes.push(say(12,'time','log','弹射之后，我掉进了墨菲的书架背后。每一格都是她房间里的某一刻。我拼命推落书本，敲出 STAY。可那天的我，还是走了。',
    "I ejected and fell behind Murph's bookshelf. Each opening is a different moment in her room. I knocked the books down to spell STAY. I watched myself leave anyway."))
add('murph','爸？楼下有人吗？','Dad? Is somebody downstairs?')
add('dad','抬头，墨菲。求你了。就在你左手边。','Look up, Murph. Please. Just to your left.')
scenes.push(say(12,'time','TARS','库珀，你还活着。我拿到了量子数据。这里的引力能穿过时间。你已经知道了，对吗？那个幽灵一直都是你。',
    "Cooper, you're alive. I have the quantum data. Gravity can cross time in here. You've worked it out, haven't you? You were her ghost.",'用引力写下 NASA 坐标','Write the NASA coordinates'))
add('TARS','这里的每根线都连着她房间里的一个时刻。选错了时间，信息就只是一阵噪声。','Each thread runs to a moment in her room. At the wrong time a message is only noise.')
scenes.push(play(12,'time','threads'))
scenes.push(say(12,'time','log','我让尘埃落回那些粗细不一的线上。我把自己送上了这趟旅程。现在，我得找到长大后的墨菲。她一定会回来拿那块表。',
    "I drew those lines in the dust. I sent myself here. Now I need to reach Murph as an adult. She'll come back for the watch. I know she will.",'找到秒针','Find the second hand'))

at(13,'time')
add('TARS','把数字藏进秒针里。每组有五个短点或长划，组成一个数字。她会认得这个节奏。','Put the numbers in the second hand. Each group of five dots or dashes makes one digit. She’ll know the rhythm.')
order('clock','引力会让脉冲变形。你来校验三组数字。要我发慢一点，还是每组都重复一遍？','Gravity distorts the pulses. Verify three digits for me. Slower playback, or each group twice?')
scenes.push(play(13,'time','watch'))
scenes.push(say(13,'time','TARS','三组校验通过了。秒针在重复发报。我会一直传，直到她看见。','Three checks passed. The second hand is looping. I’ll keep sending until she sees it.','继续','Continue',{report:'watch',answer:'report-watch'}))
at(13,'room')
add('adult','这块表停了这么多年，可我一把它拿起来……秒针没有往前走。它在同一个地方来回跳。','This watch has been dead for years. But when I picked it up… the hand wasn’t moving forward. It was ticking back and forth in one place.')
scenes.push(say(13,'room','adult','秒针一直在重复同一段节奏。爸，我知道是你了。把这些数填进方程里……我解出来了！',
    "The second hand keeps repeating a pattern. Dad, I know it's you. Put those numbers into the equation and… I've got it!",'写下最后一行','Finish the equation'))
at(13,'nasa')
add('adult','我把最后一个数字写上去的时候，粉笔断了。走廊里有人在喊我的名字。爸爸，我们能把他们都带走了。','The chalk broke on the last digit. Somebody in the corridor was calling my name. Dad, we can take them all.')
scenes.push(say(13,'vista','log','是未来的人类造了这个地方。在超立方体合拢的一刻，我看到了穿过虫洞的永恒号。我伸出手，碰到了布兰德的手。',
    "People built this place. Our descendants. As the tesseract closed, I saw the Endurance entering the wormhole. I reached through and touched Brand's hand.",'睁开眼睛','Open your eyes'))

at(14,'station')
scenes.push(say(14,'station','doctor','库珀先生，你已经 124 岁了。巡逻艇在土星附近发现了你。欢迎来到库珀空间站。别误会，这里是以你女儿的名字命名的。',
    "Mr. Cooper, you're 124 years old. A patrol found you near Saturn. Welcome to Cooper Station. Just to be clear, it's named after your daughter.",'去见墨菲','Visit Murph'))
add('log','我站在一片球场边。一个孩子把球打得很高，打碎了头顶另一户人家的玻璃。隔着整个天空，我听见有人在骂他。','A kid hit a ball so high it broke a window in the neighborhood overhead. Across the whole sky I heard somebody yell at him.')
add('TARS','他们把农场原样搬了过来，连灰尘都是道具。我的系统快修好了。你没有忘记什么设置吧？','They rebuilt the farm. Even the dust is a prop. My systems are almost back. You haven’t forgotten my settings, have you?',undefined,undefined,{memory:'orders'})
add('doctor','她从另一座空间站赶过来，飞了两周。家属已经到了。我带你进去。','She came from another station. Two weeks in transit. Her family’s here. I’ll take you in.')
add('log','屋里挤满了我不认识的孩子。他们一个一个让开，直到我能看见床头那块旧表。','The room was full of children I didn’t know. One by one they stepped aside until I could see the old watch by her pillow.')
scenes.push(say(14,'station','old','爸，他们都以为是我一个人解开了方程。可我一直戴着这块表。我知道你会回来，因为我认识你的笔迹。',
    "Dad, they thought I solved it all by myself. I've been wearing this watch the whole time. I knew you'd come back. I knew your handwriting."))
add('dad','那天的录像我都看完了。我没能把回答送出去。现在，你想听吗？','I watched every recording. I couldn’t send my answer back. Would you like to hear it now?',undefined,undefined,{memory:'letter'})
scenes.push(say(14,'station','old','我的孩子们都在这儿。你去找布兰德吧。她一个人在那么远的地方，也许已经在新的太阳底下安顿好了。',
    "My children are here with me. Go find Brand. She's out there in another galaxy, maybe settling in under the light of a new sun.",'和 TARS 走进机库','Enter the hangar with TARS'))
at(14,'edmunds')
scenes.push(say(14,'edmunds','log','埃德蒙斯没能等到她。布兰德和 CASE 在山脚搭起了营地。夕阳下，她摘掉头盔，吸了一口气。土星轨道上，机库里少了一架游骑兵号。',
    "Edmunds didn't live to see her arrive. Brand and CASE set up camp. In the last light she takes off her helmet and breathes. Back at Saturn, a Ranger is missing from the hangar.",'飞向新的家园','Set a course for home'))
scenes.push(play(14,'edmunds','ending'))
export const lastStep = scenes.length-1
export function chapter(step,t) {
  const {part,sky} = scenes[step]
  const location = {
    farm:['农场','Farm'], saturn:['土星环','Saturn'], sleep:['休眠舱','Cryosleep'], messages:['通讯舱','Radio booth'], room:['地球','Earth'], nasa:['NASA','NASA'],orbit:['永恒号','Endurance'],bridge:['永恒号','Endurance'],
    miller:['米勒星',"Miller's planet"], mann:['曼恩星',"Mann's planet"], vista:['卡冈图雅','Gargantua'],
    time:['超立方体','Tesseract'],station:['库珀空间站','Cooper Station'], edmunds:['埃德蒙斯星',"Edmunds' planet"]
  }
  return [String(part).padStart(2,'0'),t(...chapters[part-1]),t(...location[sky])]
}

export const starts = chapters.map((_,i)=>scenes.findIndex(s=>s.part===i+1))
export const indexOf = kind => scenes.findIndex(s=>s.input===kind || s.kind===kind)
export function script(g,t) {
  const s=scenes[g.step]
  const result=g.answers[s.answer]
  let line = s.words?t(...s.words):''
  if (s.branch && g.decisions[s.branch]) line=t(...s.other)
  if (s.answer && operations[s.answer]) line=planLine(g,s.answer,t)
  if (result?.live && result.lang===t('zh','en')) line=result.text
  if (s.memory==='sound') line+=g.decisions.sound?
    t('你那片玉米地，我听了四千多遍。','I heard your cornfield over four thousand times.'):
    t('那滴雨落下之前，我现在都能数准拍子。','I can count the beats before that drop hits the leaf now.')
  if (s.memory==='orders') line+=g.plans.orders==='quiet'?t('明白。继续保持简短。','Right. Keep it brief.'):t('幽默值还在 75%。','Humor’s still at 75%.')
  if (s.memory==='letter' && g.messages.letter) line+='\n“'+g.messages.letter+'”'
  return {...s,who:t(...cast[s.actor]),line,button:s.action?t(...s.action):'',kind:s.choice?'choice':s.input || s.kind || 'story'}
}

export function tips(g,t) {
  const s=script(g,t)
  if(s.kind==='dust') return dustHint(g.dust,t)
  if(operations[s.kind]) return operations[s.kind].slice(1).map(a=>t(a[3],a[4])).join(' / ')
  const hints={
    flight:['用方向键或拖动飞船穿过三枚青色航标。错过的航标会再次出现。','Use arrows or drag to hit three cyan markers. Missed markers return.'],
    signal:['先数波峰调频率，再比高度调振幅，最后用相位对齐第一个峰。','Count peaks for frequency, compare heights for amplitude, then align the first crest using phase.'],
    rescue:['向右跳过残骸，靠近布兰德后按住 K 或救援。抱起她后向左返回，跳过浪头。','Jump right over wreckage. Hold K or Rescue by Brand. Carry her left and jump over the surf.'],
    ice:['曼恩扑过来时按 K 格挡，看到破绽后松开再按 K 推开他。三次后向右跳过裂缝找通讯器。','Press K to guard a lunge. Release and press K again during the opening. After three counters jump right across the cracks to the radio.'],
    letter:['说说你看完生日录像后的感受。CASE 会把这句话留在船上。','Tell CASE how you felt watching the birthday message. It stays in the ship log.'],
    dock:['每次按住空格键或画面，在绿色区间松手。锁住卡爪后，再从零开始加速。','Hold Space or the screen, release in the green zone. Start each new clamp from zero.'],
    gravity:['改变喷射角控制弯曲方向。加快速度能减小引力造成的偏转。掠过内圈，穿过绿色出口。','Adjust the burn angle to steer. Faster burns bend less. Stay out of the inner ring and cross the green exit.'],
    threads:['先让书本拼出 STAY，再用尘埃留下 NASA 的坐标，最后让成年的墨菲看到秒针。','Use books for STAY, dust for the coordinates, and the watch for adult Murph.'],
    watch:['观察秒针的长短摆幅，记下五个符号。先短后长就数短点，先长后短就数长划再加五。全长是 0。','Read five pulses. If dots come first, count them. If dashes come first, add five to their count. Five dashes means zero.'],
    ending:['墨菲让你去找布兰德。你和 TARS 已经出发了。','Murph asked you to find Brand. You and TARS are on your way.']
  }
  return hints[s.kind]?t(...hints[s.kind]):s.line
}
export function context(g,t,mode,telemetry) {
  const s=script(g,t)
  const mission=mode==='letter'?'Cooper has just dictated a private message to Murph after her birthday recording. As CASE, acknowledge one detail with care. It cannot be transmitted back to Earth. Do not answer as Murph.':
    mode==='orders'?'Cooper is in Earth orbit before cryosleep. Discuss humor settings.':
    'Talk to Cooper. Use the live scene and previous decisions. Never introduce later events.'
  const memories=Object.entries(g.decisions).map(([key,value])=>{
    const prompt=scenes.find(item=>item.choice===key)
    return [key,prompt.options[value][1]]
  })
  return JSON.stringify({scene:chapter(g.step,t).slice(1).join(' / '),mission,latestScene:s.line.slice(0,450),objective:s.button,
    guidance:mode==='chat'?tips(g,t).slice(0,450):'',memories,plans:g.plans,telemetry,flight:g.flight,rescue:g.rescue,ice:g.ice,docking:g.dock,
    tuning:s.kind==='signal'?[g.tune,g.target]:undefined,watch:s.kind==='watch'?g.watch:undefined,
    dust:s.kind==='dust'?g.dust:undefined,orbit:s.kind==='gravity'?g.orbit:undefined})
}
export function localAnswer(g,robot,msg,t) {
  const tars=robot==='TARS'
  if (/你是谁|介绍|who are you|your name/i.test(msg)) return tars?
    t('我是 TARS。诚实度 90%。你大概想问剩下那 10% 在哪儿。',"I'm TARS. Honesty at 90 percent. You're wondering about the other ten.") :
    t('我是 CASE。飞行、对接和搜救都可以交给我。',"CASE here. Flight, docking and rescue are my department.")
  if (/你好|在吗|嗨|hello|^hi\b|^hey\b/i.test(msg)) return tars ?
    t('信号清晰，库珀。想聊任务还是我的幽默值？','Loud and clear, Cooper. The mission or my humor setting?') :
    t('听得见，库珀。需要帮你核对下一步吗？','I hear you, Cooper. Should we check the next step?')
  if (tars && /幽默|humou?r/i.test(msg) && g.plans.orders) return g.plans.orders==='quiet'?t('简短汇报模式。','Brief mode.'):t('幽默值为 75%。','Humor set to 75 percent.')
  if (/幽默|humou?r/i.test(msg)) return tars?t('我可以把幽默值降到 75%。其实你笑了。','I can take it down to 75 percent. You did smile.') : t('这部分我交给 TARS。','I leave that to TARS.')
  if (/墨菲|murph|女儿|想家|miss home/i.test(msg)) return t('她一直在等你回家。','She’s waiting for you to come home.')
  if (/黑洞|black hole|时间膨胀|time dilation/i.test(msg)) return t('越靠近卡冈图雅，我们的时钟相对地球就走得越慢。','Near Gargantua, our clocks run more slowly relative to Earth.')
  return tips(g,t)
}

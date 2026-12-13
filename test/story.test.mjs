import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { freshGame, script, lastStep, localAnswer, context, signals, chapter } from '../public/story.js'

for (const lang of ['zh','en']) {
  const t = (zh,en) => lang==='zh'?zh:en
  test(lang+' screenplay, interactive scenes and radio context cover all seven chapters', () => {
    const g = freshGame()
    const chapters = new Set(), interactions = []
    for (let step=0; step<=lastStep; step++) {
      g.step=step
      const [number,title,place] = chapter(step,t)
      const s=script(g,t)
      chapters.add(number)
      assert.equal(+number,s.part)
      for (const word of [number,title,place,s.who,s.kind]) assert.ok(word?.trim())
      assert.ok(existsSync(new URL('../public/art/'+s.sky+'.png', import.meta.url)))
      if (s.kind==='story') assert.ok(s.button)
      else interactions.push(s.kind)
      if (s.words) {
        assert.ok(s.line.length>0)
        assert.equal(s.line,s.words[lang==='zh'?0:1])
        assert.doesNotMatch(s.line,/undefined|null/)
      }
      const radio=context(g,t,'chat')
      assert.ok(radio.length<4000)
      assert.equal(JSON.parse(radio).scene,title+' / '+place)
      if (step===17) assert.match(s.line,/二十三年、四个月、八天|twenty-three years, four months and eight days/)
    }
    assert.deepEqual([...chapters],['01','02','03','04','05','06','07'])
    assert.deepEqual(interactions,['dust','orders','flight','signal','letter','dock','watch','ending'])
  })
  test(lang+' both crew members can help with manual tasks without a model', () => {
    const g=freshGame()
    for (const [step,solution] of [[2,new RegExp(signals.dust)], [14,/7.*3/], [27,/68/], [35,/两短三长.*四短一长|Two short, three long, then four short and one long/]]) {
      g.step=step
      for(const name of Object.keys(g.log)) {
        assert.match(localAnswer(g,name,t('提示','Hint'),t),solution)
        assert.match(localAnswer(g,name,t('你是谁','Who are you?'),t),new RegExp(name))
      }
    }
    assert.equal(signals.watch,'..---....-')
  })
}

test('Cooper speaks to TARS before sleep and records a message with CASE after Miller', () => {
  const g=freshGame(), en=(_,text)=>text
  assert.deepEqual(Object.keys(g.log),['TARS','CASE'])
  assert.notEqual(g.log.TARS,g.log.CASE)
  assert.notEqual(g.log.TARS,freshGame().log.TARS)
  for (const [step,robot,mode,detail] of [[8,'TARS','orders',/cryosleep/],[20,'CASE','letter',/cannot be transmitted back to Earth/]]) {
    g.step=step
    assert.equal(script(g,en).input,mode)
    assert.equal(script(g,en).who,robot)
    assert.match(JSON.parse(context(g,en,mode)).mission,detail)
    g.answers[mode]={lang:'en',live:true,text:'Message from '+robot}
    g.step++
    assert.equal(script(g,en).who,robot)
    assert.equal(script(g,en).line,g.answers[mode].text)
    assert.match(script(g,zh=>zh).line,/[\u4e00-\u9fff]/)
    g.answers[mode].live=false
    assert.notEqual(script(g,en).line,g.answers[mode].text)
  }
})

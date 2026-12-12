import test from 'node:test'
import assert from 'node:assert/strict'
import { freshGame, script, localAnswer, context, escorting, chapter } from '../public/story.js'

for (const lang of ['zh','en']) {
  const t = (zh,en) => lang==='zh'?zh:en
  test(lang+' story, hints and radio context across all four chapters', () => {
    const g = freshGame()
    const chapters = new Set()
    g.callsign = 'Aster'
    for (let step=0; step<=14; step++) {
      g.step=step
      chapters.add(chapter(step,t)[0])
      const s=script(g,t)
      assert.ok(s.kind || s.line)
      assert.doesNotMatch(s.line,/undefined|null/)
      assert.ok(context(g,t,'chat').length < 4000)
      if(step===3) assert.ok(s.line.includes(g.callsign))
      if(step===6) {
        for(const name of ['TASK','CASE']) assert.match(localAnswer(g,name,t('提示','Hint'),t),/7.*3/)
      }
      if(step===11) assert.equal(s.kind,'choice')
    }
    assert.deepEqual([...chapters],['01','02','03','04'])
  })
}

test('only the escort ending launches the second flight, then each route has its own reply', () => {
  const g={...freshGame(),step:12,route:'crew'}
  const t=(_,en)=>en
  assert.ok(escorting(g))
  assert.equal(script(g,t).kind,'flight')
  g.escort={seconds:18,hits:0}
  assert.equal(escorting(g),false)
  assert.equal(script(g,t).who,'TASK')
  g.route='beacon'
  g.escort=null
  assert.equal(escorting(g),false)
  assert.equal(script(g,t).who,'CASE')
})

test('Gemini answer is used in its own language and separate from the translated fallback',()=>{
  const g={...freshGame(),step:9,answers:{CASE:{lang:'en',live:true,text:'I got your letter.'}}}
  assert.equal(script(g,(_,en)=>en).line,'I got your letter.')
  assert.match(script(g,zh=>zh).line,/信/)
  assert.notEqual(g.log.CASE,g.log.TASK)
})

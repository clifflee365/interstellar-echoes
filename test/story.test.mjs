import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { freshGame, script, lastStep, indexOf, starts, chapter, context, tips } from '../public/story.js'
import { operations, localPlan } from '../public/crew.js'
import { sheet, runs, transpose, morse, watchDigit } from '../public/puzzles.js'
import { predict } from '../public/gravity.js'

for(const lang of ['zh','en']){
  const t=(zh,en)=>lang==='zh'?zh:en
  test(lang+' all 14 chapters, interactive scenes and crew reports',()=>{
    const g=freshGame()
    const parts=new Set(), reports=[], orders=[], games=[]
    let choices=0
    for(;g.step<=lastStep;g.step++){
      const s=script(g,t)
      const [num,title,place]=chapter(g.step,t)
      assert.equal(+num,s.part)
      assert.ok(title && place && s.who && s.kind)
      if(!parts.has(num))assert.equal(g.step,starts[+num-1])
      parts.add(num)
      assert.ok(existsSync(new URL('../public/art/'+s.sky+'.png',import.meta.url)))
      assert.ok(tips(g,t).trim())
      assert.ok(context(g,t,'chat').length<4000)
      assert.doesNotMatch(s.line,/undefined|null/)
      if(s.words)assert.ok(s.line.trim())
      if(s.kind==='story')assert.ok(s.button)
      if(s.report)reports.push(s.report)
      if(s.choice){
        g.decisions[s.choice]=1
        assert.equal(script({...g,step:g.step+1},t).line,t(...s.options[1].slice(2)))
        choices++
      }
      if(s.input){
        orders.push(s.input)
        g.messages[s.input]='Test'
        assert.equal(s.actor,operations[s.input]?.[0]||'CASE')
        if(operations[s.input]){
          for (const [id,zh,en] of operations[s.input].slice(1)) {
            assert.equal(localPlan(s.input,t(zh,en)),id)
            g.plans[s.input]=id
            assert.ok(script({...g,step:g.step+1},t).line)
          }
        }
        g.answers[s.input]={live:true,text:'model',lang}
        assert.equal(script({...g,step:g.step+1},t).line,'model')
        assert.notEqual(script({...g,step:g.step+1},(a,b)=>lang==='zh'?b:a).line,'model')
      }
      if(!s.words)games.push(s.kind)
    }
    assert.equal(parts.size,14)
    assert.equal(choices,5)
    assert.deepEqual(orders,['orders','approach','ocean','letter','ridge','spin','sling','clock'])
    assert.deepEqual(reports,['flight','signal','rescue','ice','dock','gravity','watch'])
    assert.deepEqual(games,['dust','flight','signal','rescue','ice','dock','gravity','threads','watch','ending'])
  })
}
test('every orientation of each dust puzzle has exactly one solution',()=>{
  for(const board of [0,1])for(let rotation=0;rotation<4;rotation++){
    const grid=sheet({board,rotation}),n=grid.length
    const candidates=Array.from({length:2**n},(_,i)=>[...i.toString(2).padStart(n,'0')].map(Number))
    let choices=[[]]
    for(const row of grid){
      const valid=candidates.filter(c=>runs(c)===runs(row))
      choices=choices.flatMap(prefix=>valid.map(v=>[...prefix,v]))
    }
    const columns=transpose(grid).map(runs).join('|')
    const matches=choices.filter(option=>transpose(option).map(runs).join('|')===columns)
    assert.deepEqual(matches,[grid])
  }
})
test('the watch sends three distinct valid digits, both orbit exits are reachable',()=>{
  assert.equal(morse(0),'-----')
  assert.equal(morse(6),'-....')
  assert.equal(morse(3),'...--')
  for(let seed=0;seed<10;seed++)assert.equal(new Set([0,1,2].map(round=>watchDigit({round,seed}))).size,3)
  for(const [step,angle] of [[0,22],[1,31]]){
    assert.ok(Math.abs(predict(angle,6,step).error)<=10)
    assert.equal(predict(15,5,step).miss,'capture')
  }
})
test('radio context includes relevant results but not the personal message as mission data',()=>{
  const g=freshGame()
  g.step=indexOf('ridge')
  g.messages.letter='private log'
  g.plans.orders='quiet'
  g.rescue={margin:7}
  const radio=JSON.parse(context(g,z=>z,'chat',{hits:2}))
  assert.equal(radio.telemetry.hits,2)
  assert.equal(radio.plans.orders,'quiet')
  assert.equal(radio.rescue.margin,7)
  assert.ok(!JSON.stringify(radio).includes(g.messages.letter))
})

const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const html = readFileSync(new URL('index.html', `file://${__dirname}/`),'utf8');
// Evaluate only the actual planner, separate from browser-only rendering.
const planner = html.split('<script>')[1].split('// The page has one save slot')[0];
const {makeTasks,reflow,studied} = runInNewContext(planner+'\n({makeTasks,reflow,studied})');
const kinds = ['review','practice','recall'];

for (let minutes=5; minutes<=180; minutes++) {
  for (const choices of [kinds,['review','recall'],['recall']]) {
    const plan = makeTasks(minutes,choices);
    assert.equal(plan.reduce((sum,task)=>sum+task.minutes,0),minutes);
    assert(plan.every(task=>Number.isInteger(task.minutes) && task.minutes>=5));
    const hasBreak = plan.some(task=>task.kind==='break');
    assert.equal(hasBreak,minutes>=50 && choices.length>=2);
  }
}
const day = makeTasks(75,kinds);
day[0].done = true;
const short = reflow(day,12);
assert.equal(short[0],day[0]);
assert.equal(short[1].kind,'practice');
assert.equal(short[1].minutes,12);
assert.equal(studied(short),day[0].minutes);
const breakTask=day.find(task=>task.kind==='break');
breakTask.done=true;
const remaining=reflow(day,60);
assert.equal(remaining.filter(task=>task.kind==='break').length,1);
assert.equal(studied(remaining),day[0].minutes);
console.log('Pass: 528 minute-budget cases plus completed-task and break handling');

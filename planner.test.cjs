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

const {makeRoute} = runInNewContext(planner+'\n({makeRoute})');
const sums = route => Array.from(route.sessions,day => day.reduce((sum,task)=>sum+task.minutes,0));
assert.deepEqual(sums(makeRoute('new',3,90)),[55,35,25]);
assert.deepEqual(sums(makeRoute('some',3,90)),[40,25,15]);
assert.deepEqual(sums(makeRoute('review',3,90)),[25,15,10]);
assert.deepEqual(sums(makeRoute('new',3,12)),[12,12,12]);
assert.equal(makeRoute('new',3,12).sessions[1][0].kind,'recall');
assert.equal(makeRoute('new',3,12).expected,115);
for (const level of ['new','some','review']) for (const count of [1,3]) {
  for (let limit=5; limit<=180; limit++) {
    const route = makeRoute(level,count,limit);
    assert.equal(route.sessions.length,count);
    assert(sums(route).every(minutes=>minutes>=5 && minutes<=limit));
  }
}
console.log('Pass: 1,056 multi-day and single-day workload caps across all three familiarity levels');

const {focusTasks} = runInNewContext(planner+'\n({focusTasks})');
for (let limit=5; limit<=180; limit++) {
  const route = makeRoute('new',3,limit);
  for (const original of route.sessions) for (const focus of ['recall','practice']) {
    const before = JSON.stringify(original);
    const tuned = focusTasks(original,focus);
    assert.equal(tuned.reduce((sum,task)=>sum+task.minutes,0),original.reduce((sum,task)=>sum+task.minutes,0));
    assert(tuned.every(task=>task.minutes>=5));
    assert.equal(JSON.stringify(original),before);
  }
}
const tomorrow = makeRoute('new',3,45).sessions[1];
const focused = focusTasks(tomorrow,'recall');
assert.equal(focused[0].minutes,tomorrow[0].minutes+5);
assert.equal(focused[1].minutes,tomorrow[1].minutes-5);
tomorrow[1].done = true;
const flagged = focusTasks(tomorrow,'recall');
assert.equal(JSON.stringify(flagged[1]),JSON.stringify(tomorrow[1]));
console.log('Pass: 1,056 feedback cases preserve minutes, minimum duration and input');

const {revisePlan} = runInNewContext(planner+'\n({revisePlan})');
const original = makeTasks(45,kinds);
original[0].done = true;
const shortened = revisePlan(original,[],12);
assert.deepEqual(Array.from(shortened.deferred),['recall']);
assert.equal(shortened.tasks[0],original[0]);
assert.equal(shortened.tasks[1].minutes,12);
shortened.tasks[1].done = true;
const recovered = revisePlan(shortened.tasks,shortened.deferred,15);
assert.equal(recovered.deferred.length,0);
assert.equal(recovered.tasks[0],original[0]);
assert.equal(recovered.tasks[1],shortened.tasks[1]);
assert.equal(recovered.tasks[2].kind,'recall');
assert.equal(recovered.tasks[2].minutes,15);
assert.equal(recovered.tasks[2].done,false);
assert.equal(studied(recovered.tasks),studied(shortened.tasks));
console.log('Pass: short plans defer instead of discarding, and recovery never invents credit');

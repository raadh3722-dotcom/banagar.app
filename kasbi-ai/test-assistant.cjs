const assert=require('node:assert/strict'),fs=require('node:fs'),A=require('./assistant'),O=require('./operations'),E=require('./engine'),C=require('./command');
const today={now:'2026-12-30',tomorrow:'2026-12-31'},p=q=>A.parse(q,O.modules,today);
assert.deepEqual(p('پروژه‌ها را باز کن'),{type:'open',kind:'module',id:'projects'});
assert.deepEqual(p('برو به كي پي آي'),{type:'open',kind:'page',id:'goals15'});
assert.equal(p('گزارش امروز').scope,'today');assert.equal(p('گزارش مالی بده').scope,'finance');
assert.equal(p('جست‌وجو مشتری').query,'مشتری');assert.equal(p('حذف تمام پروژه‌ها').type,'unknown');
assert.deepEqual(p('ثبت اقدام تماس با مشتری فردا'),{type:'draft',id:'tasks',title:'تماس با مشتری',date:today.tomorrow});
assert.equal(p('ثبت پروژه آزمون').id,'projects');assert.equal(p('ثبت اقدام').title,'');
assert.equal(p('ارسال ایمیل به مشتری').type,'unknown');
const s=O.ensure(E.initial()),d=s.ops.records,m={id:'a',title:'تماس با مشتری',owner:'',date:today.now,time:'',status:'باز',amount:0,source:'',link:'',notes:''};
d.tasks=[m,{...m,id:'b',date:'2026-12-29'}];d.finance=[{...m,status:'دریافت',amount:5000},{...m,id:'c',status:'پرداخت',amount:1000}];
const before=JSON.stringify(s);assert.equal(A.search(s,O,'مشتری').length,4);assert.equal(A.report(s,O,E,C,'today',today.now).items.length,3);assert.equal(A.report(s,O,E,C,'late',today.now).items.length,1);assert.match(A.report(s,O,E,C,'finance',today.now).message,/۴٬۰۰۰/);assert.equal(JSON.stringify(s),before);
s.ops.disabled.push('tasks');assert.equal(A.search(s,O,'مشتری').length,2);assert.match(A.report(s,O,E,C,'tasks',today.now).message,/خاموش/);
const ui=fs.readFileSync('assistant-ui.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),html=fs.readFileSync('index.html','utf8');
for(const f of ['assistant.js','assistant-ui.js','assistant.css'])assert(sw.includes("'./"+f+"'")&&html.includes('./'+f));
assert(ui.includes("r.lang='fa-IR'")&&ui.includes('r.processLocally=true')&&ui.includes('v.localService===true'));assert(!/fetch\(|XMLHttpRequest|new WebSocket/.test(ui));
console.log('Kasbi Persian assistant: commands, reports, draft-only mutation, disabled module isolation, local TTS and explicit browser microphone path PASS')

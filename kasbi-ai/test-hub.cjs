const assert=require('node:assert/strict'),fs=require('fs'),O=require('./operations'),P=require('./performance'),R=require('./ref15'),E=require('./engine')
const s=O.ensure(E.initial()),d=s.ops.records
const base={id:'a',title:'نمونه',owner:'',date:'2026-12-30',time:'',status:'باز',amount:0,source:'',link:'',notes:''}
for(const m of O.modules)assert(O.validRecord({...base,status:m.statuses[0]},m))
assert.equal(new Set(O.modules.map(m=>m.id)).size,37)
assert.equal(R.TYPES12.length,9);assert.equal(Object.keys(R.TYPES).length,7)
assert.equal(R.CHAPTERS.length,6)
for(const o of R.TYPES12){assert(o.st.length===9);for(const k of o.mp)assert(O.byId[k]);assert(o.org.every(([,roles])=>Array.isArray(roles)))}
d.tasks=[{...base,status:'انجام شد',extra:{projectId:'p'}},{...base,id:'b'}]
d.finance=[{...base,status:'دریافت',amount:6000},{...base,id:'b',status:'پرداخت',amount:4000}]
d.projects=[{...base,id:'p',status:'اجرا',amount:20000,extra:{planned:'50',physical:'25',spent:'6250'}}]
const metric=(measure,extra={},date='')=>P.metric(s,{date,extra:{measure,base:'0',target:'100',...extra}})
assert.equal(metric('done').value,50)
assert.equal(metric('done',{projectId:'p'}).progress,100)
assert.equal(metric('done',{},'2026-12-01').value,null)
assert.equal(metric('manual',{base:'۱۰۰',actual:'۹۰',target:'۸۰'}).progress,50)
assert.equal(metric('income').value,6000);assert.equal(metric('cost').value,4000)
assert.equal(metric('physical').value,25);assert.equal(metric('win').value,null)
assert.deepEqual(P.project(d.projects[0]),{spi:.5,cpi:.8})
s.ops.disabled=['tasks'];assert.equal(metric('done').value,null);s.ops.disabled=[]
assert(O.validOps(s.ops));assert(O.validOps(JSON.parse(JSON.stringify(s.ops))))
assert(!O.validRecord({...base,extra:{title:{v:1}}},O.byId.tasks))
const preview=O.importPreview({app:'banagar',v:2,full:1,data:{t:[{id:'xx',p:'P1',t:'تست'}],p:[{id:'P1',n:'پروژه'}],c:[],l:[],f:[],sop:[{no:'A',t:'فروش',steps:['اول','دوم']}],k10:{proc:[{n:'خرید',own:'مدیر',inp:'مواد'}],lab:{kpi:[{n:'تحویل',tg:'۹۰',ac:'۷۲',o:'مدیر'}],bmc:{seg:'تولید'},raci:[{t:'بستن',r:{'مدیر':'A'}}]}},k12:{cm:{mods:[{id:'cm_req_1',stages:[{n:'ثبت'}]}],recs:{cm_req_1:[{id:'A',v:{f0:'مشتری',f3:'2026-12-30'},q:3,st:0}]}}},password:'not-imported'}})
assert.equal(preview.records.tasks[0].extra.projectId,preview.records.projects[0].id)
assert.equal(preview.records.process[1].extra.a,'مدیر');assert.equal(preview.records.process[0].extra.input,'مواد')
assert.equal(preview.records.req[0].amount,3)
assert.equal(preview.records.sop[0].notes,'اول\nدوم')
assert.equal(P.metric(s,preview.records.metrics[0]).progress,80)
assert(!JSON.stringify(preview).includes('not-imported'))
assert(O.applyImport(s,preview,Object.keys(preview.records))>0)
assert.equal(O.applyImport(s,preview,Object.keys(preview.records)),0);assert(O.validOps(s.ops))
assert.equal(R.proposal.assess({fields:{length:'۱۲',width:'۳',quantity:'۲',rate:'۱۰۰',other:'۴۰'}}).total,7240)
assert.equal(R.knowledge.search('مشتری',[{title:'مشتری',text:'فروش'}]).length,1)
assert.ok(R.knowledge.routeFor('پشتیبان').id==='bkp')
const sw=fs.readFileSync('sw.js','utf8')
for(const f of fs.readdirSync('.').filter(f=>/^(vip-|hub|ref15|performance)/.test(f)))assert(sw.includes("'./"+f+"'"))
console.log('Kasbi 1.5 references, KPI, project controls, filters, proposal, knowledge, import, isolation and PWA assets PASS')

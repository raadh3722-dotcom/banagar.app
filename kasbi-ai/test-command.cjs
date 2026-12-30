const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'dist','command.js'))?path.join(__dirname,'dist'):__dirname;
const E=require(path.join(root,'engine.js')),O=require(path.join(root,'operations.js')),C=require(path.join(root,'command.js'));
const empty=O.ensure(E.initial()),d=O.today(),p=C.derive(empty,O,E,d);
assert.equal(p.net,0);assert.equal(p.projectCount,0);assert.equal(p.projectOpen,0);assert.equal(p.taskOpen,0);assert.equal(p.trend.length,7);assert.equal(p.activePlugins,37);
assert.equal(C.tiles.length,26);assert.equal(new Set(C.tiles.map(t=>t.id)).size,26);
for(const t of C.tiles)if(t.kind==='module')assert(O.byId[t.target],t.target);
const row=(id,status,amount=0,date=d)=>({id,title:'نمونه '+id,owner:'',notes:'',date,time:'',status,amount,link:'',source:''});
empty.ops.records={projects:[row('p1','اجرا'),row('p2','تحویل'),row('p3','لغو شد'),row('p4','نیازسنجی')],tasks:[row('t1','باز',0,O.addDays(d,-1)),row('t2','انجام شد')],quotes:[row('q1','ارسال شده',500)],finance:[row('f1','دریافت',300),row('f2','پرداخت',100),row('f3','مطالبات',5000),row('f4','دریافت',200,O.addDays(d,-1))]};
assert(O.validOps(empty.ops));const a=C.derive(empty,O,E,d);assert.equal(a.projectOpen,2);assert.equal(a.projectCount,4);assert.deepEqual(a.bands.map(b=>b.n),[1,1,1,1]);assert.equal(a.taskOpen,1);assert.equal(a.quoteCount,1);assert.equal(a.net,400);assert.equal(a.trend.at(-1).income,300);assert.equal(a.trend.at(-1).expense,100);assert.equal(a.trend.at(-2).income,200);assert(a.due.some(r=>r.id==='t1'));assert(!a.due.some(r=>r.id==='t2'));
empty.ops.disabled=['projects','finance'];const b=C.derive(empty,O,E,d);assert.equal(b.net,0);assert.equal(b.projectCount,0);assert.equal(O.rows(empty,'projects').length,4);
const app=fs.readFileSync(path.join(root,'app.js'),'utf8'),ui=fs.readFileSync(path.join(root,'command-ui.js'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
assert(app.includes("page='home',setup="));assert(app.includes('home:commandHome'));assert(app.includes('commandBackButton()'));assert(app.includes('commandDialog()'));assert(ui.includes('C.derive(state,O,E'));assert(ui.includes('data-command-back'));assert(ui.includes('data-command-add'));assert(ui.includes('data-module'));
for(const f of ['command.js','command-ui.js','command.css']){assert(html.includes('./'+f));assert(sw.includes("'./"+f+"'"))}
for(const f of ['app.js','ops-ui.js','command.js','command-ui.js','operations.js'])assert(!/(?:بناگر|جارویس|(?<![\p{L}])هادی(?![\p{L}]))/u.test(fs.readFileSync(path.join(root,f),'utf8')),f);
console.log('Kasbi Command: live empty/populated calculations, disabled-module integrity, navigation, 25 control tiles plus voice, independent naming, PWA assets: PASS');

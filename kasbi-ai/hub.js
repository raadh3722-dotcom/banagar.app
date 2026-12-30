'use strict';
window.Hub=(()=>{
const R=KRef,P=KPerf,rows=k=>O.rows(state,k),live=k=>state.ops.disabled.includes(k)?[]:rows(k),by=(k,id)=>rows(k).find(r=>r.id===id)
const btn=(a,t,c='ghost')=>`<button type="button" class="${c}" ${a}>${esc(t)}</button>`
const go=(k,t)=>btn('data-page="'+k+'"',t),mod=(k,t)=>btn('data-module="'+k+'"',t||O.byId[k].name)
const add=(k,t)=>btn('data-new15="'+k+'"',t||'ثبت '+O.byId[k].noun,'primary')
const edit=(k,r)=>btn(`data-module="${k}" data-edit-record="${r.id}"`,'ویرایش')
const frame=(name,body)=>`<section class="ops-page hub15"><header class="ops-heading"><div><p class="ops-kicker">${esc(state.business.name)}</p><h1>${name}</h1></div>${go('home','اتاق فرمان')}</header>${body}</section>`
const strip=(...buttons)=>'<div class="row h-actions">'+buttons.join('')+'</div>'
const fieldsBy={
 objectives:'period:دوره هدف|result:نتیجه مورد انتظار:memo',
 metrics:'objective:هدف مرتبط:objectives|measure:روش سنجش:source|base:مقدار آغازین:number|target:مقدار هدف:number|actual:مقدار واقعی دستی:number|unit:واحد|start:آغاز دوره:date',
 projects:'planned:پیشرفت برنامه‌ای ٪:pct|physical:پیشرفت واقعی ٪:pct|spent:هزینه واقعی (تومان):money|stage:مرحله اجرایی|barrier:مانع اصلی',
 risks:'impact:شدت (۱ تا ۵):rank|chance:احتمال (۱ تا ۵):rank|mitigate:راهکار کاهش ریسک:memo',
 process:'input:ورودی|output:خروجی|r:مجری R|a:پاسخگو A|c:مشاور C|i:مطلع I|metricId:شاخص مرتبط:metrics',
 sop:'code:شماره سند|process:فرایند مرجع:process|steps:گام‌های اجرا:memo|evidence:مدارک کنترل',
 letters:'no:شماره نامه|to:گیرنده|from:فرستنده|text:متن نامه:memo',
 circular:'to:مخاطبان|version:شماره ابلاغ|text:متن ابلاغ:memo',
 invest:'term:دوره بازگشت|return:درآمد پیش‌بینی‌شده:money|terms:شرایط و ریسک‌ها:memo',
 content:'channel:رسانه|audience:مخاطب هدف|body:متن پیشنهادی:memo',
 tasks:'priority:اولویت:متوسط،فوری،بالا،پایین|metricId:شاخص مرتبط:metrics',
 suppliers:'capacity:ظرفیت تأمین|credit:اعتبار (۱ تا ۵):rank',
 products:'spec:مشخصات فنی:memo|supplier:تأمین‌کننده:suppliers',
 contacts:'role:نوع ارتباط:مشتری،همکار،تأمین‌کننده|company:سازمان|last:آخرین ارتباط:date',
 leads:'customer:مخاطب:contacts|origin:کانال جذب',
 quotes:'customer:مخاطب:contacts|product:محصول:products|terms:شرایط تحویل و پرداخت:memo'
}
for(const k in fieldsBy)fieldsBy[k]=fieldsBy[k].split('|').map(f=>f.split(':'))
fieldsBy.canvas=[...R.BMC,...R.VPC].map(([id,t])=>[id,t,'memo'])
fieldsBy.proposals=[...Object.entries(R.proposal.fields).map(([id,t])=>[id,t,R.proposal.numeric.has(id)?'money':R.proposal.multi.has(id)?'memo':'text']),['install','نیاز به نصب','خیر،بله']]
for(const [id,p] of Object.entries(R.MP))fieldsBy[id]=p.f.map(([n,t],i)=>['item'+i,n,t.replace('select:','')])
const schema=k=>[...(fieldsBy[k]||[]),...(['metrics','tasks','finance','quotes','risks','proposals','leads','contracts','orders','quality','inventory','meetings','reviews','files','objectives',...Object.keys(R.MP)].includes(k)?[['projectId','اتصال به پروژه','projects']]:[])]
function field([id,t,type='text'],x){
 let v=x[id]??(id==='base'?'0':''),opts=type==='source'?Object.entries(P.sources):type.includes('،')?type.split('،').map(t=>[t,t]):O.byId[type]?[['','بدون اتصال'],...rows(type).map(r=>[r.id,r.title])]:null
 const a=`id="ex-${id}" name="ex-${id}"`
 if(opts&&v&&!opts.some(([k])=>k===v))opts.push([v,'مرجع قبلی در دسترس نیست'])
 let control=opts?`<select ${a}>${opts.map(([k,n])=>`<option value="${esc(k)}" ${v===k?'selected':''}>${esc(n)}</option>`).join('')}</select>`:type==='memo'?`<textarea ${a} maxlength="3000" rows="3">${esc(v)}</textarea>`:`<input ${a} maxlength="240" type="${type==='date'?'date':'text'}" ${['money','number','rank','pct'].includes(type)?'inputmode="decimal"':''} value="${esc(v)}">`
 return `<div class="field"><label for="ex-${id}">${esc(t)}</label>${control}</div>`
}
function fields(m,r){
 const a=schema(m.id);if(!a.length)return ''
 return `<section class="h-extra"><h2>${esc(m.name)}</h2>${m.id==='metrics'?'<p>تاریخ اصلی شاخص پایان دوره است. داده‌های خودکار بر اساس تاریخ و پروژه فیلتر می‌شوند. برای هدف کاهشی مقدار آغازین بالاتر بگذارید.</p>':''}<div class="h-inputs">${a.map(f=>field(f,r.extra||{})).join('')}</div>${m.id==='proposals'?'<output id="proposal-cost"></output>':''}</section>`
}
const readData=(k,fd)=>Object.fromEntries(schema(k).map(([id])=>[id,String(fd.get('ex-'+id)??'').trim()]))
function read(m,r,fd){
 if(!schema(m.id).length)return true
 const x=readData(m.id,fd)
 for(const [id,t,type] of schema(m.id))if(x[id]&&['money','number','rank','pct'].includes(type)){
  const n=P.number(x[id])
  if(n===null||Math.abs(n)>Number.MAX_SAFE_INTEGER||type!=='number'&&n<0||type==='rank'&&(!Number.isInteger(n)||n<1||n>5)||type==='pct'&&n>100){toast('ورودی نامعتبر در '+t);return false}
  x[id]=String(n)
 }
 if(m.id==='metrics'){
 if(r.date&&x.start>r.date){toast('شروع دوره بعد از پایان است.');return false}
 if(r.status==='فعال'&&(!x.target||+x.base===+x.target)){toast('هدف را متفاوت از مقدار آغازین وارد کنید.');return false}
 const last=P.metric(state,{...r,extra:x}).value
 const h=(r.extra?.history||'').split('|').filter(Boolean)
 if(last!==null&&h.at(-1)!==O.today()+'='+last)h.push(O.today()+'='+last)
 x.history=h.slice(-36).join('|')
 }
 if(x.projectId&&!r.link)r.link=by('projects',x.projectId)?.title||''
 r.extra=x;return true
}
const assess=x=>R.proposal.assess({fields:x,installation:x.install==='بله',attachments:[]})
function bind(){
 const cost=document.querySelector('#proposal-cost'),form=document.querySelector('#record-form')
 if(form&&cost){const update=()=>{const a=assess(readData('proposals',new FormData(form)));cost.textContent='مساحت هر واحد '+(a.area?fa(a.area):'—')+' مترمربع · مبلغ برآوردی '+(a.total==null?'—':fa(a.total)+' تومان')+' · '+fa(a.gaps.length)+' مورد نیازمند تکمیل'};form.oninput=update;update()}
 const f=document.querySelector('#ask15');if(f)f.onsubmit=e=>{e.preventDefault();search(f.elements.query.value)}
}
const progress=n=>n===null?'<small>در انتظار داده</small>':`<div class="h-bar"><progress value="${n}" max="100" aria-label="پیشرفت"></progress><b>${fa(n)}٪</b></div>`
function meter(r){
 const x=r.extra||{},m=P.metric(state,r),p=by('projects',x.projectId)
 return `<article class="card h-metric"><small>${esc(r.status)} · ${esc(P.sources[x.measure]||'ثبت دستی')} ${p?' · '+esc(p.title):''}</small><h3>${esc(r.title)}</h3><span>${esc(r.owner||'مسئول تعیین نشده')} ${r.date?' تا '+esc(O.dateLabel(r.date)):''}</span><p>واقعی <b>${m.value===null?'—':fa(m.value)}</b> از هدف ${esc(x.target||'—')} ${esc(x.unit)}</p>${progress(m.progress)}${x.history?'<details><summary>سوابق هنگام ذخیره</summary>'+x.history.split('|').reverse().map(v=>'<p dir="ltr">'+esc(v.replace('=',' · '))+'</p>').join('')+'</details>':''}${strip(edit('metrics',r),btn('data-task15="'+r.id+'"','اقدام مرتبط'))}</article>`
}
function goals(){
 const ms=live('metrics').filter(m=>m.status!=='بایگانی'),os=live('objectives')
 let body=strip(add('objectives','ثبت هدف OKR'),add('metrics','ثبت شاخص KPI'),mod('objectives','فهرست اهداف'),mod('metrics','همه شاخص‌ها'),btn('data-report15','خروجی گزارش'),btn('data-print15','چاپ'))
 if(!ms.length&&!os.length)body+='<article class="card"><h2>اولین هدف را ثبت کنید</h2><p>برای مثال «تحویل منظم» را به شاخص «درصد تکمیل اقدامات» با هدف ۹۰ وصل کنید. با تغییر وضعیت کارها، درصد پیشرفت محاسبه می‌شود.</p>'+go('profiles15','انتخاب الگوی کسب‌وکار')+'</article>'
 for(const o of [...os,null]){
 const a=ms.filter(r=>o?r.extra?.objective===o.id:!os.some(y=>y.id===r.extra?.objective))
 if(!o&&!a.length)continue
 const measured=a.filter(m=>m.status==='فعال').map(r=>P.metric(state,r).progress).filter(v=>v!==null)
 body+=`<section class="h-section"><h2>${esc(o?.title||'شاخص‌های مستقل')}</h2>${o?`<p>${esc([o.owner,o.status,o.extra?.period,o.extra?.result].filter(Boolean).join(' · '))}</p><small>میانگین ${fa(measured.length)} شاخص فعال دارای داده از مجموع ${fa(a.length)}</small>${progress(measured.length?Math.round(measured.reduce((n,v)=>n+v,0)/measured.length):null)}${strip(edit('objectives',o),btn('data-kr15="'+o.id+'"','افزودن نتیجه کلیدی'))}`:''}<div class="h-grid">${a.map(meter).join('')}</div></section>`
 }
 return frame('اهداف و شاخص‌های عملکرد',body)
}
function tools(m){
 if(['metrics','objectives'].includes(m.id))return strip(go('goals15','داشبورد اهداف و شاخص‌ها'))
 if(m.id==='projects')return strip(go('goals15','شاخص‌ها'),mod('risks'),mod('proposals'),btn('data-print15','چاپ گزارش'))
 if(m.id==='contacts'&&navigator.contacts?.select)return strip(btn('data-phone15','انتخاب از دفترچه گوشی'))
 if(m.id==='proposals')return strip(btn('data-print15','چاپ گزارش فنی'))
 return ''
}
function detail(k,r){
 const x=r.extra||{}
 if(k==='projects'){
 const {spi,cpi}=P.project(r),n=v=>v==null?'—':fa(v),tasks=live('tasks').filter(t=>t.extra?.projectId===r.id)
 return `<p>برنامه ${esc(x.planned||'—')}٪ · واقعی ${esc(x.physical||'—')}٪ · شاخص زمان SPI ${n(spi)} · هزینه CPI ${n(cpi)} · اقدامات باز ${fa(tasks.filter(t=>!O.closed(t)).length)}</p>${strip(btn('data-prj15="'+r.id+'"','اقدام پروژه'),btn('data-pk15="'+r.id+'"','شاخص پروژه'))}`
 }
 if(k==='tasks'&&x.priority)return '<p>اولویت '+esc(x.priority)+(x.metricId?' · '+esc(by('metrics',x.metricId)?.title||'شاخص حذف‌شده'):'')+'</p>'
 if(k==='metrics')return progress(P.metric(state,r).progress)
 if(k==='risks'&&x.impact&&x.chance)return '<p>امتیاز ریسک '+fa(x.impact*x.chance)+' از ۲۵</p>'
 if(k==='proposals'&&r.extra){const a=assess(x);return `<p>برآورد ${a.total==null?'—':fa(a.total)+' تومان'} · ${fa(a.gaps.length)} نقص</p><details><summary>مشخصات و بررسی فنی</summary>${Object.entries(R.proposal.fields).map(([id,t])=>x[id]?'<p>'+esc(t)+' · '+esc(x[id])+'</p>':'').join('')}<p>${esc(a.warnings.join(' · '))}</p><p>${esc(a.gaps.join('، '))}</p></details>${btn('data-offer15="'+r.id+'"','پیش‌نویس پیش‌فاکتور')}`}
 return ''
}
let ci=0
const cover=c=>'./vip-'+(['vipstudio','light','daylight','ink'].includes(theme)?'studio':'noir')+'-'+c.image+'.webp'
const shortcut=()=>strip(go('goals15','اهداف و شاخص‌ها'),go('agent15','موتور کسبی'),go('profiles15','الگوهای شغلی'),go('hub15','همه منوها'))
function quick(){return '<div class="h-quick">'+shortcut()+'<div class="h-chapters">'+R.CHAPTERS.map(c=>`<button data-ch15="${c.image}"><img src="${cover(c)}" alt=""><span>${esc(c.title)}</span></button>`).join('')+'</div></div>'}
const routes={meet:'meetings',cal:'calendar',imp:'migration',pc:'voice',sales:'quotes',mkt:'leads',gal:'products',catalog:'files',fin:'finance',pmd:'projects',tools:'proposals',adm:'sop',vault:'files',shr:'files',circ:'circular',ai:'agent15',content:'content',settings:'brand',orgIntel25:'agent15',org10:'process',workflow30:'flows',plab:'canvas',bn30Test:'quality',otd12:'profiles15',pmx:'projects',kpi:'goals15',proc:'process'}
function link(id,t){
 if(id==='gal'||id==='shr')return '<a class="ghost" href="./control.html#library">'+(id==='gal'?'گالری تصاویر کتابخانه':'دریافت و اشتراک فایل')+'</a>'
 if(id==='bkp')return btn('data-do="release"',t)
 const k=routes[id]||id
 return O.byId[k]?mod(k,t):go(pages.some(x=>x[0]===k)?k:'plugins',t)
}
function directory(){
 let body=shortcut()+strip(btn('data-theme-choice="vipnoir"','تم نوآر'),btn('data-theme-choice="vipstudio"','تم استودیو'),go('plugins','مدیریت افزونه‌ها'),'<a href="./control.html#library">کتابخانه مرکزی فایل‌ها</a>')
 body+='<div class="h-grid">'+R.MODS.map(([id,,n])=>n?link(id,({pc:'تنظیمات اتصال',gal:'فهرست محصولات',team:'همکاران',shr:'فهرست فایل‌ها',voice:'صدا و ارتباطات',content:'برنامه‌ریزی محتوا'})[id]||n):'<h2>'+esc(id)+'</h2>').join('')+'<h2>ابزارهای تکمیلی</h2>'+O.modules.filter(m=>!R.MODS.some(([id])=>(routes[id]||id)===m.id)).map(m=>mod(m.id)).join('')+'</div>'
 return frame('مرکز مدیریت',body)
}
function chapter(){
 const c=R.CHAPTERS[ci],checks=c.checks.map((t,i)=>{const a=rows('reviews').find(r=>r.source==='vip:'+c.id+i);return btn('data-check15="'+i+'" aria-pressed="'+(a?.status==='انجام شد')+'"',(a?.status==='انجام شد'?'✓ ':'○ ')+t)}).join('')
 return frame(esc(c.title),`<article class="card h-cover"><img src="${cover(c)}" alt=""><div><h2>${esc(c.sub)}</h2><p>برای تغییر وضعیت بررسی، روی هر مورد بزنید.</p>${checks}</div></article>${strip(...c.links.map(([id,n])=>link(id,n)),mod('reviews'))}${shortcut()}`)
}
function profiles(){
 return frame('الگوهای سازمان و کسب‌وکار',strip(go('org','ساختار سازمان'),go('flows','گردش کار'),go('goals15','شاخص‌ها'),mod('canvas'))+'<p>با تأیید شما نقش‌ها، گردش کار غیرفعال و پیش‌نویس شاخص‌ها به همین کسب‌وکار افزوده می‌شوند. مقادیر واقعی را پس از بررسی وارد کنید.</p><div class="h-grid">'+R.TYPES12.map(t=>`<article class="card"><h2>${esc(t.n)}</h2><p>${esc(t.kpi.join(' · '))}</p><details><summary>نیازها و مراحل</summary><p>${esc(t.org.map(o=>o[0]).join('، '))}</p><p>${esc(t.st.join(' ← '))}</p>${t.q.map((q,i)=>field(['q'+t.id+i,q],{})).join('')}</details>${strip(...t.mp.map(k=>mod(k)),btn('data-template15="'+t.id+'"','افزودن الگو','primary'))}</article>`).join('')+'</div><h2>گردش‌های تخصصی</h2><div class="h-grid">'+Object.entries(R.TYPES).map(([k,t])=>`<article class="card"><h3>${esc(t.label)}</h3><p>${esc(t.steps.join(' ← '))}</p>${btn('data-flow15="'+k+'"','افزودن به گردش کار')}</article>`).join('')+'</div>')
}
function insert(k,title,source,notes=''){
 const arr=state.ops.records[k]??=[],found=arr.find(r=>r.source===source)
 if(found)return found
 const r={id:E.uid(),title,source,notes,owner:'',date:'',time:'',link:'',amount:0,status:O.byId[k].statuses[0]}
 arr.unshift(r);return r
}
function flow(title,steps){
 if(!state.flows.some(f=>f.title===title))state.flows.push({id:E.uid(),title,trigger:'پس از تأیید مدیر',steps,active:false,done:0})
}
function template(id){
 const t=R.TYPES12.find(x=>x.id===id)
 if(!confirm('الگوی '+t.n+' به '+state.business.name+' افزوده شود؟'))return
 for(const [d,rs] of t.org)for(const title of rs)if(!state.roles.some(a=>a.title===title))state.roles.push({id:E.uid(),title,assignee:'',duty:d,level:'unit'})
 flow(t.n,t.st)
 t.kpi.forEach((v,i)=>{if(!rows('metrics').some(r=>r.title===v))insert('metrics',v,'profile:'+id+i,t.n)})
 const notes=t.q.map((q,i)=>{const v=document.getElementById('ex-q'+id+i).value.trim();return v?q+' · '+v:''}).filter(Boolean).join('\n')
 if(notes&&!rows('canvas').some(r=>r.notes===notes))insert('canvas',t.n,'brief:'+E.uid(),notes)
 commit('الگو بررسی و موارد جدید افزوده شد.')
}
function recommendations(){
 const a=[]
 const check=(k,t,filter)=>live(k).filter(filter).slice(0,8).forEach(r=>a.push({k,t,r,ref:'agent:'+k+':'+r.id}))
 check('risks','کاهش ریسک فوری',r=>!O.closed(r)&&r.extra?.impact*r.extra?.chance>=12)
 check('projects','بازبینی عقب‌ماندگی پروژه',r=>!O.closed(r)&&P.project(r).spi!==null&&P.project(r).spi<1)
 check('metrics','اصلاح انحراف شاخص',r=>r.status==='فعال'&&P.metric(state,r).progress!==null&&P.metric(state,r).progress<70)
 check('finance','پیگیری مطالبات',r=>r.status==='مطالبات')
 check('inventory','تأمین موجودی',r=>r.status==='نیاز به خرید')
 check('leads','نیازسنجی مشتری',r=>r.status==='سرنخ')
 check('proposals','تکمیل پرونده فنی',r=>!O.closed(r)&&assess(r.extra||{}).gaps.length)
 check('tasks','بررسی تأخیر',r=>r.date&&r.date<O.today()&&!O.closed(r))
 return a
}
function agent(){
 const all=recommendations()
 return frame('موتور کسبی',`<article class="card"><h2>جست‌وجو در کسب‌وکار</h2><p>تحلیل قاعده‌محور روی همین دستگاه انجام می‌شود. دستیار Grok پس از اتصال خصوصی، فرمان صوتی و متنی و ابزارهای پیشنهادی را فراهم می‌کند.</p><button class="primary" data-command="grok">گفتگو با دستیار کسبی</button><form id="ask15" class="field"><label for="query15">نام پروژه، مشتری، دستورالعمل یا موضوع</label><input id="query15" required name="query" maxlength="160" placeholder="مثلاً پیگیری فروش"><button class="primary">جست‌وجو و مسیریابی</button></form><div id="results15" aria-live="polite"></div></article><h2>پیشنهادهای قابل پیگیری · ${fa(all.length)}</h2><p>پایش پروژه، شاخص‌های زیر ۷۰٪، ریسک بالا، فروش، اسناد فنی، انبار، مطالبات و تأخیرها. از هر گروه تا هشت مورد نمایش داده می‌شود.</p><div class="h-grid">${all.map(({r,t,k,ref},i)=>{const a=rows('tasks').find(m=>m.source===ref);return `<article class="card"><small>${esc(t)}</small><h3>${esc(r.title)}</h3>${strip(edit(k,r),k==='tasks'?'':a?btn('data-module="tasks" data-edit-record="'+a.id+'"','پیگیری · '+a.status):btn('data-rec15="'+i+'"','ساخت اقدام'))}</article>`}).join('')||'<p>در داده‌های فعلی موردی پیدا نشد.</p>'}</div>${strip(go('voice','ارتباطات صوتی'),go('knowledge','دانش'),go('flows','گردش کار'))}`)
}
function search(q){
 const route=R.knowledge.routeFor(q)
 const list=R.knowledge.search(q,O.modules.flatMap(m=>live(m.id).map(r=>({...r,module:m.id,text:[r.owner,r.notes,r.link,...Object.values(r.extra||{})].join(' ')}))))
 document.querySelector('#results15').innerHTML=strip(link(route.id,route.label))+list.map(r=>`<article><h3>${esc(r.title)}</h3><p>${esc(r.excerpt)}</p>${edit(r.module,r)}</article>`).join('')+(list.length?'':'<p>رکوردی پیدا نشد.</p>')
}
function draft15(k,data={}){
 if(state.ops.disabled.includes(k))return toast('ابتدا افزونه را فعال کنید.')
 editRecord(k,null,'',page);Object.assign(recordDraft,data);render()
}
document.addEventListener('click',async e=>{
 const d=e.target.closest('button')?.dataset;if(!d||setup)return
 if(d.new15)draft15(d.new15)
 if(d.ch15){ci=+d.ch15;page='chapter15';render();scrollTo(0,0)}
 if(d.check15){
 if(state.ops.disabled.includes('reviews'))return toast('بازبینی مدیریتی خاموش است.')
 const c=R.CHAPTERS[ci],r=insert('reviews',c.checks[d.check15],'vip:'+c.id+d.check15);r.status=r.status==='انجام شد'?'باز':'انجام شد';r.date=O.today();commit('وضعیت ذخیره شد.')
 }
 if(d.template15)template(d.template15)
 if(d.flow15){const t=R.TYPES[d.flow15];flow(t.label,t.steps);commit('گردش در فهرست قرار گرفت.')}
 if(d.kr15){const r=by('objectives',d.kr15);draft15('metrics',{owner:r.owner,status:'فعال',extra:{objective:r.id,projectId:r.extra?.projectId}})}
 if(d.task15){const r=by('metrics',d.task15);draft15('tasks',{owner:r.owner,title:('بهبود '+r.title).slice(0,240),extra:{metricId:r.id,projectId:r.extra?.projectId}})}
 if(d.pk15||d.prj15)draft15(d.pk15?'metrics':'tasks',{extra:{projectId:d.pk15||d.prj15}})
 if(d.offer15){
 const r=by('proposals',d.offer15),x=r.extra,a=assess(x)
 if(!(a.total>0))return toast('ابعاد، تعداد و نرخ را تکمیل کنید.')
 if(a.gaps.length&&!confirm('مدارک ناقص است. فقط پیش‌نویس داخلی ساخته شود؟'))return
 draft15('quotes',{title:r.title,owner:x.client||r.owner,amount:a.total,link:r.title,extra:{projectId:x.projectId,terms:x.commercial},notes:('پیش‌نویس داخلی · '+(x.technicalOffer||'')+'\nموارد باز · '+a.gaps.join('، ')).slice(0,3000)})
 }
 if(d.rec15){const {r,t,ref}=recommendations()[+d.rec15];draft15('tasks',{source:ref,title:(t+' · '+r.title).slice(0,240),owner:r.owner,link:r.title,date:O.today(),extra:{projectId:r.extra?.projectId||(ref.startsWith('agent:projects:')?r.id:''),metricId:ref.startsWith('agent:metrics:')?r.id:''}})}
 if('phone15'in d){const key=activeKey();try{const [r]=await navigator.contacts.select(['name','tel'],{multiple:false});if(r&&key===activeKey()&&page==='module')draft15('contacts',{title:r.name?.[0]||'',owner:r.tel?.[0]||''})}catch{toast('مخاطبی وارد نشد.')}}
 if('report15'in d)download('Kasbi-OKR-'+O.today()+'.json',{name:state.business.name,date:O.today(),objectives:live('objectives'),metrics:live('metrics').map(r=>({...r,...P.metric(state,r)}))})
 if('print15'in d)print()
})
return {bind,read,fields,goals,quick,profile:profiles,profiles,chapter,directory,tools,agent,detail}
})()

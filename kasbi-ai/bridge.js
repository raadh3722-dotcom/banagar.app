'use strict';
function currentOffice(){
 try{
 const active=localStorage.getItem('kasbi.focus')||'kasbi'
 return /^[a-zA-Z0-9_-]{1,60}$/.test(active)?active:'kasbi'
 }catch{return 'kasbi'}
}
const tenant=currentOffice()
const prefix=tenant==='kasbi'?'':'k14.'+tenant+'.'
const officeStore={getItem:k=>localStorage.getItem(prefix+k),setItem:(k,v)=>localStorage.setItem(prefix+k,v),removeItem:k=>localStorage.removeItem(prefix+k)}
const settingsKey=k=>spaces.active==='main'?k:k+'.'+spaces.active
function rolling(){
 try{
 if(!state?.business||!validWorkspace(state)||officeStore.getItem('auto')==='off')return
 const key='last.'+spaces.active, prev=read(key,null)
 if(!prev||Date.now()-prev.at>=172800000)officeStore.setItem(key,JSON.stringify({at:Date.now(),state}))
 }catch{toast('فضای دستگاه برای پشتیبان کافی نیست. خروجی دستی بگیرید.')}
}
function addCatalog(){
 const input=document.createElement('input');input.type='file';input.accept='.json'
 const source=activeKey()
 input.onchange=async()=>{try{
 const manifest=BanagarSales26.parseManifest(JSON.parse(await input.files[0].text()))
 if(source!==activeKey()||!state.business)return
 const existing=new Set(O.rows(state,'products').map(x=>x.source))
 const rows=manifest.products.map(p=>({id:E.uid(),title:p.n,owner:p.c,date:O.today(),time:'',notes:[p.d,p.dim,p.u].filter(Boolean).join(' • '),status:O.byId.products.statuses[0],amount:p.p,link:'',source:'catalog:'+manifest.source+':'+p.id})).filter(x=>!existing.has(x.source))
 if(!rows.length)return toast('محصول تازه‌ای پیدا نشد.')
 if(!confirm('ورود '+fa(rows.length)+' محصول جدید بدون پیوست‌ها به «'+state.business.name+'»؟'))return
 state.ops.records.products=[...rows,...O.rows(state,'products')]
 if(persist()){activeModule='products';page='module';closeDialogs();render();toast('محصول‌ها اضافه شدند.')}
 }catch(e){toast('فهرست فروش معتبر نیست.')}};input.click()
}
function restoreAuto(){
 const x=read('last.'+spaces.active,null)
 if(!x||!validWorkspace(x.state))return toast('پشتیبان خودکار معتبری پیدا نشد.')
 if(!confirm('بازیابی اطلاعات دفتر از '+new Date(x.at).toLocaleString('fa-IR')+' و جایگزینی اطلاعات این فضا؟'))return
 state=O.ensure(E.extendState(x.state));if(persist())location.reload()
}
function startOffice(){
 let cfg=null;try{cfg=read('kasbi.launch',null);officeStore.removeItem('kasbi.launch')}catch{}
 if(cfg&&tenant!=='kasbi'&&!damaged&&!state.business&&!draft.name&&cfg.name){
  const next=E.initial(),industry=cfg.industry||'سایر'
  next.business={...defaults,name:cfg.name,industry,goal:(cfg.goal||defaults.goal).slice(0,160)}
  next.roles=E.roles(industry,defaults.size);next.flows=E.flows(industry)
  if(Array.isArray(cfg.flows))for(const f of cfg.flows)next.flows.push({title:f.label,trigger:f.steps[0],steps:f.steps,active:false,id:E.uid(),done:0})
  state=O.ensure(E.extendState(next));if(persist())setup=false
 }
 if(!setup&&cfg?.flows&&state.flows.length<990&&cfg.target==='flows'){
  const extra=cfg.flows.filter(f=>!state.flows.some(x=>x.title===f.label))
  if(extra.length&&confirm('گردش‌های پیشنهادی را به‌صورت غیرفعال به این فضا اضافه کنم؟')){
   for(const f of extra)state.flows.push({title:f.label,trigger:f.steps[0],steps:f.steps,active:false,id:E.uid(),done:0})
   persist()
  }
 }
 if(cfg?.theme&&Object.hasOwn(themeNames,cfg.theme))useThemePack(cfg.theme)
 if(!setup&&cfg?.target){
  if(state.ops.disabled.includes(cfg.target)){page='plugins';toast('این افزونه غیرفعال است. از بخش افزونه‌ها فعال کنید.')}
  else if(Object.hasOwn(O.byId,cfg.target)){activeModule=cfg.target;page=activeModule==='calendar'?'daily':'module'}
  else if(['plugins','flows','voice','brand','spaces','migration'].includes(cfg.target))page=cfg.target
  else if(cfg.target==='update')releaseOpen=true
 }
 render();rolling();setInterval(rolling,60000)
}
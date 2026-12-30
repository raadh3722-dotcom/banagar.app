import {scope} from '../lib/local'
'use client'
import React,{useEffect,useState,useRef} from 'react'
import {LayoutDashboard, ListChecks,Layers3,Puzzle,Palette,Rocket,Network,FolderOpen,DatabaseBackup,Settings,Plus,Bell,Sun,Moon,Search,CalendarDays,ChevronDown,ChevronLeft,GitCompareArrows,Menu,X,History,SlidersHorizontal,ClipboardList,MoreHorizontal,Building2,Boxes,Download,Upload,CloudCheck,RefreshCw,ShieldCheck,Check,BookOpen,MonitorSmartphone,BriefcaseBusiness,Save,Mic,HardDrive,FileText,FolderSync,FlaskConical,SquarePen,GitBranch,Smartphone,Monitor,TriangleAlert,Workflow,AppWindow,PanelRight,ChartNoAxesColumn,ArrowUpDown,Ellipsis,ArchiveRestore,Flag} from 'lucide-react'
import {seed,iso,schema,states,priorities,types,type Project,type Item} from '../lib/model'
import {TYPES,norm} from '../lib/reference'
import {archive,api,download,receive,send,importArchive,localData,replaceLocal,office,type Store} from '../lib/client'
import {fa,Status,Select,Mark,Trend,Ring,Kpis,Modal,date,colors} from './ui'
import {Edit,Compare,spec} from './forms'
import packs from '../lib/packs.json'
const sections=['داشبورد','کارها و تغییرات','نسخه‌ها','امکانات و پلاگین‌ها','تم‌ها','تست و خطاها','انتشار و نصب','نیازهای کسب‌وکار','اتصالات','کتابخانه مرکزی','پشتیبان‌گیری','تاریخچه','تنظیمات']
const icons=[LayoutDashboard,ListChecks,Layers3,Puzzle,Palette,FlaskConical,Rocket,ClipboardList,Network,FolderOpen,DatabaseBackup,History,Settings]
const groups=['ورودی','خروجی','کاتالوگ','نقشه','اسناد','سایر']
const initial=():Store=>({kasbi:{project:seed('kasbi'),saved:0,rev:0},banagar:{project:seed('banagar','بناگر'),saved:0,rev:0}})
const uuid=()=>crypto.randomUUID()
function Media({space,file}:{space:string,file:Project['files'][number]}){
 const [src,set]=useState(''),[note,say]=useState('')
 const ext=file.name.split('.').pop()?.toLowerCase()||''
 const mime=({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',pdf:'application/pdf'} as Record<string,string>)[ext]||'application/octet-stream'
 useEffect(()=>()=>{if(src)URL.revokeObjectURL(src)},[src])
 async function open(share=false){
 try{
 if(src&&!share){set('');return}
 const data=await receive(space,file)
 const f=new File([data],file.name,{type:mime})
 if(share){
 if(!navigator.canShare?.({files:[f]}))return say('برای اشتراک، فایل را دریافت کنید.')
 await navigator.share({files:[f]})
 }else set(URL.createObjectURL(f))
 }catch(e:any){if(e.name!=='AbortError')say('دریافت یا اشتراک فایل در مرورگر انجام نشد.')}
 }
 return <div className="media15">{mime.startsWith('image/')&&<button className="secondary" onClick={()=>open()}>{src?'بستن تصویر':'نمایش تصویر'}</button>}{typeof navigator.share==='function'&&<button className="secondary" onClick={()=>open(true)}>اشتراک</button>}{note&&<small role="status">{note}</small>}{src&&<img src={src} alt={file.name}/>}</div>
}
export default function App(){
 const [quick,setQuick]=useState('')
 const [store,setStore]=useState<Store>(initial),[key,focus]=useState('kasbi'),[page,show]=useState(0),[drawer,menu]=useState(false),[modal,open]=useState(''),[id,pick]=useState(''),[suggest,kind]=useState(''),[msg,tell]=useState(''),[wait,busy]=useState(''),[ready,readySet]=useState(false),[error,fail]=useState(''),[today,day]=useState(''),[q,search]=useState(''),[st,status]=useState(''),[pr,priority]=useState(''),[tp,type]=useState(''),[ver,filterVer]=useState(''),[group,groupSet]=useState(''),[expanded,expand]=useState(false),[tab,tabSet]=useState('همه'),[sort,order]=useState('اولویت'),[collapsed,collapse]=useState(false)
 const timer=useRef<any>(null)
 const {project:p,rev,saved}=store[key],refKey=key==='banagar'?'kasbi':'banagar',refP=store[refKey].project
 const version=p.versions.find(v=>v.id===p.current)!
 const current=p.items.filter(t=>t.version===p.current)
 function toast(s:string){tell(s);clearTimeout(timer.current);timer.current=setTimeout(()=>tell(''),4200)}
 function popup(name:string,x='',hint=''){pick(x);kind(hint);open(name);menu(false)}
 function go(n:number,filter=''){
 show(n);menu(false);open('');search('');status(filter);priority('');type('');filterVer('');groupSet('');tabSet('همه');expand(false);window.scrollTo(0,0)
 }
 function change(k:string){focus(k);localStorage.setItem('kasbi.focus',k);go(0)}
 async function perform(task:()=>Promise<any>,message='در حال ذخیره…'){
 if(wait)return
 busy(message)
 try{await task()}catch(e:any){toast(e?.name==='ZodError'?'ساختار داده معتبر نیست.':e.message||'عملیات انجام نشد.')}finally{busy('')}
 }
 async function start(){
 try{
 const rows=await api(),list=initial()
 if(!Array.isArray(rows))throw Error('پاسخ نامعتبر')
 for(const row of rows)list[row.space]={project:schema.parse(JSON.parse(row.data)),rev:row.rev,saved:row.saved}
 for(const k of Object.keys(list)){
 const data=list[k]
 if(k==='kasbi'&&data.rev&&data.project.current==='1.4.0'){
 const vs=data.project.versions,prior=vs.find(v=>v.id==='1.5.0')
 if(!prior||JSON.stringify(prior)===JSON.stringify({...seed(k).versions[0],id:'1.5.0'})){
 const release=seed(k).versions[1]
 const next=schema.parse({...data.project,current:release.id,versions:[release,...vs.filter(v=>v!==prior)],log:[{at:new Date().toISOString(),title:'ثبت نسخه مهمان ۱.۵'},...data.project.log]})
 const saved=await api(k,{rev:data.rev,data:next})
 Object.assign(data,saved,{project:next})
 }
 }
 if(!data.rev){try{const info=await api(k,{rev:0,data:data.project});Object.assign(data,info)}catch(e:any){if(!e.message.includes('پنجره'))throw e;const row=(await api()).find((x:any)=>x.space===k);if(!row)throw e;Object.assign(data,{project:schema.parse(JSON.parse(row.data)),rev:row.rev,saved:row.saved})}}
 }
 setStore(list);const last=localStorage.getItem('kasbi.focus')||'kasbi'
 if(Object.hasOwn(list,last))focus(last)
 if(location.hash==='#library'){show(9);history.replaceState(null,'',location.pathname)}
 readySet(true);fail('')
 }catch{fail('دسترسی به حافظه همین دستگاه برقرار نشد. ذخیره‌سازی مرورگر را فعال کنید.')}
 }
 useEffect(()=>{day(new Date().toLocaleDateString('fa-IR',{weekday:'long',year:'numeric',month:'long',day:'numeric'}));start()
 function shortcuts(e:KeyboardEvent){if(e.key==='Escape'){open('');menu(false)}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setQuick('');popup('search')}}
 window.addEventListener('keydown',shortcuts);return()=>window.removeEventListener('keydown',shortcuts)
 },[])
 useEffect(()=>{
 if(!ready||!p.auto||!rev)return
 const tick=()=>{if(!document.hidden&&Date.now()-saved>=172800000)backup(true)}
 tick();const tm=setInterval(tick,60000);return()=>clearInterval(tm)
 },[ready,key,saved,p.auto,rev])
 async function persist(data:Project,title:string,create=false){
 if(!ready)throw Error('حافظه مرورگر هنوز آماده نیست.')
 if(Object.entries(store).some(([k,x])=>(create||key!==k)&&x.project.name===data.name))throw Error('این نام قبلا ثبت شده است.')
 const space=create?uuid():key
 const project=schema.parse({...data,log:[{title,at:new Date().toISOString()},...data.log]})
 const r=await api(space,{data:project,rev:create?0:rev})
 setStore(old=>({...old,[space]:{project,rev:r.rev,saved:r.saved||saved}}))
 try{localStorage.setItem(scope(space)+'auto',project.auto?'on':'off')}catch{}
 if(create)change(space)
 open('');toast('ذخیره شد')
 }
 function save(data:Project,title:string,create=false){perform(()=>persist(create?{...seed('new',data.name),goal:data.goal,industry:data.industry}:data,title,create))}
 function backup(auto=false){perform(async()=>{
 const r=await api(key,{rev,backup:true});setStore(s=>({...s,[key]:{...s[key],saved:r.saved}}));if(!auto)toast('نسخه پشتیبان مخزن ثبت شد.')
 },'ثبت پشتیبان…')}
 function restore(){perform(async()=>{
 const r=await api(key);if(!r?.snapshot)throw Error('هنوز پشتیبان ندارید.')
 if(confirm('اطلاعات توسعه با نسخه '+date(r.saved,true)+' جایگزین شود؟'))await persist(schema.parse(JSON.parse(r.snapshot)),'بازیابی پشتیبان مخزن')
 })}
 function readFile(fn:(file:File)=>Promise<any>,accept=''){const input=document.createElement('input');input.type='file';input.accept=accept;input.onchange=()=>{const file=input.files?.[0];if(file)perform(()=>fn(file),'پردازش فایل…')};input.click()}
 function upload(g:string){readFile(async f=>{const fid=await send(key,f);await persist({...p,files:[{id:fid,name:f.name,size:f.size,group:g,date:iso()},...p.files]},'ورود فایل '+f.name+' • '+g)})}
 function restoreFile(){readFile(async f=>{
 const x=await importArchive(f,key);if(!x)return
 const old=localData(key);replaceLocal(key,x.local)
 try{await persist(x.project,'بازیابی آرشیو کامل')}catch(e){replaceLocal(key,old);throw e}
 },'.kasbi')}
 function openOffice(target='',theme=''){try{localStorage.setItem(scope(key)+'auto',p.auto?'on':'off');office(key,p,target,theme)}catch{toast('دسترسی به حافظه دستگاه لازم است.')}}
 const filter=(v:string)=>{go(1,v);filterVer(p.current)}
 const filtered=p.items.filter(t=>(page!==0||t.version===p.current)&&(page!==5||['تست','خطا'].includes(t.type)||[states[4],states[1]].includes(t.status))&&(page!==7||['نیاز','مشترک'].includes(t.type))&&(!st||t.status===st)&&(!pr||t.priority===pr)&&(!ver||t.version===ver)&&(!tp||t.type===tp)&&(!q||norm([t.title,t.notes,t.owner,t.type,t.version].join(' ')).includes(norm(q)))).sort((a,b)=>sort==='اولویت'?priorities.indexOf(a.priority)-priorities.indexOf(b.priority):b.date.localeCompare(a.date))
 const sample=p.items.some(x=>x.sample)
 const more=(n:number)=> <button className="textbtn" onClick={()=>go(n)}>مشاهده همه <ChevronLeft size={16}/></button>
 const sectionHead=(title:string,button?:React.ReactNode)=><div className="row split sectionhead"><h2>{title}</h2>{button}</div>
 function add(){if(page===2||page===6)popup('version');else if(page===9)popup('upload');else if(page===12)popup('business');else popup('item','',({3:'پلاگین',4:'تم',5:'تست',7:'نیاز'} as any)[page]||'کار')}
 function taskTable(home=false){
 const all=(label:string,list:string[],value:string,fn:(v:string)=>void)=><Select list={[label,...list]} value={value||label} onChange={v=>fn(v===label?'':v)}/>
 return <section className="panel tasks">{sectionHead(home?'کارهای اولویت‌دار':'فهرست کارها',<div className="row"><button className={'secondary slim '+(expanded?'active':'')} onClick={()=>expand(!expanded)}><SlidersHorizontal/>فیلتر</button>{home?more(1):<button className="secondary slim" onClick={()=>order(sort==='اولویت'?'تاریخ':'اولویت')}><ArrowUpDown/>{sort}</button>}</div>)}
 {(expanded||!home)&&<div className="row wrap filters"><label className="query"><Search/><input placeholder="جستجو در کارها" value={q} onChange={e=>search(e.target.value)}/></label>
 {all('همه وضعیت‌ها',states,st,status)}{all('همه اولویت‌ها',priorities,pr,priority)}{!home&&all('همه نسخه‌ها',p.versions.map(v=>v.id),ver,filterVer)}{all('همه انواع',types,tp,type)}
 <button className="textbtn" onClick={()=>go(page)}>پاک کردن</button></div>}
 <div className="trow thead"><span>عنوان کار</span><span>نسخه</span><span>وضعیت</span><span>اولویت</span><span>تاریخ</span><span/></div>
 {(home?filtered.slice(0,5):filtered).map(t=>{const ix=priorities.indexOf(t.priority),c=['#ff717c','#ffa357','#62a8ff','#a2adbf'][ix],T=[ListChecks,ClipboardList,Boxes,Puzzle,Palette,FlaskConical,TriangleAlert,GitBranch,Layers3][types.indexOf(t.type)]
 return <button className="trow entry" key={t.id} onClick={()=>popup('item',t.id)}><span className="taskTitle"><T size={17}/>{t.title}{t.sample&&<small>نمونه</small>}</span><bdi>{fa(t.version)}</bdi><span><Status value={t.status}/></span><span style={{color:c}}><Flag size={15}/>{t.priority}</span><span>{date(t.date)}</span><Ellipsis size={19}/></button>})}
 {!filtered.length&&<p className="empty">کاری با این مشخصات پیدا نشد.</p>}</section>}
 const hasSide=page===0||page===1||page===2||page===6
 const audit=(list:Project['log'])=><section className="panel pad">{sectionHead('آخرین تغییرات',page===0?more(11):undefined)}{!list.length&&<p>هنوز تغییری ثبت نشده است.</p>}{list.map((x,i)=><div className="flat" key={i}><History/><div>{x.title}<small>{new Date(x.at).toLocaleString('fa-IR')}</small></div></div>)}</section>
 function connections(){return <div className="tiles">{p.links.map((x,i)=>{const I=[Mic,MonitorSmartphone,RefreshCw,DatabaseBackup,FolderOpen,GitBranch][i]||Network
 return <article className="panel pad" key={x.id}><div className="row split"><I className="accent"/><Status value={x.status}/></div><h3>{x.id}</h3><p>{x.notes}</p>{x.address&&<bdi className="address">{x.address}</bdi>}<small>{x.at?'آخرین بررسی · '+date(x.at,true):'بدون تأیید دستگاه'}</small><div className="actions"><button className="secondary" onClick={()=>popup('connection',x.id)}><SquarePen/>ثبت وضعیت</button>{i===2?<button className="textbtn" onClick={()=>openOffice('update')}>بررسی نسخه</button>:i===3||i===4?<button className="textbtn" onClick={()=>go(i===3?10:9)}>مدیریت</button>:i===0?<button className="textbtn" onClick={()=>openOffice('voice')}>یادداشت صوتی</button>:null}</div></article>})}</div>}
 function versions(){return <div className="tiles versions">{p.versions.map(v=><article className="panel pad" key={v.id}>
 <div className="row split"><h2>{p.name} <bdi>{fa(v.id)}</bdi></h2><Status value={v.status}/></div><small>{v.id===p.current?'نسخه منتخب · ':''}{date(v.date,true)}</small><p>{v.notes||v.features}</p>
 <div className="flat"><Monitor/>PWA <b>{v.pwa}</b>{v.pwaUrl&&<a href={v.pwaUrl} target="_blank" rel="noopener noreferrer">مشاهده</a>}</div><div className="flat"><Smartphone/>APK <b>{v.apk}</b>{v.apkUrl&&<a href={v.apkUrl} target="_blank" rel="noopener noreferrer">مشاهده</a>}</div>
 <div className="actions"><button className="secondary" onClick={()=>popup('version',v.id)}><SquarePen/>مشخصات</button><button className="secondary" onClick={()=>download(key+'-'+v.id+'.json',spec(p,v))}><Download/>خروجی</button>{v.id!==p.current&&<button className="textbtn" onClick={()=>save({...p,current:v.id},'انتخاب نسخه '+v.id)}>انتخاب</button>}</div></article>)}</div>}
 const sourceLinks=<p>اطلاعات فقط روی این دستگاه ذخیره می‌شود. برای انتقال یا پیش از پاک کردن داده‌های مرورگر، از آرشیو کامل خروجی بگیرید.</p>
 function content(){switch(page){
 case 0:return <><Kpis data={current} filter={filter}/><div className="graphs"><Trend data={current}/><Ring data={current} filter={filter}/></div>{taskTable(true)}
 <div className="graphs"><section className="panel pad">{sectionHead('وضعیت انتشار',more(6))}<div className="flat"><Monitor/>نسخه وب (PWA)<b>{version.pwa}</b></div><div className="flat"><Smartphone/>بسته اندروید (APK)<b>{version.apk}</b></div></section><section className="panel pad">{sectionHead('زیرساخت',more(8))}{p.links.slice(0,3).map(x=><button key={x.id} className="flat" onClick={()=>popup('connection',x.id)}>{x.id}<b>{x.status}</b></button>)}{!p.links.length&&<p>اتصالات در فضای کسبی نگه داشته می‌شوند.</p>}</section></div></>
 case 1:case 5:return <>{page===5&&<section className="panel pad"><h2>آمادگی عرضه</h2><p>{fa(current.filter(t=>t.status==='خطا').length)} خطای باز در نسخه منتخب. تست روی گوشی و ویندوز، تأیید مجوزها و امضای بسته را با شواهد ثبت کنید. اعداد نمونه، نتیجه آزمون دستگاه نیستند.</p>{key==='kasbi'&&<details><summary>نتایج آزمون واقعی کسبی ۱.۵ در محیط توسعه</summary><div className="flat"><Check/>به‌روزرسانی داخلی از ۱.۴ و حفظ پروژه آزمایشی</div><div className="flat"><Check/>ثبت هدف و شاخص مرتبط و محاسبه ۸۰٪ پیشرفت</div><div className="flat"><Check/>افزودن الگوی بناگر با پنج شاخص پیشنهادی</div><div className="flat"><Check/>بازبینی اتاق فرمان در عرض ۳۹۰ پیکسل مرورگر</div><div className="flat"><Check/>محاسبات داشبورد، انتقال انتخابی، گردش کار و ۱۷ تم</div><div className="flat"><TriangleAlert/>آزمون روی دستگاه واقعی و تأیید سرویس‌های صوتی باقی مانده است.</div></details>}</section>}{taskTable()}</>
 case 2:return <>{versions()}{sourceLinks}</>
 case 3:return <><section className="panel pad">{sectionHead('دفتر کار • ۳۷ افزونه',<button className="secondary" onClick={()=>openOffice('plugins')}><Puzzle/>مدیریت افزونه‌ها</button>)}<p>داده‌های عملیاتی این دفتر در مرورگر همین دستگاه و جدا از سایر کسب‌وکارها می‌ماند.</p><div className="actions">{['همه','مدیریت','بازرگانی','عملیات','مالی','دانش','راهبری','تخصصی'].map(x=><button key={x} className={tab===x?'primary':'secondary'} onClick={()=>tabSet(x)}>{x}</button>)}</div></section>
 <div className="tiles">{packs.modules.filter(x=>tab==='همه'||x.group===tab).map((x,i)=>{const I=[CalendarDays,ListChecks,BriefcaseBusiness,Building2,Boxes,FileText,Layers3,Network][i%8];return <button className="panel plugin" key={x.id} onClick={()=>openOffice(x.id)}><I/><div>{x.name}<small>{x.group} · ثبت {x.noun}</small></div><ChevronLeft/></button>})}</div>
 <section className="panel pad">{sectionHead('گردش کارهای مرجع بناگر',<button className="secondary" onClick={()=>openOffice('flows')}>مشاهده گردش‌ها</button>)}{Object.values(TYPES).map(x=><div key={x.label} className="flat"><Workflow/><div>{x.label}<small>{x.steps.join(' • ')}</small></div></div>)}</section></>
 case 4:return <><section className="panel pad"><h2>ظاهر مرکز توسعه</h2><div className="actions">{(['night','light','purple'] as const).map((v,i)=><button key={v} className={p.theme===v?'primary':'secondary'} onClick={()=>save({...p,theme:v},'تغییر ظاهر مرکز توسعه')}>{['سرمه‌ای و نارنجی','روشن','بنفش'][i]}</button>)}</div></section><h2>انتخاب و اجرای تم دفتر کار</h2><div className="tiles">{packs.themes.map(t=><button key={t.id} className="panel pad theme" onClick={()=>openOffice('',t.id)}><div className="swatches">{t.colors.map(c=><i style={{background:c}} key={c}/>)}</div><h3>{t.title}</h3><small>{t.description}</small></button>)}</div></>
 case 6:return <><section className="panel pad">{sectionHead('راهنمای نصب کسبی ۱.۵',<BookOpen/>)}<p>در اندروید با Chrome و در ویندوز با Edge، دفتر کار را باز کنید. بدون ورود به حساب، «نصب برنامه» را از منوی مرورگر انتخاب کنید. اگر نصب در دسترس نبود، از همین نشانی در مرورگر استفاده کنید.</p><p>در همین مرورگر، داده‌های قبلی در دسترس می‌مانند. برای تغییر دستگاه ابتدا از «نسخه و پشتیبان» خروجی بگیرید و روی دستگاه جدید «بازیابی پشتیبان کسبی» را بزنید.</p><div className="actions"><button className="primary" onClick={()=>openOffice('update')}>نسخه و به‌روزرسانی</button><a href="./index.html?install=android">راهنمای اندروید</a><a href="./index.html?install=windows">راهنمای ویندوز</a></div></section>{versions()}</>
 case 7:return <><section className="panel pad">{sectionHead(p.name,<button className="secondary" onClick={()=>popup('profile')}>ویرایش مشخصات</button>)}<p>{p.industry} · {p.goal}</p><div className="actions"><button className="secondary" onClick={()=>popup('business')}><Plus/>کسب‌وکار جدید</button><button className="secondary" onClick={()=>popup('item','','مشترک')}>ثبت داده مشترک</button>{key!=='banagar'&&<button className="secondary" onClick={()=>popup('reference')}>کپی از مرجع بناگر</button>}</div></section>{taskTable()}</>
 case 8:return <><p className="note">وضعیت اتصال‌ها دستی ثبت می‌شود. هیچ کلید یا رمزی از بناگر منتقل نشده است.</p>{key==='banagar'?<button className="primary fit" onClick={()=>{change('kasbi');go(8)}}>اتصالات کسبی</button>:connections()}</>
 case 9:return <><section className="panel pad">{sectionHead('مخزن فایل‌های '+p.name,<Select list={['همه فایل‌ها',...groups]} value={group||'همه فایل‌ها'} onChange={x=>groupSet(x==='همه فایل‌ها'?'':x)}/>)}<p>اسناد این فضا در حافظه همین دستگاه ذخیره می‌شوند. برای داشتن نسخه‌ای خارج از مرورگر، دریافت فایل یا آرشیو کامل را انتخاب کنید.</p>
 {p.files.filter(f=>!group||f.group===group).map(f=><div className="flat file15" key={key+f.id}><FileText/><div>{f.name}<small>{f.group} · {date(f.date)} · {fa(Math.ceil(f.size/1024))} کیلوبایت</small></div><button className="secondary push" onClick={()=>perform(async()=>download(f.name,await receive(key,f)),'دریافت فایل…')}><Download/>دریافت</button><Media space={key} file={f}/></div>)}{!p.files.filter(x=>!group||group===x.group).length&&<p className="empty">فایلی در این بخش ثبت نشده است.</p>}</section>
 <section className="panel pad">{sectionHead('ورود و خروج اطلاعات دفتر کار')}<p>از «کسب‌وکارها» برای ورود انتخابی پشتیبان بناگر و از «نسخه و پشتیبان» برای ورود کاتالوگ فروش و خروجی JSON استفاده کنید. پیوست‌های کاتالوگ را جداگانه در کتابخانه ذخیره کنید.</p><div className="actions"><button className="secondary" onClick={()=>openOffice('migration')}>ورود داده‌های بناگر</button><button className="secondary" onClick={()=>openOffice('update')}>کاتالوگ و خروجی دفتر</button><button className="secondary" onClick={()=>download(key+'-index.json',p.files)}>خروجی فهرست</button></div></section></>
 case 10:return <><section className="panel pad">{sectionHead('پشتیبان مخزن توسعه',<DatabaseBackup/>)}<p>آخرین ذخیره‌ · {saved?new Date(saved).toLocaleString('fa-IR'):'—'}</p><p>هر ۴۸ ساعت در زمان استفاده، آخرین نسخه جایگزین قبلی می‌شود. پشتیبان مخزن به فایل‌های اصلی ارجاع می‌دهد. دفتر کار روی دستگاه، پشتیبان محلی جداگانه دارد.</p><div className="actions"><button className="secondary" onClick={()=>save({...p,auto:!p.auto},'تغییر پشتیبان‌گیری خودکار')}>{p.auto?<Check/>:null}خودکار {p.auto?'روشن':'خاموش'}</button><button className="secondary" onClick={()=>backup()}>ثبت پشتیبان</button><button className="secondary" onClick={restore}>بازیابی مخزن</button></div></section><section className="panel pad"><h2>آرشیو کامل {p.name}</h2><p>شامل مشخصات، تنظیمات، فایل‌های کتابخانه و دفتر این مرورگر. فایل خروجی رمزگذاری نشده است. هنگام بازیابی، دفتر این فضا را در پنجره‌های دیگر ببندید.</p>
 <div className="actions"><button className="primary" onClick={()=>perform(async()=>download('Kasbi-'+key+'-'+iso()+'.kasbi',await archive(key,p)),'آماده‌سازی آرشیو…')}><Download/>ذخیره روی دستگاه</button><button className="secondary" onClick={restoreFile}><ArchiveRestore/>بازیابی از فایل</button><button className="secondary" onClick={()=>openOffice('update')}>پشتیبان محلی دفتر</button></div></section></>
 case 11:return audit(p.log)
 case 12:return <><section className="panel pad">{sectionHead('فضاهای کاری')} {Object.entries(store).map(([k,x])=><button className="flat" key={k} onClick={()=>change(k)}><Building2/>{x.project.name}<b>{x.project.industry}</b>{k===key&&<Check/>}</button>)}<div className="actions"><button className="secondary" onClick={()=>popup('profile')}>ویرایش مشخصات</button><button className="secondary" onClick={()=>go(4)}>ظاهر</button></div></section>{sample&&<section className="panel pad"><h2>داده‌های نمونه</h2><p>کارها و تاریخ‌های اولیه برای نمایش داشبورد هستند. کارهایی که ذخیره یا ویرایش کرده‌اید حفظ می‌شوند.</p><button className="secondary" onClick={()=>confirm('همه کارهای نمونه این کسب‌وکار حذف شوند؟')&&save({...p,items:p.items.filter(t=>!t.sample)},'پاک‌سازی نمونه‌ها')}>حذف کارهای نمونه</button></section>}{sourceLinks}</>
 }}
 const nav=(n:number)=>{const I=icons[n];return <button key={n} title={sections[n]} className={'nav '+(page===n?'selected':'')} onClick={()=>go(n)}><I/><span>{sections[n]}</span>{n===5&&current.some(t=>t.status==='خطا')&&<b>{fa(current.filter(t=>t.status==='خطا').length)}</b>}</button>}
 const labels:Record<string,string>={business:'کسب‌وکار جدید',profile:'مشخصات کسب‌وکار',item:id?'جزئیات کار':'ثبت مورد جدید',version:id?'مشخصات نسخه':'ثبت نسخه جدید',connection:id,compare:'مقایسه نسخه‌ها',search:'جستجوی سریع',spaces:'انتخاب فضای کاری',alerts:'موارد نیازمند بررسی',upload:'بارگذاری فایل',reference:'برداشت از مرجع بناگر'}
 return <div className={'app '+p.theme+(drawer?' drawer':'')+(collapsed?' collapsed':'')}>
 {drawer&&<div className="shade" onClick={()=>menu(false)}/>}
 <aside>
 <div className="brand"><img src="/favicon.svg" alt=""/><strong>کسبی</strong><small>۱.۵</small><button aria-label="بستن فهرست" className="icon mobile push" onClick={()=>menu(false)}><X/></button></div>
 <div className="navscroll"><button className="work" onClick={()=>popup('spaces')} title="انتخاب کسب‌وکار"><span className="workicon"><BriefcaseBusiness/></span><div><small>فضای کاری</small><strong>{p.name}</strong></div><ChevronDown className="push"/></button>
 <nav>{[0,1,2,3,4,5,6].map(nav)}<div className="caption">مدیریت کسب‌وکار</div>{[7,8,9,10].map(nav)}</nav>
 <div className="sideend">{nav(11)}{nav(12)}<button className="office" onClick={()=>openOffice()}><AppWindow/><span>ورود به دفتر کار</span><ChevronLeft className="push"/></button></div></div></aside>
 <main>
 <header className="top"><div className="row crumb"><button className="icon mobile" aria-label="فهرست" onClick={()=>menu(true)}><Menu/></button><button className="icon desktop" aria-label="تغییر اندازه منو" onClick={()=>collapse(!collapsed)}><PanelRight/></button><span className="sep"/><span>مرکز توسعه · مهمان</span><ChevronLeft size={16}/><b>{sections[page]}</b></div>
 <div className="row tools"><button className="topsearch" onClick={()=>{setQuick('');popup('search')}}><Search/><span>جستجو...</span><kbd dir="ltr">Ctrl K</kbd></button><button title="تغییر ظاهر" className="icon" onClick={()=>save({...p,theme:p.theme==='light'?'night':'light'},'تغییر ظاهر')}>{p.theme==='light'?<Moon/>:<Sun/>}</button><button className="icon bell" title="اعلان‌ها" onClick={()=>popup('alerts')}><Bell/>{current.some(t=>t.status==='خطا')&&<i/>}</button><span className="sep"/><button className="avatar" onClick={()=>go(12)} title="تنظیمات مدیر">م</button></div>
 </header>
 <div className="body">
 <div className="titlebar row split"><div><div className="row"><h1>{page===0?'کنترل پروژه':sections[page]}</h1>{page===0&&<button className="vtag" onClick={()=>go(2)}>{p.name} <bdi>{fa(p.current)}</bdi><ChevronDown size={14}/></button>}</div>
 <div className="date row"><CalendarDays size={15}/>{today}{sample&&<button className="sample" onClick={()=>go(12)}>داده‌های نمونه</button>}</div></div>
 <div className="row ctas">{hasSide&&<button className="secondary" onClick={()=>popup('compare')}><GitCompareArrows/>مقایسه نسخه‌ها</button>}
 {![8,10,11].includes(page)&&<button className="primary" onClick={add}>{page===9?<Upload/>:<Plus/>}{[2,6].includes(page)?'نسخه جدید':page===9?'افزودن فایل':page===12?'کسب‌وکار جدید':page===7?'ثبت نیاز':page===5?'ثبت تست':page===0?'ثبت کار جدید':'ثبت مورد جدید'}</button>}</div></div>
 {error&&<div role="alert" className="note">{error} <button className="secondary" onClick={start}>تلاش مجدد</button></div>}
 {content()}<footer><CloudCheck size={16}/>{ready?'حافظه همین دستگاه · '+p.name:'بارگذاری محلی'}<span className="push">کسبی ۱.۵ · آزمایشی</span></footer>
 </div>
 <div className="bottom">{[0,1].map(nav)}<button className="primary" onClick={()=>popup('item')} aria-label="ثبت کار جدید"><Plus/></button>{nav(2)}<button className="nav" onClick={()=>menu(true)}><Menu/>بیشتر</button></div>
 </main>
 {modal&&<Modal wide={modal==='compare'} title={labels[modal]} close={()=>open('')}>
 {['version','item','profile','business','connection'].includes(modal)&&<Edit key={modal+id} mode={modal} id={id} p={p} suggest={suggest} save={save} err={toast}/>}
 {modal==='compare'&&<Compare p={p} refP={refP}/>}
 {modal==='spaces'&&<>{Object.entries(store).map(([k,x])=><button className="flat" key={k} onClick={()=>change(k)}><Building2/>{x.project.name}<b>{fa(x.project.current)}</b>{key===k&&<Check/>}</button>)}<button className="primary" onClick={()=>popup('business')}><Plus/>کسب‌وکار جدید</button></>}
 {modal==='alerts'&&<>{current.filter(t=>t.status==='خطا'||t.priority==='فوری'&&t.status!==states[2]).map(t=><button className="flat" key={t.id} onClick={()=>popup('item',t.id)}><TriangleAlert/>{t.title}<b>{t.sample?'نمونه':t.priority}</b></button>)}<button className="flat" onClick={()=>go(6)}><Rocket/>وضعیت انتشار APK<b>{version.apk}</b></button></>}
 {modal==='search'&&<><input autoFocus placeholder="جستجو در بخش‌ها، کارها و نسخه‌ها" value={quick} onChange={e=>setQuick(e.target.value)}/>{sections.map((s,i)=>norm(s).includes(norm(quick))?nav(i):null)}{p.versions.filter(v=>fa(v.id).includes(fa(quick))).map(v=><button key={v.id} className="flat" onClick={()=>popup('version',v.id)}><Layers3/>نسخه {fa(v.id)}</button>)}{p.items.filter(t=>norm(t.title+' '+t.notes).includes(norm(quick))).map(t=><button key={t.id} className="flat" onClick={()=>popup('item',t.id)}><ListChecks/>{t.title}</button>)}</>}
 {modal==='upload'&&<><p>نوع فایل را مشخص کنید و فایل را از دستگاه انتخاب کنید.</p><div className="actions">{groups.map(g=><button className="secondary" key={g} onClick={()=>upload(g)}><Upload/>{g}</button>)}</div></>}
 {modal==='reference'&&<><p>فقط متن و نوع مورد انتخابی به برنامهٔ این فضا اضافه می‌شود.</p>{refP.items.filter(t=>['مشترک','نیاز','امکان','پلاگین'].includes(t.type)).map(t=><button className="flat" key={t.id} onClick={()=>save({...p,items:[{...t,id:uuid(),owner:'',sample:false,date:iso(),version:p.current,status:states[3],type:t.type==='مشترک'?'مشترک':'نیاز'},...p.items]},'کپی نیاز از بناگر • '+t.title)}><Plus/>{t.title}<b>{t.type}</b></button>)}</>}
 </Modal>}
 {wait&&<div className="overlay loading"><span><RefreshCw/>{wait}</span></div>}
 {msg&&<div role="status" className="toast">{msg}</div>}
 </div>
}

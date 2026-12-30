'use client'
import React,{useState} from 'react'
import {Download,Save,GitCompareArrows} from 'lucide-react'
import {version,iso,states,types,priorities,channels,platforms,type Item,type Version,type Project,safeUrl} from '../lib/model'
import {Select,fa,date} from './ui'
import {classify} from '../lib/reference'
import {download} from '../lib/client'
export function Field({name,label,initial='',opts,area=false,type='text',required=false,wide=false,locked=false,placeholder=''}:{name:string,label:string,initial?:string,opts?:string[],area?:boolean,type?:string,required?:boolean,wide?:boolean,locked?:boolean,placeholder?:string}){
return <label className={wide||area?'full':''}>{label}{opts?<Select name={name} list={opts} initial={initial||opts[0]} label={label}/>:area?<textarea name={name} placeholder={placeholder} defaultValue={initial} maxLength={4000}/>:<input name={name} placeholder={placeholder} dir={type==='url'||type==='date'||name==='id'?'ltr':'auto'} required={required} readOnly={locked} type={type} maxLength={160} defaultValue={initial}/>}</label>}
type FormDataMap=Record<string,string>
function Form({children,save}:{children:React.ReactNode,save:(d:FormDataMap)=>void}){
return <form onSubmit={e=>{e.preventDefault();save(Object.fromEntries(Array.from(new FormData(e.currentTarget)).map(([k,v])=>[k,String(v).trim()])))}}>{children}<div className="full"><button type="submit" className="primary"><Save/>ذخیره تغییرات</button></div></form>}
export function Edit({mode,p,id,save,err,suggest}:{mode:string,p:Project,id:string,save:(p:Project,title:string,create?:boolean)=>void,err:(s:string)=>void,suggest:string}){
 const item=p.items.find(x=>x.id===id),v=p.versions.find(x=>x.id===id)||version(''),link=p.links.find(x=>x.id===id)
 const [tags,setTags]=useState<string[]>([])
 if(mode==='item')return <Form save={d=>{
 if(!d.title||!d.date)return err('عنوان و تاریخ را کامل کنید.')
 const t={...d,id:item?.id||crypto.randomUUID(),sample:false} as Item
 save({...p,items:item?p.items.map(i=>i.id===t.id?t:i):[t,...p.items]},(item?'ویرایش':'ثبت')+' «'+t.title+'» • '+t.status+' • '+t.priority+' • '+t.version)}}>
 <Field name="title" label="عنوان" required wide initial={item?.title} placeholder="عنوان کار، تغییر یا نیاز"/>
 <Field name="type" label="نوع" opts={types} initial={item?.type||suggest}/><Field name="version" label="نسخه" opts={p.versions.map(v=>v.id)} initial={item?.version||p.current}/>
 <Field name="priority" label="اولویت" opts={priorities} initial={item?.priority||'متوسط'}/><Field name="status" label="وضعیت" opts={states} initial={item?.status||states[3]}/>
 <Field name="owner" label="مسئول" initial={item?.owner}/><Field name="date" type="date" label="تاریخ برنامه (میلادی)" required initial={item?.date||iso()}/>
 <div className="full" onChange={e=>{const words=classify((e.target as unknown as HTMLTextAreaElement).value);setTags(words.map((w:any)=>({sales:'فروش',engineering:'مهندسی',production:'تولید',finance:'مالی',project:'پروژه',organization:'سازمان'} as any)[w]))}}><Field name="notes" label="شرح و نتیجه بررسی" area initial={item?.notes}/>{tags.length>0&&<small>تشخیص محلی موضوع‌ · {tags.join('، ')}</small>}</div>
 {item?.sample&&<small className="full">پس از ذخیره، این نمونه به کار ثبت‌شده تبدیل می‌شود.</small>}</Form>
 if(mode==='version')return <Form save={d=>{
 d.id=d.id.replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/٫/g,'.')
 if(!/^\d+(\.\d+){1,3}$/.test(d.id)||(!id&&p.versions.some(x=>x.id===d.id)))return err('شماره نسخه باید معتبر و یکتا باشد.')
 for(const k of ['apk','pwa'])if((d[k+'Url']&&!safeUrl(d[k+'Url']))||(d[k]==='منتشر شده'&&!d[k+'Url']))return err('برای انتشار، نشانی معتبر و بدون پارامتر لازم است.')
 const entry=d as Version
 save({...p,versions:id?p.versions.map(i=>i.id===id?entry:i):[entry,...p.versions]},'ثبت مشخصات نسخه '+d.id+' • '+d.status)}}>
 <Field name="id" label="شماره نسخه" required locked={!!id} initial={v.id} placeholder="1.4.1"/><Field name="status" label="مرحله" opts={channels} initial={v.status}/>
 <Field name="date" type="date" label="تاریخ هدف (میلادی)" initial={v.date}/><Field name="skin" label="تم‌ها" initial={v.skin}/>
 <Field name="features" label="امکانات" area initial={v.features}/><Field name="plugins" label="پلاگین‌ها" area initial={v.plugins}/>
 <Field name="pwa" label="وضعیت PWA" opts={platforms} initial={v.pwa}/><Field name="pwaUrl" label="نشانی PWA" type="url" initial={v.pwaUrl}/>
 <Field name="apk" label="وضعیت APK" opts={platforms} initial={v.apk}/><Field name="apkUrl" label="نشانی APK" type="url" initial={v.apkUrl}/>
 <Field name="notes" label="یادداشت انتشار و شواهد تست" area initial={v.notes}/></Form>
 if(mode==='connection'&&link)return <Form save={d=>{
 if(d.address&&!safeUrl(d.address))return err('نشانی باید با http یا https و بدون کلید و پارامتر باشد.')
 save({...p,links:p.links.map(x=>x.id===id?{...x,...d,at:new Date().toISOString()}:x)},id+' • '+d.status)}}>
 <p className="full">وضعیت را پس از بررسی دستگاه ثبت کنید. کلید یا رمز را در این فرم ننویسید.</p>
 <Field name="address" type="url" label="نشانی سرویس یا مخزن" initial={link.address} wide/><Field name="status" label="وضعیت ثبت‌شده" initial={link.status} opts={['نیاز به تنظیم','در تست','تأیید دستی','خطا','غیرفعال','مرجع']} wide/><Field name="notes" label="شرح بررسی" initial={link.notes} area/></Form>
 const isNew=mode==='business'
 return <Form save={d=>{if(!d.name)return err('نام کسب‌وکار لازم است.');save({...p,...d},'ثبت مشخصات '+d.name,isNew)}}><Field name="name" label="نام کسب‌وکار" initial={isNew?'':p.name} required wide/><Field name="industry" label="حوزه فعالیت" opts={['خدمات حرفه‌ای','فروش و بازرگانی','ساخت‌وساز و تولید','آموزش و محتوا','فناوری و استارتاپ','سایر']} initial={isNew?'':p.industry} wide/><Field name="goal" label="نیازها و اهداف" initial={isNew?'':p.goal} area/></Form>
}
export function spec(p:Project,v:Version){return {business:p.name,version:v,items:p.items.filter(x=>x.version===v.id)}}
export function Compare({p,refP}:{p:Project,refP:Project}){
 const all=[p,refP].flatMap(x=>x.versions.map(v=>({label:x.name+' '+v.id,...spec(x,v)})))
 const [a,A]=useState(p.name+' '+p.current),[b,B]=useState(all.find(x=>x.business===p.name&&x.version.id!==p.current&&x.version.status==='مرجع')?.label||all.at(-1)!.label)
 const list=[a,b].map(n=>all.find(x=>x.label===n)!)
 const rows=[['مرحله','status'],['تاریخ','date'],['امکانات','features'],['تم‌ها','skin'],['پلاگین‌ها','plugins'],['نسخه وب','pwa'],['اندروید','apk'],['توضیحات','notes']]
 return <><div className="compare"><GitCompareArrows/>{[a,b].map((x,i)=><Select key={i} list={all.map(t=>t.label)} value={x} onChange={i?B:A}/>)}{rows.map(([t,key])=><React.Fragment key={key}><small>{t}</small>{list.map(({version:v},i)=><span className={list[0].version[key as keyof Version]!==list[1].version[key as keyof Version]?'diff':''} key={i}>{key==='date'?date(v.date,true):v[key as keyof Version]||'—'}</span>)}</React.Fragment>)}<small>کارهای مختص نسخه</small>{list.map((x,i)=><span key={i}>{x.items.filter(t=>!list[1-i].items.some(y=>y.title===t.title)).map(t=>t.title).join('، ')||'—'}</span>)}</div><button className="primary" onClick={()=>download('comparison.json',list)}><Download/>خروجی مقایسه</button></>
}

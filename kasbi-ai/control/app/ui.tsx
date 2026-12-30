'use client'
import React,{useState} from 'react'
import {ChevronDown, Layers3, LoaderCircle, FlaskConical,Bug, CircleCheckBig, ListChecks, type LucideIcon, X} from 'lucide-react'
import {states,type Item,iso} from '../lib/model'
export const fa=(x:any)=>String(x).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[+d])
export const date=(v:any,year=false)=>v?new Date(v).toLocaleDateString('fa-IR',{day:'numeric',month:'short',year:year?'numeric':undefined}):'—'
export const colors=['#639ffa','#b394ff','#37c7ab','#ffac54','#fa737d']
export const icons=[LoaderCircle,FlaskConical,CircleCheckBig,ListChecks,Bug]
export function Mark({color,children}:{color:string,children:React.ReactNode}){return <span className="badge" style={{color,background:'color-mix(in srgb,'+color+' 12%,transparent)'}}>{children}</span>}
export function Status({value}:{value:string}){const idx=states.indexOf(value);return <Mark color={colors[idx]||'var(--accent)'}><i className="dot"/>{value}</Mark>}
export function Select({list,value,onChange,name,label,initial}:{list:string[],value?:string,onChange?:(v:string)=>void,name?:string,label?:string,initial?:string}){
return <span className="select"><select name={name} defaultValue={initial} aria-label={label||name||list[0]} value={value} onChange={e=>onChange?.(e.target.value)}>{list.map(x=><option value={x} key={x}>{fa(x)}</option>)}</select><ChevronDown size={16}/></span>}
export function Modal({title,close,children,wide=false}:{title:string,close:()=>void,children:React.ReactNode,wide?:boolean}){
return <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><section role="dialog" aria-modal aria-label={title} className={'modal panel '+(wide?'wide':'')}><div className="row split"><h2>{title}</h2><button className="icon" aria-label="بستن" onClick={close}><X/></button></div>{children}</section></div>}
function path(values:number[],max:number,w:number,h:number){
 const points=values.map((v,i)=>[i*w/(values.length-1),h-(v/max*h)])
 return points.reduce((s,[x,y],i)=>{if(!i)return 'M0 '+y;let [a,b]=points[i-1],m=(x-a)*.48;return s+' C'+(a+m)+' '+b+' '+(x-m)+' '+y+' '+x+' '+y},'')
}
const counts=(items:Item[],days:number)=>Array.from({length:7},(_,i)=>items.filter(t=>t.date>=iso(-(7-i)*days+1)&&t.date<=iso(-(6-i)*days)).length)
export function Kpis({data,filter}:{data:Item[],filter:(v:string)=>void}){
return <div className="kpis">{[-1,0,1,4].map((n,i)=>{
 const C:LucideIcon=icons[n]||Layers3,c=colors[n]||'var(--accent)',list=n===-1?data:data.filter(x=>x.status===states[n]),vs=counts(list,4),d=path(vs,Math.max(...vs,1),108,32)
 return <button className="panel kpi" key={i} style={{'--tone':c} as React.CSSProperties} onClick={()=>filter(states[n]||'')}><div className="row"><span className="tile"><C size={21}/></span>{['کل کارها','در حال انجام','در حال تست','خطاهای باز'][i]}</div><div className="row split"><strong>{fa(list.length)}</strong><svg viewBox="-2 -3 112 43" aria-label="توزیع ۲۸ روز اخیر" role="img"><defs><linearGradient id={'g'+i} x2="0" y2="1"><stop stopColor={c} stopOpacity=".33"/><stop offset="1" stopColor={c} stopOpacity="0"/></linearGradient></defs><path d={d+'V40H0Z'} fill={'url(#g'+i+')'}/><path d={d} stroke={c} strokeWidth="2.3" fill="none" strokeLinecap="round"/></svg></div></button>})}</div>}
export function Trend({data}:{data:Item[]}){
 const [range,set]=useState('۲۸ روز اخیر'), [hover,see]=useState(-1),days=range==='۲۸ روز اخیر'?4:range==='۱۴ روز اخیر'?2:1
 const a=counts(data,days),b=counts(data.filter(x=>x.status===states[2]),days),max=Math.max(4,Math.ceil(Math.max(...a)/4)*4)
 const dates=a.map((_,i)=>date(iso(-(6-i)*days)))
 return <section className="panel chart"><div className="row split"><h2>روند فعالیت‌ها</h2><Select list={['۷ روز اخیر','۱۴ روز اخیر','۲۸ روز اخیر']} value={range} onChange={set}/></div>
 <div className="legend row"><span><i style={{background:'var(--accent)'}}/>کل کارها</span><span><i style={{background:colors[1]}}/>انجام شده</span></div>
 <div className="plot" dir="ltr" onPointerLeave={()=>see(-1)}>{[0,1,2,3,4].map(n=><div key={n} className="gridline" style={{top:n*25+'%'}}><span>{fa(max-max*n/4)}</span></div>)}
 <svg viewBox="0 0 600 170" preserveAspectRatio="none">{[a,b].map((vals,i)=>{const d=path(vals,max,600,170),c=i?colors[1]:'var(--accent)';return <g key={i}><defs><linearGradient id={'area'+i} x2="0" y2="1"><stop stopColor={c} stopOpacity=".28"/><stop offset="1" stopColor={c} stopOpacity=".015"/></linearGradient></defs><path d={d+'V170H0Z'} fill={'url(#area'+i+')'}/><path d={d} fill="none" stroke={c} strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round"/></g>})}</svg>
 {a.map((v,i)=><React.Fragment key={i}><button className="hit" style={{left:i*100/6+'%'}} onPointerEnter={()=>see(i)} onClick={()=>see(i)} onFocus={()=>see(i)} aria-label={dates[i]+'، '+fa(v)+' کار'}><span>{dates[i]}</span></button>{[v,b[i]].map((n,j)=><i className={'spot '+(hover===i?'on':'')} key={j} style={{left:i*100/6+'%',bottom:n/max*100+'%',color:j?colors[1]:'var(--accent)'}}/>)}</React.Fragment>)}
 {hover>=0&&<div className="tooltip" dir="rtl" style={{left:Math.min(79,Math.max(21,hover*100/6))+'%'}}>{fa(days)} روز تا {dates[hover]}<br/>{fa(a[hover])} کار · {fa(b[hover])} انجام شده</div>}</div></section>
}
export function Ring({data,filter}:{data:Item[],filter:(v:string)=>void}){
 let offset=0
 const list=[2,0,1,3,4].map(n=>{const amount=data.filter(x=>x.status===states[n]).length,pc=amount/(data.length||1)*100,start=offset;offset+=pc;return {n,amount,pc,start}})
 return <section className="panel ring"><h2>وضعیت کارها</h2><div className="ringbody"><div className="donut"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="58" fill="none" stroke="var(--line)" strokeWidth="14"/>{list.map(({n,pc,start})=>pc>0&&<circle key={n} pathLength="100" cx="70" cy="70" r="58" fill="none" stroke={colors[n]} strokeWidth="14" strokeDasharray={Math.max(.35,pc-1.05)+' 100'} strokeDashoffset={-start} transform="rotate(-90 70 70)"/>)}</svg><div><strong>{fa(Math.round(list[0].pc))}٪</strong><small>پیشرفت</small></div></div>
 <div className="ringlist">{list.map(({n,amount})=><button key={n} onClick={()=>filter(states[n])}><i className="dot" style={{background:colors[n]}}/>{states[n]}<b>{fa(amount)}</b></button>)}</div></div></section>
}

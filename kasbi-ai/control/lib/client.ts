import {schema,type Project} from './model'
import {TYPES} from './reference'
import {inspect,createArchive} from './archive'
export type RecordSet={project:Project,rev:number,saved:number}
export type Store=Record<string,RecordSet>
export const chunk=8*1024*1024
import {api,scope,officeKey} from './local'
export {api}
export function download(name:string,data:any){
 const url=URL.createObjectURL(data instanceof Blob?data:new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),40000)
}
export function office(key:string,p:Project,target='',theme=''){
 localStorage.setItem('kasbi.focus',key)
 localStorage.setItem(scope(key)+'kasbi.launch',JSON.stringify({name:p.name,industry:p.industry,goal:p.goal,target,theme,flows:Object.values(TYPES)}))
 location.assign('./index.html')
}
export async function send(space:string,file:Blob){
 if(file.size===0)throw Error('فایل خالی است.')
 const id=crypto.randomUUID()
 for(let n=0;n*chunk<file.size;n++)await api(space,file.slice(n*chunk,(n+1)*chunk),'&file='+id+'&part='+n)
 return id
}
export async function receive(space:string,file:Project['files'][number]){
 const parts=[]
 for(let n=0;n*chunk<file.size;n++)parts.push(await api(space,null,'&file='+file.id+'&part='+n))
 const blob=new Blob(parts,{type:'application/octet-stream'})
 if(blob.size!==file.size)throw Error('فایل ناقص است.')
 return blob
}
export function localData(key:string){
 const prefix=scope(key),result:Record<string,string>={}
 for(const k of Object.keys(localStorage))if(k.startsWith(prefix)&&officeKey(k.slice(prefix.length)))result[k.slice(prefix.length)]=localStorage.getItem(k)!
 return result
}
export async function archive(key:string,project:Project){
 const files=[]
 for(const f of project.files)files.push({store:'files',id:f.id,blob:await receive(key,f)})
 return createArchive({format:'kasbi-1.4',key,project,office:localData(key)},files)
}
export async function importArchive(blob:Blob,key:string){
 const {backup,records}=await inspect(blob,true)
 if(backup.format!=='kasbi-1.4'||backup.key!==key)throw Error('این پشتیبان متعلق به فضای فعال نیست.')
 const p=schema.parse(backup.project)
 for(const [k,v] of Object.entries(backup.office)){
 if(!officeKey(k)||typeof v!=='string')throw Error('اطلاعات دستگاه معتبر نیست.')
 }
 if(!Object.keys(backup.office).some(k=>k.startsWith('kasbi-ai.workspace.v1')) && Object.keys(localData(key)).some(k=>k.startsWith('kasbi-ai.workspace.v1')))throw Error('این آرشیو دفتر کار ندارد. یک آرشیو کامل انتخاب کنید.')
 if(!confirm('بازیابی «'+p.name+'» جایگزین اطلاعات توسعه و دفتر این دستگاه می‌شود. ادامه می‌دهید؟'))return
 for(const file of p.files){
 const entry=records.find((r:any)=>r.id===file.id)
 if(!entry||entry.size!==file.size)throw Error('فهرست فایل‌ها کامل نیست.')
 file.id=await send(key,entry.blob)
 }
 return {project:p,local:backup.office}
}
export function replaceLocal(key:string,data:Record<string,string>){
 const prev=localData(key),prefix=scope(key)
 function apply(d:Record<string,string>){
 Object.keys(localData(key)).forEach(k=>localStorage.removeItem(prefix+k))
 Object.entries(d).forEach(([k,v])=>localStorage.setItem(prefix+k,v))}
 try{apply(data)}catch{apply(prev);throw Error('حافظه دستگاه کافی نیست.')}
}

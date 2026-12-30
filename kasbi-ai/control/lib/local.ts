// Access stays local to the current browser profile. Project and file writes are transactional.
let pending:Promise<IDBDatabase>|null=null
function db(){
 if(!pending)pending=new Promise<IDBDatabase>((resolve,reject)=>{
  const r=indexedDB.open('kasbi-control-guest',1)
  r.onupgradeneeded=()=>{r.result.createObjectStore('projects',{keyPath:'space'});r.result.createObjectStore('parts')}
  r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();pending=null};resolve(r.result)}
  r.onerror=()=>{pending=null;reject(r.error)}
 })
 return pending
}
export async function api(space='',body?:any,query=''):Promise<any>{
 const database=await db()
 return new Promise((ok,fail)=>{
 const name=query?'parts':'projects'
 const tx=database.transaction(name,body?'readwrite':'readonly')
 const storage=tx.objectStore(name)
 let result:any,reason=''
 tx.oncomplete=()=>ok(result)
 tx.onabort=()=>fail(Error(reason||'ذخیره روی دستگاه انجام نشد. فضای آزاد مرورگر را بررسی کنید.'))
 if(query){
  const key=space+':'+query
  if(body){storage.add(body,key);result=true}
  else {const req=storage.get(key);req.onsuccess=()=>{if(!req.result){reason='فایل در این دستگاه پیدا نشد.';tx.abort()}else result=req.result}}
  return
 }
 if(!space){const r=storage.getAll();r.onsuccess=()=>{result=r.result};return}
 const req=storage.get(space)
 req.onsuccess=()=>{
  const prev=req.result
  if(!body){result=prev;return}
  if((prev?.rev||0)!==body.rev){reason='داده‌ها در پنجره دیگری تغییر کرده‌اند. صفحه را تازه کنید.';tx.abort();return}
  if(body.backup){result={saved:Date.now()};storage.put({...prev,...result,snapshot:prev.data});return}
  const data=JSON.stringify(body.data)
  const row={space,data,rev:body.rev+1,saved:prev?.saved||Date.now(),snapshot:prev?.snapshot||data}
  storage.put(row);result={rev:row.rev,saved:row.saved}
 }
 })
}
export const scope=(key:string)=>key==='kasbi'?'':'k14.'+key+'.'
export const officeKey=(k:string)=>/^(kasbi-ai\.(workspace|onboarding|theme|buttons|ink-tone|ink-view|studio)\.v1(\.[\w-]+)?|kasbi-ai\.workspace-registry\.v2|last\.[\w-]+|auto)$/.test(k)

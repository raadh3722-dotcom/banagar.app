// Adapted from raadh3722-dotcom/banagar.app bn-backup17.js 1ecf0f6607200558bcd3fa094f377fba7df9b5d2
const CHUNK=4*1024*1024, INTERVAL=48*60*60*1000, MAX_META=64*1024*1024;
const magic=new TextEncoder().encode('BNBACKUP1\n'), HEAD=magic.length+4+32, enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true});
const fail=m=>{throw Error(m)}, sha=async x=>new Uint8Array(await crypto.subtle.digest('SHA-256',x)), hex=x=>Array.from(x,n=>n.toString(16).padStart(2,'0')).join(''), digest=async b=>hex(await sha(await b.arrayBuffer()));
const due=(last,now=Date.now())=>!last||now-last>=INTERVAL;
function safe(v,depth=0){if(depth>70)fail('ساختار بکاپ نامعتبر است');if(v&&typeof v==='object')for(const k of Object.keys(v)){if(['__proto__','prototype','constructor'].includes(k))fail('کلید نامعتبر در بکاپ');safe(v[k],depth+1)}}
const idOK=x=>['string','number'].includes(typeof x)&&String(x).length>0&&String(x).length<=300&&(typeof x!=='number'||Number.isSafeInteger(x));
const storeOK=x=>x==='files'||x==='imgs';
const hashes=async b=>{const out=[];for(let off=0;off<b.size;off+=CHUNK)out.push(await digest(b.slice(off,off+CHUNK)));return out};
async function createArchive(backup,records){
 const entries=[],parts=[],seen=new Set();safe(backup);
 for(const r of records){const key=r.store+':'+String(r.id);if(!storeOK(r.store)||!idOK(r.id)||seen.has(key)||!(r.blob instanceof Blob)||!r.blob.size)fail('اصل پیوست نامعتبر است');seen.add(key);entries.push({store:r.store,id:r.id,mime:r.blob.type,size:r.blob.size,hashes:await hashes(r.blob)});parts.push(r.blob)}
 const m=enc.encode(JSON.stringify({schema:1,backup,entries}));if(m.length>MAX_META)fail('فهرست اطلاعات بکاپ بسیار بزرگ است؛ فایل‌های پیوست محدودیت حجم ندارند.');
 const h=new Uint8Array(HEAD);h.set(magic);new DataView(h.buffer).setUint32(magic.length,m.length,true);h.set(await sha(m),magic.length+4);
 return new Blob([h,m,...parts],{type:'application/octet-stream'});
}
async function inspect(blob,verify=true){
 if(!(blob instanceof Blob)||blob.size<HEAD)fail('فایل پشتیبان نامعتبر است');
 const h=new Uint8Array(await blob.slice(0,HEAD).arrayBuffer());
 if(!magic.every((x,i)=>h[i]===x))fail('قالب بکاپ نامعتبر است');
 const n=new DataView(h.buffer).getUint32(magic.length,true);
 if(!n||n>MAX_META||HEAD+n>blob.size)fail('فهرست بکاپ ناقص است');
 const bytes=await blob.slice(HEAD,HEAD+n).arrayBuffer(), fingerprint=hex(await sha(bytes));
 if(fingerprint!==hex(h.slice(magic.length+4)))fail('هش فهرست بکاپ مطابقت ندارد');
 const m=JSON.parse(dec.decode(bytes));safe(m);
 if(m.schema!==1||!m.backup||!Array.isArray(m.entries))fail('ساختار بکاپ نامعتبر است');
 let off=HEAD+n;const seen=new Set(),records=[];
 for(const e of m.entries){const key=e.store+':'+String(e.id);if(!storeOK(e.store)||!idOK(e.id)||seen.has(key)||typeof e.mime!=='string'||e.mime.length>200||!Number.isSafeInteger(e.size)||e.size<=0||e.size>blob.size-off||!Array.isArray(e.hashes)||e.hashes.length!==Math.ceil(e.size/CHUNK)||!e.hashes.every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)))fail('فهرست پیوست نامعتبر است');seen.add(key);const b=blob.slice(off,off+e.size,e.mime);off+=e.size;if(verify&&(await hashes(b)).some((x,i)=>x!==e.hashes[i]))fail('اصل پیوست آسیب دیده: '+String(e.id));records.push({...e,blob:b})}
 if(off!==blob.size)fail('اندازه بکاپ مطابقت ندارد');return {backup:m.backup,records,fingerprint,size:blob.size};
}

export {createArchive,inspect,due};

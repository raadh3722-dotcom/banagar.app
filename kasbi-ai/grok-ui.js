'use strict';
const GrokUI=(()=>{
 const G=window.KasbiGrok, greeting='سلام، من کسبی هستم، دستیار هوشمند شما. در آشنایی با برنامه و امکاناتش چطور می‌تونم کمکتون کنم؟';
 let scope=null,mode='owner',socket=null,connected=false,ready=false,busy=false,log=[],current='',status='آماده اتصال؛ توکن موقت لازم است.',calls=[],roundDone=false,proposal=null,file=null,profile={notes:[],commands:[],catalog:{}},capture=null,audio=null,sources=new Set(),soundAt=0,sessionTimer=null,turnTimer=null,callIds=new Set(),closing=false,awaitingCommit=false,connecting=false,startingCapture=false,epoch=0;
 const el=id=>document.getElementById(id);
 const storeKey=()=>settingsKey('kasbi-ai.grok-profile.v1');
 function load(){if(scope!==activeKey()){shutdown();scope=activeKey();mode='owner';log=[];file=null;proposal=null;const raw=read(storeKey(),{});profile={notes:Array.isArray(raw.notes)?raw.notes.filter(x=>x&&typeof x.title==='string'&&typeof x.text==='string').slice(0,100):[],commands:Array.isArray(raw.commands)?raw.commands.filter(x=>x&&typeof x.phrase==='string'&&typeof x.target==='string'&&['open','draft'].includes(x.kind)).slice(0,50):[],catalog:raw.catalog&&typeof raw.catalog==='object'&&!Array.isArray(raw.catalog)?raw.catalog:{}};status='آماده اتصال؛ توکن موقت لازم است.'}}
 function save(){try{officeStore.setItem(storeKey(),JSON.stringify(profile));return true}catch{toast('فضای ذخیره‌سازی کافی نیست.');return false}}
 const modules=()=>O.modules.filter(m=>G.enabled(state,O,m.id));
 const allowedPages=['home','daily','org','flows','brand','insights','knowledge','plugins','voice','goals15','agent15','hub15','launch','plans','spaces'];
 const addLog=(role,text)=>{if(text){log.push({role,text:String(text).slice(0,8000)});if(log.length>80)log.shift();paintLog()}};
 function paintLog(){const node=el('grok-log');if(!node)return;node.innerHTML='<div class="grok-message agent"><b>کسبی</b><p>'+esc(greeting)+'</p></div>'+log.map(m=>'<div class="grok-message '+(m.role==='user'?'user':'agent')+'"><b>'+ (m.role==='user'?'شما':'کسبی')+'</b><p>'+esc(m.text)+'</p></div>').join('')+(current?'<div class="grok-message agent"><b>کسبی</b><p>'+esc(current)+'</p></div>':'');node.scrollTop=node.scrollHeight}
 function paint(){const s=el('grok-status');if(s)s.textContent=status;const badge=el('grok-badge');if(badge){badge.textContent=ready?'متصل به Grok':connected?'در حال پیکربندی':'قطع';badge.dataset.state=ready?'on':'off'}
 for(const [id,disabled] of [['grok-connect',!!socket||connecting],['grok-disconnect',!socket&&!connecting],['grok-send',!ready||busy||!!capture||awaitingCommit],['grok-start',!ready||busy||!!capture||awaitingCommit||startingCapture],['grok-stop',!capture],['grok-file-send',!ready||busy||!!capture||!file],['grok-hello',!ready||busy||!!capture]])if(el(id))el(id).disabled=disabled;
 if(el('grok-mode'))el('grok-mode').disabled=!!socket||connecting;
 paintLog();paintCalls();paintProposal()}
 function setStatus(s){status=s;paint()}
 function safeSend(event){if(!socket||socket.readyState!==WebSocket.OPEN)return false;try{socket.send(JSON.stringify(event));return true}catch{return false}}
 function textTurn(text){if(!ready||busy||capture||awaitingCommit)return false;const msg=G.clean(text,30000);if(!msg)return false;busy=true;roundDone=false;callIds.clear();addLog('user',msg.length>1500?msg.slice(0,1500)+'…':msg);safeSend({type:'conversation.item.create',item:{type:'message',role:'user',content:[{type:'input_text',text:msg}]}});safeSend({type:'response.create'});armTurn();setStatus('در انتظار پاسخ…');return true}
 function armTurn(){clearTimeout(turnTimer);turnTimer=setTimeout(()=>{if(busy){shutdown();setStatus('پاسخ به‌موقع دریافت نشد؛ اتصال بسته شد.')}},90000)}
 function shutdown(){epoch++;connecting=false;startingCapture=false;closing=true;clearTimeout(sessionTimer);clearTimeout(turnTimer);if(capture)stopCapture(false);const w=socket;socket=null;try{w?.close()}catch{}connected=false;ready=false;busy=false;awaitingCommit=false;for(const s of sources)try{s.stop()}catch{}sources.clear();try{audio?.close()}catch{}audio=null;soundAt=0;calls=[];roundDone=false;callIds.clear();if(current){addLog('agent',current);current=''}closing=false}
 function sync(){if(commandPopup!=='grok'){if(socket||capture||connecting||startingCapture)shutdown();proposal=null;file=null;return}load()}
 async function connect(){
  if(socket||connecting)return;
  const field=el('grok-token'),token=field?.value.trim()||'';
  if(!G.tokenOK(token)){setStatus('توکن موقت معتبر وارد کنید (نه کلید اصلی API).');return}
  if(!el('grok-consent')?.checked){setStatus('برای شروع، ارسال صوت و متن به Grok را تأیید کنید.');return}
  mode=el('grok-mode').value;field.value='';connecting=true;const ticket=epoch;setStatus('در حال آماده‌سازی اتصال…');
  try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){audio=new AC();await audio.resume()}}catch{audio=null}
  if(ticket!==epoch)return;connecting=false;if(commandPopup!=='grok'){shutdown();return}
  let w;try{w=new WebSocket(G.URL,['xai-client-secret.'+token])}catch{shutdown();setStatus('برقراری WebSocket ممکن نشد.');return}
  socket=w;setStatus('در حال اتصال به ایجنت اختصاصی…');
  sessionTimer=setTimeout(()=>{if(socket===w&&!ready){shutdown();setStatus('ایجنت پاسخ اتصال نداد. توکن و اجازه دسترسی ایجنت را بررسی کنید.')}},15000);
  w.onopen=()=>{if(socket!==w)return;connected=true;setStatus('اتصال برقرار شد؛ در انتظار تأیید تنظیمات ایجنت…');safeSend({type:'session.update',session:G.session(mode,modules().map(m=>m.id),profile.commands)})};
  w.onmessage=e=>{if(socket!==w||typeof e.data!=='string')return;try{handle(JSON.parse(e.data))}catch{setStatus('پیام نامعتبر از سرویس دریافت شد.')}};
  w.onerror=()=>{if(socket===w){shutdown();setStatus('اتصال Grok ناموفق بود. توکن تازه، دسترسی agent_id و شبکه را بررسی کنید.')}};
  w.onclose=e=>{if(socket===w){shutdown();setStatus('اتصال پایان یافت ('+e.code+'). برای گفتگوی تازه توکن موقت جدید بگیرید.')}};
 }
 function play(b64){if(!audio||audio.state==='closed'||typeof b64!=='string'||b64.length>1000000||capture)return;try{const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0)),n=Math.floor(bytes.length/2),data=new DataView(bytes.buffer);if(n===0)return;const b=audio.createBuffer(1,n,G.RATE),out=b.getChannelData(0);for(let i=0;i<n;i++)out[i]=data.getInt16(i*2,true)/32768;const src=audio.createBufferSource();src.buffer=b;src.connect(audio.destination);soundAt=Math.max(audio.currentTime+.025,soundAt);sources.add(src);src.onended=()=>sources.delete(src);src.start(soundAt);soundAt+=b.duration}catch{}}
 function stopSound(){for(const src of sources)try{src.stop()}catch{}sources.clear();soundAt=audio?.currentTime||0}
 function handle(e){
  if(e.type==='session.updated'){clearTimeout(sessionTimer);ready=true;setStatus('ایجنت آماده است؛ صحبت کنید یا پیام بنویسید.');sessionTimer=setTimeout(()=>{shutdown();setStatus('جلسه پس از ۲۰ دقیقه بسته شد. برای ادامه توکن تازه بگیرید.')},20*60*1000);return}
  if(e.type==='error'){shutdown();setStatus('سرویس Grok خطا برگرداند. دسترسی ایجنت، توکن و تنظیمات را بررسی کنید.');return}
  if(e.type==='input_audio_buffer.committed'&&awaitingCommit){awaitingCommit=false;safeSend({type:'response.create'});armTurn();return}
  if(['response.output_audio.delta','response.audio.delta'].includes(e.type)){play(e.delta);return}
  if(['response.output_audio_transcript.delta','response.audio_transcript.delta','response.output_text.delta','response.text.delta'].includes(e.type)){current=(current+String(e.delta||'')).slice(0,8000);paintLog();return}
  if(e.type==='conversation.item.input_audio_transcription.completed'&&e.transcript){addLog('user',G.clean(e.transcript,2000));return}
  if(e.type==='response.function_call_arguments.done'){
   const id=G.clean(e.call_id,150),name=G.clean(e.name,80);if(!id||callIds.has(id))return;callIds.add(id);if(calls.length>=12){shutdown();setStatus('تعداد درخواست ابزار بیش از حد بود؛ اتصال متوقف شد.');return}
   let args={};try{args=JSON.parse(e.arguments||'{}');if(!args||typeof args!=='object'||Array.isArray(args))args={}}catch{}
   calls.push({id,name,args,resolved:false,result:null});setStatus('ایجنت درخواست ابزار دارد؛ نتیجه فقط با تأیید شما ارسال می‌شود.');return
  }
  if(e.type==='response.done'){
   clearTimeout(turnTimer);if(current){addLog('agent',current);current=''}
   roundDone=true;if(calls.length){setStatus('درخواست ابزارها را بررسی کنید.');flushCalls()}
   else{busy=false;setStatus('آماده فرمان بعدی.')} 
  }
 }
 function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=4096)s+=String.fromCharCode(...bytes.subarray(i,i+4096));return btoa(s)}
 async function startCapture(){
  if(!ready||busy||capture||awaitingCommit||startingCapture)return;
  stopSound();if(!navigator.mediaDevices?.getUserMedia||!audio?.audioWorklet){setStatus('ضبط صوت در این مرورگر در دسترس نیست؛ پیام متنی بفرستید.');return}
  let stream=null;const w=socket;startingCapture=true;paint();try{
   await audio.resume();await audio.audioWorklet.addModule('./grok-pcm.js');
   stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
   if(socket!==w||!ready||commandPopup!=='grok'){stream.getTracks().forEach(t=>t.stop());return}startingCapture=false;
   const node=new AudioWorkletNode(audio,'kasbi-pcm'),source=audio.createMediaStreamSource(stream),gain=audio.createGain();gain.gain.value=0;source.connect(node);node.connect(gain);gain.connect(audio.destination);
   const item={stream,node,source,gain,frames:0,timer:null};capture=item;safeSend({type:'input_audio_buffer.clear'});
   node.port.onmessage=e=>{if(capture!==item||!ready)return;const pcm=G.generatePCM(e.data,audio.sampleRate);if(!pcm.length)return;if(socket.bufferedAmount>1e6){stopCapture(false);setStatus('شبکه کند است؛ ضبط لغو شد.');return}if(safeSend({type:'input_audio_buffer.append',audio:b64(pcm)}))item.frames+=pcm.length/2};
   item.timer=setTimeout(()=>stopCapture(true),60000);setStatus('در حال شنیدن و ارسال صوت به Grok؛ برای پایان «ارسال صوت» را بزنید.')
  }catch{stream?.getTracks().forEach(t=>t.stop());if(socket!==w)return;startingCapture=false;setStatus('میکروفون در دسترس نیست یا اجازه داده نشد.')}
 }
 function stopCapture(submit){
  const c=capture;if(!c)return;capture=null;clearTimeout(c.timer);c.node.port.onmessage=null;try{c.source.disconnect();c.node.disconnect();c.gain.disconnect()}catch{}c.stream.getTracks().forEach(t=>t.stop());
  if(submit&&c.frames>=G.RATE*.15&&ready){busy=true;awaitingCommit=true;roundDone=false;callIds.clear();safeSend({type:'input_audio_buffer.commit'});armTurn();setStatus('صوت ارسال شد؛ در انتظار پاسخ…')}
  else{safeSend({type:'input_audio_buffer.clear'});if(!closing)setStatus('ضبط متوقف شد؛ صوت کافی نبود یا لغو شد.')}
 }
 function markup(){
  load();const ownerOnly=mode==='public'?' hidden':'';const opts=modules().map(m=>'<option value="'+esc(m.id)+'">'+esc(m.name)+'</option>').join('');
  return '<div class="grok-hero"><span class="assistant-orb">'+glyph('voice')+'</span><div><h3>کسبی · دستیار شخصی</h3><span>Grok Voice Agent</span><p id="grok-badge" class="grok-badge">قطع</p></div></div><p class="grok-status" id="grok-status" role="status">'+esc(status)+'</p><details class="grok-settings" '+(!connected?'open':'')+'><summary>اتصال خصوصی و حالت کار</summary><label>حالت گفتگو<select id="grok-mode"><option value="owner" '+(mode==='owner'?'selected':'')+'>دستیار شخصی مدیر</option><option value="public" '+(mode==='public'?'selected':'')+'>پیش‌نمایش معرفی عمومی (فقط محصولات تأییدشده)</option></select></label><p class="grok-help">ایجنت: <code dir="ltr">'+G.AGENT+'</code></p><label>توکن کوتاه‌مدت Grok<input id="grok-token" type="password" maxlength="4096" autocomplete="off" placeholder="xai-realtime-client-secret-…"></label><label class="assistant-check"><input id="grok-consent" type="checkbox">متن و صوت این گفتگو برای پردازش به Grok ارسال شود. اطلاعات شرکت فقط با تأیید جداگانه ارسال گردد.</label><div class="grok-actions"><button class="primary" id="grok-connect" data-grok="connect">اتصال ایجنت</button><button class="ghost" id="grok-disconnect" data-grok="disconnect">قطع اتصال</button></div><p class="grok-help">کلید اصلی API را در اپ وارد نکنید. توکن موقت با ابزار ویندوز ساخته می‌شود؛ در حافظه همین جلسه می‌ماند. میزان مصرف به حساب Grok شما تعلق دارد.</p><div class="grok-actions"><a class="ghost" href="./Kasbi-Grok-Token.ps1" download>ابزار ساخت توکن ویندوز</a><a href="https://console.x.ai/" target="_blank" rel="noopener noreferrer">پنل Grok</a></div></details><div class="grok-log" id="grok-log" role="log" aria-live="polite"></div><div class="grok-actions"><button class="primary" id="grok-start" data-grok="start">'+glyph('voice')+' شروع صحبت</button><button class="ghost" id="grok-stop" data-grok="stop">ارسال صوت</button><button class="ghost" id="grok-hello" data-grok="hello">شروع معرفی</button></div><form id="grok-form"><label>فرمان متنی یا دستور شخصی<textarea id="grok-input" rows="2" maxlength="3000" placeholder="مثلاً برای مشتری یک پیش‌فاکتور آماده کن"></textarea></label><div class="grok-actions"><button class="primary" type="submit" id="grok-send">ارسال به Grok</button><button type="button" class="ghost" data-grok="local-command">اجرای فرمان محلی</button></div></form><div id="grok-calls"></div><div id="grok-proposal"></div><details class="grok-settings"'+ownerOnly+'><summary>آموزش دستیار و فرمان‌های شخصی</summary><p class="grok-help">دانش و فرمان‌ها محلی و مخصوص همین کسب‌وکارند؛ برای اشتراک، هر بار تأیید می‌خواهند. این بخش آموزش مدل Grok نیست.</p><label>عنوان دانسته<input id="grok-note-title" maxlength="100"></label><label>متن دانسته<textarea id="grok-note" rows="3" maxlength="5000"></textarea></label><button class="ghost" data-grok="save-note">ثبت دانسته</button><div id="grok-notes"></div><hr><label>عبارت فرمان<input id="grok-command" maxlength="100" placeholder="مثلاً دفتر مشتریان من"></label><label>عملکرد<select id="grok-command-kind"><option value="open">باز کردن بخش</option><option value="draft">پیش‌نویس رکورد</option></select></label><label>ماژول<select id="grok-command-target">'+opts+'</select></label><button class="ghost" data-grok="save-command">افزودن فرمان</button><div id="grok-commands"></div></details><details class="grok-settings"'+ownerOnly+'><summary>ورودی و خروجی فایل</summary><label>فایل متنی، CSV، JSON یا Markdown (حداکثر ۶۴ کیلوبایت)<input id="grok-file" type="file" accept=".txt,.json,.csv,.md"></label><p class="grok-help" id="grok-file-label">'+esc(file?file.name:'فایل انتخاب نشده است.')+'</p><div class="grok-actions"><button class="ghost" data-grok="file-note">ذخیره در دانش محلی</button><button class="ghost" id="grok-file-send" data-grok="file-send">ارسال فایل انتخابی به Grok</button><button class="ghost" data-grok="export">دریافت گفتگو</button></div></details><details class="grok-settings"'+ownerOnly+'><summary>گالری تأییدشده برای معرفی عمومی</summary><p class="grok-help">فقط عنوان، توضیح عمومی نوشته‌شده و در صورت انتخاب، قیمت ثبت‌شده خودتان قابل معرفی است. این حالت پیش‌نمایش است، نه وب‌چت عمومی یا ارائه دسترسی به مشتریان.</p><div id="grok-catalog"></div></details><div class="grok-actions"><button class="ghost" data-command="assistant">دستیار محلی بدون اینترنت</button><button class="ghost" data-grok="handoff">ارجاع به انسان</button></div>';
 }
 function paintProfile(){
  if(el('grok-notes'))el('grok-notes').innerHTML=profile.notes.map((r,i)=>'<div class="grok-mini"><span>'+esc(r.title)+'</span><button class="ghost small" data-grok-remove-note="'+i+'">حذف</button></div>').join('')||'<p class="grok-help">هنوز دانسته‌ای ثبت نشده است.</p>';
  if(el('grok-commands'))el('grok-commands').innerHTML=profile.commands.map((r,i)=>'<div class="grok-mini"><span>'+esc(r.phrase)+' · '+esc(O.byId[r.target]?.name||r.target)+'</span><button class="ghost small" data-grok-remove-command="'+i+'">حذف</button></div>').join('');
  if(el('grok-catalog'))el('grok-catalog').innerHTML=G.records(state,O,'products').slice(0,100).map(r=>{const a=Object.hasOwn(profile.catalog,r.id)?profile.catalog[r.id]:{};return '<div class="grok-catalog-row" data-grok-product="'+esc(r.id)+'"><b>'+esc(r.title)+'</b><label>توضیح عمومی<textarea maxlength="1200" data-grok-public-desc rows="2">'+esc(a?.description||'')+'</textarea></label><label class="assistant-check"><input type="checkbox" data-grok-public-enabled '+(a?.enabled?'checked':'')+'>اجازه معرفی عمومی</label><label class="assistant-check"><input type="checkbox" data-grok-public-price '+(a?.price?'checked':'')+'>اجازه معرفی قیمت ثبت‌شده</label><button class="ghost small" data-grok-catalog-save="'+esc(r.id)+'">ذخیره انتخاب</button></div>'}).join('')||'<p class="grok-help">ابتدا محصولات را در گالری ثبت کنید.</p>';
 }
 function bind(){
  if(!el('grok-form'))return;load();el('grok-mode').onchange=e=>{if(socket)return;mode=e.target.value;log=[];current='';proposal=null;file=null;renderDialogs(false)};el('grok-form').onsubmit=e=>{e.preventDefault();const input=el('grok-input');if(textTurn(input.value))input.value=''};
  el('grok-file').onchange=async e=>{const f=e.target.files?.[0],key=scope;if(!f)return;if(f.size>65536||!/[.](txt|csv|json|md)$/i.test(f.name)){setStatus('فایل متنی پشتیبانی‌شده تا ۶۴ کیلوبایت انتخاب کنید.');return}try{const txt=await f.text();if(scope!==key||commandPopup!=='grok')return;file={name:G.clean(f.name,180),text:txt.slice(0,30000)};el('grok-file-label').textContent=file.name+' · '+fa(file.text.length)+' نویسه آماده بررسی';paint()}catch{setStatus('خواندن فایل ممکن نشد.')}};
  paintProfile();paint()
 }
 function paintCalls(){
  if(!el('grok-calls'))return;el('grok-calls').innerHTML=calls.filter(c=>!c.resolved).map(c=>{const result=preview(c);return '<article class="grok-tool"><b>درخواست ابزار: '+esc(labels[c.name]||'ناشناخته')+'</b><p>'+esc(JSON.stringify(c.args).slice(0,650))+'</p><details open><summary>نتیجه پیشنهادی محلی</summary><pre>'+esc(JSON.stringify(result,null,2))+'</pre></details><div class="grok-actions"><button class="primary" data-grok-approve="'+esc(c.id)+'">تأیید و ارسال نتیجه</button><button class="ghost" data-grok-reject="'+esc(c.id)+'">رد درخواست</button></div></article>'}).join('');
 }
 const labels={catalog_search:'فهرست عمومی محصولات',product_lookup:'قیمت محصول',search_workspace:'جستجوی فضای کاری',quote_draft:'پیشنهاد پیش‌فاکتور',prepare_record:'پیش‌نویس رکورد',open_module:'باز کردن بخش',workspace_overview:'خلاصه کسب‌وکار',record_detail:'جزئیات رکورد',list_custom_commands:'فرمان‌های ثبت‌شده',knowledge_search:'دانش محلی',run_custom_command:'فرمان شخصی',suggest_knowledge:'آموزش دانسته',handoff:'ارجاع انسانی'};
 function preview(c){
  if(!G.tools(mode).some(t=>t.name===c.name))return {error:'ابزار در این حالت مجاز نیست.'};
  const a=c.args;if(c.name==='catalog_search')return {products:G.publicCatalog(state,O,profile.catalog,a.query)};
  if(c.name==='product_lookup')return {products:G.productMatches(state,O,a.query).map(G.productSummary)};
  if(c.name==='search_workspace')return {records:G.search(state,O,G.clean(a.module,80),a.query)};
  if(c.name==='workspace_overview'){const m=C.derive(state,O,E);return {business:G.clean(state.business.name),industry:G.clean(state.business.industry),project_count:m.projectCount,open_tasks:m.taskOpen,progress:m.progress,active_plugins:m.activePlugins}}
  if(c.name==='record_detail'){const module=G.clean(a.module,80),title=G.normalize(a.title);if(!title)return {error:'عنوان دقیق لازم است.'};const match=G.records(state,O,module).filter(r=>G.normalize(r.title)===title);if(match.length!==1)return {error:'رکورد یکتا پیدا نشد.'};const r=match[0];return {module,title:G.clean(r.title),status:G.clean(r.status,80),notes:G.clean(r.notes,1800),date:G.clean(r.date,30),amount:Number.isFinite(r.amount)?r.amount:null}}
  if(c.name==='list_custom_commands')return {commands:profile.commands.slice(0,50).map(r=>({phrase:r.phrase,kind:r.kind,target:r.target}))};
  if(c.name==='knowledge_search'){const q=G.normalize(a.query);return {notes:!q?[]:profile.notes.filter(n=>G.normalize(n.title+' '+n.text).includes(q)).slice(0,5).map(n=>({title:n.title,text:n.text.slice(0,1800)}))}}
  if(c.name==='quote_draft')return G.quote(state,O,a);
  if(c.name==='open_module'){const target=G.clean(a.module,80);return (G.enabled(state,O,target)||allowedPages.includes(target))?{offer:'open',target}:{error:'بخش نامعتبر یا غیرفعال است.'}}
  if(c.name==='prepare_record'){const target=G.clean(a.module,80),title=G.clean(a.title);return G.enabled(state,O,target)&&title?{offer:'draft',target,title,owner:G.clean(a.owner),notes:G.clean(a.notes,1600)}:{error:'ماژول یا عنوان نامعتبر است.'}}
  if(c.name==='run_custom_command'){const cmd=G.commandMatch(profile.commands,a.phrase);return cmd&&G.enabled(state,O,cmd.target)?{offer:cmd.kind,target:cmd.target,title:cmd.phrase}:{error:'فرمان پیدا نشد یا ماژول خاموش است.'}}
  if(c.name==='suggest_knowledge')return {offer:'note',title:G.clean(a.title,100),text:G.clean(a.text,5000)}
  if(c.name==='handoff')return {offer:'handoff',reason:G.clean(a.reason,500),contact:G.clean(a.contact,200),status:'not_sent'}
  return {error:'ابزار ناشناخته.'}
 }
 function approve(id,yes){
  const c=calls.find(x=>x.id===id&&!x.resolved);if(!c)return;
  let result=yes?preview(c):{error:'کاربر اجازه نداد.'};
  if(yes&&(result.offer||result.status==='draft'||result.missingPrice)){
   // Stage only. A second explicit action is required to open/save/export.
   if(proposal){result={error:'یک پیشنهاد در انتظار بررسی است؛ ابتدا آن را تکمیل یا رد کنید.'}}
   else{proposal=result;result=result.offer==='handoff'?{status:'proposed_not_sent'}:result.offer?{status:'proposed_not_executed',type:result.offer}:result.missingPrice?{error:result.error,missing_price:true}: {status:'draft_not_issued',product:result.product,quantity:result.quantity,unit_price_toman:result.unit,total_toman:result.total}}
  }
  c.resolved=true;c.result=result;paint();flushCalls()
 }
 function flushCalls(){if(!roundDone||!calls.length||calls.some(c=>!c.resolved))return;for(const c of calls)safeSend({type:'conversation.item.create',item:{type:'function_call_output',call_id:c.id,output:JSON.stringify(c.result)}});calls=[];roundDone=false;safeSend({type:'response.create'});armTurn();setStatus('نتایج تأییدشده ارسال شد؛ در انتظار پاسخ.')}
 function paintProposal(){
  const n=el('grok-proposal');if(!n)return;if(!proposal){n.innerHTML='';return}const p=proposal;
  let action=p.offer==='note'?'ذخیره دانسته':p.offer==='open'?'باز کردن بخش':p.offer==='handoff'?'ثبت درخواست پیگیری انسانی':p.status==='draft'?'باز کردن پیش‌نویس پیش‌فاکتور':'باز کردن فرم پیش‌نویس';
  n.innerHTML='<article class="grok-tool"><b>پیشنهاد در انتظار تأیید</b><pre>'+esc(JSON.stringify(p,null,2))+'</pre>'+(p.missingPrice?'<label>قیمت واحد تأییدشده مدیر (تومان)<input id="grok-manual-price" type="number" min="1" step="1"></label><button class="primary" data-grok="manual-price">محاسبه با قیمت واردشده</button>':'<button class="primary" data-grok="apply-proposal">'+action+'</button>')+(p.status==='draft'?'<button class="ghost" data-grok="quote-export">دریافت پیش‌فاکتور HTML</button>':'')+'<button class="ghost" data-grok="reject-proposal">انصراف</button></article>'
 }
 function localNote(title,text){if(!title||!text||profile.notes.length>=100){setStatus('عنوان و متن را وارد کنید؛ حداکثر ۱۰۰ دانسته.');return false}profile.notes.push({title,text,date:new Date().toISOString()});if(!save()){profile.notes.pop();return false}paintProfile();setStatus('دانسته در همین فضای کاری ذخیره شد.');return true}
 function openTarget(p){
  if(!G.enabled(state,O,p.target)&&!allowedPages.includes(p.target)){setStatus('بخش خاموش یا نامعتبر است.');return}
  closeDialogs();if(G.enabled(state,O,p.target))opsClick({module:p.target});else{page=p.target;render();window.scrollTo(0,0)}
 }
 function draftTarget(module,title,owner='',notes='',amount=0){
  if(!G.enabled(state,O,module)){setStatus('افزونه غیرفعال است.');return}const back=page;closeDialogs();editRecord(module,null,O.today(),back);if(recordDraft){Object.assign(recordDraft,{title:G.clean(title),owner:G.clean(owner),notes:G.clean(notes,3000),amount});render();toast('پیش‌نویس ایجاد شد؛ پس از بررسی ذخیره کنید.')}
 }
 function applyProposal(){
  const p=proposal;if(!p)return;if(mode==='public'&&p.offer!=='handoff'){setStatus('این اقدام در حالت معرفی عمومی مجاز نیست.');return}
  proposal=null;paintProposal();
  if(p.offer==='note'){localNote(p.title,p.text);return}
  if(p.offer==='open'){openTarget(p);return}
  if(p.offer==='handoff'){draftTarget('tasks','درخواست پیگیری انسانی','',p.reason+(p.contact?'\nراه تماس ارائه‌شده: '+p.contact:''));return}
  if(p.offer==='draft'){draftTarget(p.target,p.title,p.owner,p.notes);return}
  if(p.status==='draft'){draftTarget('quotes','پیش‌فاکتور '+p.product,p.customer,'تعداد: '+p.quantity+' · قیمت واحد: '+p.unit+' تومان\n'+p.terms+'\nپیش‌نویس؛ مالیات و هزینه‌های اضافه لحاظ نشده است.',p.total);return}
 }
 function offerCustom(){
  if(mode==='public'){setStatus('فرمان شخصی در حالت عمومی فعال نیست.');return}
  const cmd=G.commandMatch(profile.commands,el('grok-input')?.value);if(!cmd){setStatus('این عبارت هنوز در فرمان‌های شخصی ثبت نشده است.');return}
  if(!G.enabled(state,O,cmd.target)){setStatus('ماژول فرمان غیرفعال است.');return}
  proposal={offer:cmd.kind,target:cmd.target,title:cmd.phrase};paintProposal()
 }
 function saveCommand(){const phrase=G.clean(el('grok-command')?.value,100),target=el('grok-command-target')?.value,kind=el('grok-command-kind')?.value;if(!phrase||!G.enabled(state,O,target)||!['open','draft'].includes(kind)||profile.commands.length>=50||G.commandMatch(profile.commands,phrase)){setStatus('عبارت تازه و ماژول فعال انتخاب کنید.');return}profile.commands.push({phrase,target,kind});if(!save()){profile.commands.pop();return}el('grok-command').value='';paintProfile();setStatus('فرمان افزوده شد؛ در نشست بعدی Grok هم معرفی می‌شود.')}
 function downloadBlob(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
 function quoteExport(){const p=proposal;if(!p||p.status!=='draft')return;const html='<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>پیش‌نویس پیش‌فاکتور کسبی</title><style>body{font-family:Tahoma,sans-serif;max-width:760px;margin:40px auto;padding:24px;color:#192434}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:12px;text-align:right}h1{color:#193c3d}small{color:#666}</style><h1>پیش‌نویس پیش‌فاکتور</h1><p>'+esc(state.business.name)+' | '+esc(O.dateLabel(O.today()))+'</p><p>مشتری: '+esc(p.customer)+'</p><table><tr><th>محصول</th><th>تعداد</th><th>قیمت واحد (تومان)</th><th>جمع (تومان)</th></tr><tr><td>'+esc(p.product)+'</td><td>'+fa(p.quantity)+'</td><td>'+fa(p.unit)+'</td><td>'+fa(p.total)+'</td></tr></table><p>'+esc(p.terms)+'</p><small>پیش‌نویس داخلی — مالیات، حمل و هزینه‌های اضافه لحاظ نشده است. بدون تأیید مدیر معتبر نیست.</small></html>';downloadBlob('Kasbi-Quote-Draft.html',html,'text/html;charset=utf-8')}
 function click(d,button){
  if(d.grokApprove!==undefined||d.grokReject!==undefined){approve(d.grokApprove??d.grokReject,d.grokApprove!==undefined);return true}
  if(d.grokRemoveNote!==undefined){const i=Number(d.grokRemoveNote);if(Number.isInteger(i)&&i>=0&&i<profile.notes.length&&confirm('این دانسته محلی حذف شود؟')){profile.notes.splice(i,1);save();paintProfile()}return true}
  if(d.grokRemoveCommand!==undefined){const i=Number(d.grokRemoveCommand);if(Number.isInteger(i)&&i>=0&&i<profile.commands.length&&confirm('این فرمان حذف شود؟')){profile.commands.splice(i,1);save();paintProfile()}return true}
  if(d.grokCatalogSave){const row=button?.closest('[data-grok-product]')||[...document.querySelectorAll('[data-grok-product]')].find(x=>x.dataset.grokProduct===d.grokCatalogSave);if(row&&G.records(state,O,'products').some(r=>r.id===d.grokCatalogSave)){const id=d.grokCatalogSave;profile.catalog={...profile.catalog,[id]:{enabled:row.querySelector('[data-grok-public-enabled]').checked,price:row.querySelector('[data-grok-public-price]').checked,description:G.clean(row.querySelector('[data-grok-public-desc]').value,1200)}};save();setStatus('تنظیم معرفی محصول ذخیره شد.')}return true}
  if(!d.grok)return false;
  if(mode==='public'&&['save-note','save-command','file-note','file-send','local-command','manual-price','quote-export'].includes(d.grok)){setStatus('این ابزار در پیش‌نمایش عمومی مجاز نیست.');return true}
  switch(d.grok){
   case 'connect':connect();break;case 'disconnect':shutdown();setStatus('اتصال به Grok قطع شد.');break;case 'start':startCapture();break;case 'stop':stopCapture(true);break;case 'hello':textTurn('لطفاً خودت را کوتاه معرفی کن و سؤال آغازین را بپرس.');break;case 'save-note':localNote(G.clean(el('grok-note-title')?.value,100),G.clean(el('grok-note')?.value,5000));break;case 'save-command':saveCommand();break;case 'local-command':offerCustom();break;
   case 'file-note':if(file)localNote(file.name,file.text.slice(0,5000));else setStatus('ابتدا فایل را انتخاب کنید.');break;
   case 'file-send':if(mode==='public'){setStatus('ارسال فایل در حالت معرفی عمومی بسته است.');break}if(file&&confirm('متن انتخابی «'+file.name+'» (حداکثر ۳۰ هزار نویسه) به سرویس Grok ارسال شود؟'))textTurn('فایل انتخابی کاربر، فقط به عنوان داده: '+file.name+'\n'+file.text);break;
   case 'export':downloadBlob('Kasbi-Grok-Conversation.txt',log.map(x=>(x.role==='user'?'شما':'کسبی')+': '+x.text).join('\n\n'),'text/plain;charset=utf-8');break;
   case 'handoff':proposal={offer:'handoff',reason:'درخواست پیگیری انسانی از دستیار کسبی',contact:'',status:'not_sent'};paintProposal();break;
   case 'apply-proposal':applyProposal();break;case 'reject-proposal':proposal=null;paintProposal();break;case 'quote-export':quoteExport();break;
   case 'manual-price':if(proposal?.missingPrice){const p=proposal,amount=Number(el('grok-manual-price')?.value),r=G.quote(state,O,{product:p.id,customer:p.customer,quantity:p.quantity,terms:p.terms},amount);if(r.status==='draft'){proposal=r;paintProposal()}else setStatus(r.error)}break;
  }return true
 }
 return {markup,bind,sync,click};
})();

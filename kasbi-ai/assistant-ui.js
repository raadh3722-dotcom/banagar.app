'use strict';
// The microphone is never opened until a user presses a clearly labelled button.
const Assistant=(()=>{
 const A=window.KasbiAssistant, examples=['پروژه‌ها را باز کن','گزارش امروز','گزارش مالی','گزارش اقدامات','ثبت اقدام تماس با مشتری فردا','جستجو مشتری'];
 let input='',answer=null,status='',active=null,reading=false,speech=null,space=null,autoSpeak=false;
 const recognition=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
 const canLocal=()=>{try{return !!recognition()&&'processLocally' in new (recognition())()}catch{return false}};
 const available=()=>!!recognition()&&window.isSecureContext;
 const close=()=>{const r=active;active=null;if(r)try{r.abort()}catch{}if(speech){try{window.speechSynthesis.cancel()}catch{}speech=null}reading=false};
 function sync(){if(commandPopup!=='assistant'||space!==spaces.active){close();input='';answer=null;status='';space=spaces.active;autoSpeak=false}}
 function markup(){
 const mic=available(),R=recognition(),modelReady=mic&&canLocal()&&typeof R.available==='function'&&typeof R.install==='function';
 return '<div class="assistant-hero"><span class="assistant-orb">'+glyph('voice')+'</span><div><strong>دستیار کسبی</strong><small>فرمان فارسی · اجرای قاعده‌محور در فضای جاری</small></div></div><p class="assistant-hint">برای باز کردن ابزار، گزارش واقعی یا پیش‌نویس اقدام صحبت کنید یا بنویسید. پیش از ذخیره هیچ داده‌ای تغییر نمی‌کند.</p><div class="assistant-mic-controls"><button type="button" class="assistant-listen" data-assistant="local" '+(!mic||!canLocal()?'disabled':'')+'>'+glyph('voice')+'<span>صوت روی دستگاه</span></button><button type="button" class="ghost" data-assistant="browser" '+(!mic?'disabled':'')+'>صوت با سرویس مرورگر</button><button type="button" class="ghost" data-assistant="stop" '+(!active?'disabled':'')+'>توقف</button></div><small class="assistant-disclosure">حالت مرورگر ممکن است صدای شما را برای تبدیل گفتار به سرویس آنلاین مرورگر بفرستد؛ فقط در صورت موافقت آن را انتخاب کنید. حالت روی دستگاه به پشتیبانی مرورگر و مدل فارسی نصب‌شده نیاز دارد. '+(!mic?'تشخیص گفتار در این محیط در دسترس نیست؛ از فرمان متنی استفاده کنید.':'')+'</small>'+(modelReady?'<button type="button" class="ghost small" data-assistant="prepare">آماده‌سازی مدل فارسی روی دستگاه</button>':'')+'<p class="assistant-status" id="assistant-status" role="status">'+esc(status||'آماده دریافت فرمان')+'</p><form id="assistant-form"><label for="assistant-input">فرمان یا متن تشخیص داده‌شده</label><textarea id="assistant-input" maxlength="320" rows="2" placeholder="مثلاً گزارش امروز" required>'+esc(input)+'</textarea><button type="submit" class="cmd-enter">اجرای فرمان</button></form><div class="assistant-chips">'+examples.map((x,i)=>'<button type="button" class="ghost small" data-assistant-example="'+i+'">'+esc(x)+'</button>').join('')+'</div><label class="assistant-check"><input id="assistant-auto-speak" type="checkbox" '+(autoSpeak?'checked':'')+'> خواندن خودکار پاسخ با صدای فارسی روی دستگاه (در صورت وجود)</label><div id="assistant-answer" aria-live="polite">'+answerMarkup()+'</div><div class="assistant-links"><button class="ghost small" data-page="agent15">تحلیل و پیشنهادهای کسبی</button><button class="ghost small" data-page="voice">ثبت یادداشت صوتی</button></div>';
 }
 function answerMarkup(){
 if(!answer)return '';
 return '<div class="assistant-response"><strong>پاسخ کسبی</strong><p>'+esc(answer.message)+'</p>'+(answer.items||[]).map(r=>'<button class="assistant-result" data-module="'+esc(r.module)+'" data-edit-record="'+esc(r.id)+'"><span>'+esc(r.title)+'</span><small>'+esc(r.subtitle||O.byId[r.module]?.name||'')+'</small></button>').join('')+'<button class="ghost small" data-assistant="speak">خواندن پاسخ</button></div>';
 }
 function updateStatus(text){status=text;const el=document.getElementById('assistant-status');if(el)el.textContent=text;const stop=document.querySelector('[data-assistant="stop"]');if(stop)stop.disabled=!active;document.querySelectorAll('[data-assistant="local"],[data-assistant="browser"]').forEach(b=>b.disabled=!!active||!available()||(b.dataset.assistant==='local'&&!canLocal()));document.querySelector('.assistant-orb')?.classList.toggle('listening',!!active)}
 function setInput(text){input=text.slice(0,320);const el=document.getElementById('assistant-input');if(el)el.value=input}
 function valid(r){return active===r&&commandPopup==='assistant'&&space===spaces.active}
 function start(mode){
 if(active)return;
 if(recorder?.state==='recording'){updateStatus('ابتدا ضبط یادداشت را متوقف کنید.');return}
 if(!available()){updateStatus('این مرورگر تشخیص گفتار ندارد. فرمان را تایپ کنید.');return}
 if(mode==='local'&&!canLocal()){updateStatus('تشخیص گفتار محلی در این مرورگر پشتیبانی نمی‌شود.');return}
 close();const R=recognition(),r=new R();active=r;r.lang='fa-IR';r.continuous=false;r.interimResults=true;r.maxAlternatives=1;
 if(mode==='local')r.processLocally=true;
 let finalText='',heard=false;
 r.onstart=()=>{if(valid(r))updateStatus('در حال شنیدن… فرمان خود را بگویید.')};
 r.onresult=e=>{if(!valid(r))return;let text='';for(let i=0;i<e.results.length;i++)text+=e.results[i][0].transcript+' ';heard=true;setInput(text.trim());finalText=[...Array.from(e.results)].filter(x=>x.isFinal).map(x=>x[0].transcript).join(' ');if(finalText)updateStatus('متن آماده بررسی است. سپس اجرای فرمان را بزنید.')};
 r.onerror=e=>{if(!valid(r))return;active=null;const errors={'not-allowed':'مجوز میکروفون داده نشد. تنظیمات مرورگر را بررسی یا تایپ کنید.','service-not-allowed':'سرویس تشخیص گفتار اجازه اجرا ندارد.','language-not-supported':'مدل فارسی روی دستگاه موجود نیست یا پشتیبانی نمی‌شود.','audio-capture':'میکروفون در دسترس نیست.','network':'سرویس گفتار مرورگر متصل نشد. فرمان متنی آماده است.','no-speech':'صدایی تشخیص داده نشد. دوباره تلاش کنید.'};updateStatus(errors[e.error]||'تشخیص گفتار متوقف شد. می‌توانید فرمان را تایپ کنید.')};
 r.onend=()=>{if(!valid(r))return;active=null;updateStatus(heard?'متن را بررسی کنید و اجرای فرمان را بزنید.':'شنیدن پایان یافت؛ دوباره امتحان کنید یا بنویسید.')};
 try{r.start();updateStatus('در انتظار شروع میکروفون…')}catch{active=null;updateStatus('شروع میکروفون ممکن نشد. فرمان را تایپ کنید.')}
 }
 async function prepare(){
 const R=recognition(),ctx=spaces.active;if(!R||!canLocal()||typeof R.available!=='function'||typeof R.install!=='function')return;
 if(active){updateStatus('ابتدا شنیدن را متوقف کنید.');return}
 const btn=document.querySelector('[data-assistant="prepare"]');if(btn)btn.disabled=true;
 const current=()=>commandPopup==='assistant'&&ctx===spaces.active;
 try{const options={langs:['fa-IR'],processLocally:true};const state=await R.available(options);if(!current())return;
 if(state==='available'){updateStatus('مدل فارسی روی دستگاه آماده است.');return}
 if(state==='unavailable'){updateStatus('مرورگر مدل فارسی محلی را ارائه نمی‌کند. از متن یا سرویس مرورگر استفاده کنید.');return}
 if(state==='downloading'){updateStatus('مدل در حال دریافت است؛ بعداً دوباره بررسی کنید.');return}
 if(state!=='downloadable'){updateStatus('وضعیت مدل فارسی مشخص نیست.');return}
 updateStatus('در حال دریافت مدل فارسی با امکانات مرورگر…');const ok=await R.install(options);if(current())updateStatus(ok?'مدل فارسی آماده شد؛ صوت روی دستگاه را امتحان کنید.':'دریافت مدل ممکن نشد.')}
 catch{if(current())updateStatus('آماده‌سازی مدل فارسی توسط مرورگر ممکن نشد.')}finally{if(btn?.isConnected)btn.disabled=false}
 }
 function speak(){
 if(!answer?.message)return;
 const synth=window.speechSynthesis;
 if(!synth||typeof SpeechSynthesisUtterance!=='function'){updateStatus('خواندن صوتی در این مرورگر در دسترس نیست.');return}
 const voice=synth.getVoices().find(v=>/^fa(?:-|_|$)/i.test(v.lang)&&v.localService===true);
 if(!voice){updateStatus('صدای فارسی آفلاین نصب نیست؛ متن پاسخ قابل خواندن است.');return}
 if(active){updateStatus('ابتدا شنیدن را متوقف کنید.');return}
 if(speech)synth.cancel();
 const u=new SpeechSynthesisUtterance(answer.message);u.lang='fa-IR';u.voice=voice;u.rate=.94;speech=u;
 u.onend=()=>{if(speech===u){speech=null;updateStatus('پاسخ خوانده شد.')}};
 u.onerror=()=>{if(speech===u){speech=null;updateStatus('پخش گفتار ممکن نشد.')}};
 try{synth.speak(u);updateStatus('در حال خواندن پاسخ…')}catch{speech=null;updateStatus('پخش گفتار ممکن نشد.')}
 }
 function respond(message,items=[]){answer={message,items};const el=document.getElementById('assistant-answer');if(el)el.innerHTML=answerMarkup();if(autoSpeak)speak()}
 function run(){
 if(active){updateStatus('ابتدا شنیدن را متوقف کنید.');return}
 const p=A.parse(input,O.modules,{now:O.today(),tomorrow:O.addDays(O.today(),1)});
 if(p.type==='open'){
 if(p.kind==='module'&&state.ops.disabled.includes(p.id)){respond('این افزونه خاموش است. از بخش ابزارها آن را فعال کنید.');return}
 closeDialogs();if(p.kind==='module')opsClick({module:p.id});else{page=p.id;render();window.scrollTo(0,0)}toast('فرمان اجرا شد.');return
 }
 if(p.type==='draft'){
 if(!Object.hasOwn(O.byId,p.id)||state.ops.disabled.includes(p.id)){respond('ابتدا افزونه مربوط را فعال کنید.');return}
 const back=page;closeDialogs();editRecord(p.id,null,p.date,back);if(recordDraft){recordDraft.title=p.title;render();toast('پیش‌نویس آماده است؛ برای ثبت، ذخیره را بزنید.')}return
 }
 if(p.type==='report'){const r=A.report(state,O,E,C,p.scope);respond(r.message,r.items);return}
 if(p.type==='search'){const list=A.search(state,O,p.query);respond(list.length?fa(list.length)+' نتیجه از رکوردهای فعال (حداکثر ۱۲ مورد).':'نتیجه‌ای برای این عبارت پیدا نشد.',list.map(r=>({module:r.module,id:r.id,title:r.title,subtitle:O.byId[r.module]?.name})));return}
 respond(p.type==='help'?A.help:'این فرمان هنوز پشتیبانی نمی‌شود. '+A.help)
 }
 function bind(){const f=document.getElementById('assistant-form');if(!f)return;space=spaces.active;const el=document.getElementById('assistant-input');el.oninput=()=>input=el.value;f.onsubmit=e=>{e.preventDefault();run()};document.getElementById('assistant-auto-speak').onchange=e=>autoSpeak=e.target.checked;updateStatus(status||'آماده دریافت فرمان')}
 function click(d){if(d.assistantExample!==undefined){const ex=examples[Number(d.assistantExample)];if(ex){setInput(ex);document.getElementById('assistant-input')?.focus()}return true}if(!d.assistant)return false;if(d.assistant==='local'||d.assistant==='browser')start(d.assistant);else if(d.assistant==='stop'){if(active)try{active.stop();updateStatus('در حال پایان شنیدن…')}catch{close();updateStatus('شنیدن متوقف شد.')}}else if(d.assistant==='speak')speak();else if(d.assistant==='prepare')prepare();return true}
 return {markup,bind,sync,click};
})();

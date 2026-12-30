/* Kasbi Studio — original, local theme packs. No executable imports or remote models. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KasbiStudio=api})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const families=[
{id:'focus',title:'تمرکز',sub:'بهره‌وری و کار روزانه',description:'تراکم مناسب، خوانایی و دسترسی سریع'},
{id:'depth',title:'لمس و عمق',sub:'تجربه لمسی و نرم',description:'سطوح لایه‌دار، تعامل روان و بازخورد'},
{id:'signature',title:'پرستیژ',sub:'هویت چشمگیر و خلاق',description:'رنگ، تضاد و حرکت کنترل‌شده'}
];
const themes=[
['daylight','focus','Soft Slate · روزانه','تقویم نرم و نقره‌ای','soft','line','quiet','operator','compact',['#eef1f6','#b6c4d5','#a64826']],
['ink','focus','Ink · تمرکز','خوانایی تک‌رنگ و آمار فشرده','auto','line','off','manager','compact',['#f0f2f1','#c4c9c6','#a6431b']],
['light','focus','کلاسیک روشن','کارت‌های تصویری مستقل','auto','pill','quiet','operator','comfortable',['#f5f7f1','#e6ebdf','#183c38']],
['flat','focus','Flat · خالص','رابط تخت بدون سایه‌های پیچیده','auto','line','quiet','operator','compact',['#f7f8fa','#e1e6ea','#254276']],
['bento','focus','Bento · چیدمان','شبکه مدیریتی فشرده و کارت‌های رنگی','soft','pill','quiet','manager','compact',['#f5f2ee','#e8d9d3','#a23d32']],
['soft','depth','Soft Touch · لمس نرم','فرم‌های نرم و عمق ظریف','soft','pill','quiet','operator','comfortable',['#eef0ec','#dce4d9','#a54723']],
['glass','depth','Liquid Glass · شیشه سیال','شفافیت کنترل‌شده و لغزش محل انتخاب','liquid','glass','spring','operator','comfortable',['#e7efec','#b5d4c8','#23624f']],
['clay','depth','Clay · خمیری','لبه‌های حجیم و پالت گرم','clay','orb','spring','creative','comfortable',['#f3eddf','#ead9c2','#8a4228']],
['tactile','depth','Tactile · مکانیکی','دکمه‌های برجسته و حس فشردن','tactile','lift','spring','operator','compact',['#ecebea','#c8c9cd','#384b72']],
['spatial','depth','Spatial · لایه‌ای','کارت‌های معلق و لایه‌های فضایی','glass','ripple','cinema','creative','comfortable',['#edf0fa','#c6d4f4','#4d4292']],
['vipnoir','signature','نوآر · بناگر','سرمه‌ای و مسی','glow','glass','spring','manager','compact',['#101b2a','#1d2d40','#ffac62']],
['vipstudio','signature','استودیو · بناگر','سنگ روشن و نارنجی','outline','line','quiet','manager','compact',['#f5f1eb','#ffffff','#bd4717']],
['command','signature','Command · اتاق فرمان','سرمه‌ای، کهربایی و کنترل فشرده','glow','glass','spring','manager','compact',['#081421','#214260','#ffc268']],
['dark','signature','Dark · شب','زمینه تیره و تمرکز شبانه','auto','pill','quiet','manager','compact',['#111d1b','#2d443a','#8dc5a5']],
['aurora','signature','Aurora · شفق','شیشه تیره، نور فیروزه‌ای','glow','halo','spring','manager','comfortable',['#101c24','#143a43','#69e6cb']],
['retro','signature','Retro · استودیو','گرید، خطوط دقیق و رنگ کلاسیک','outline','line','quiet','creative','compact',['#e9ecdb','#cad0b9','#304e41']],
['brutal','signature','Bold · گرافیک جسور','مرز پررنگ و تضاد خوانا','outline','lift','off','creative','comfortable',['#fff5df','#f3d9a0','#9e3920']]
].map(([id,family,title,description,button,dock,motion,role,density,colors])=>({id,family,title,description,button,dock,motion,role,density,colors}));
const docks=[
{id:'pill',title:'کپسول آرام',description:'نشانگر یکپارچه'},
{id:'glass',title:'شیشه لغزان',description:'حرکت کشسان به محل انتخاب'},
{id:'halo',title:'حلقه نور',description:'حاشیه نور و تأکید نرم'},
{id:'orb',title:'گوی شناور',description:'آیکون برجسته هنگام انتخاب'},
{id:'lift',title:'برجستگی',description:'تأکید لمسی و فشردن'},
{id:'ripple',title:'موج نرم',description:'حلقه گذرا در محل لمس'},
{id:'line',title:'خط مینیمال',description:'بدون جلوه سنگین'}
];
const motions=[{id:'off',title:'بدون حرکت',description:'برای تمرکز و دستگاه ضعیف'},{id:'quiet',title:'آرام',description:'گذار کوتاه و محو'},{id:'spring',title:'کشسان',description:'پیش‌حرکت و برگشت کوتاه'},{id:'cinema',title:'سینمایی',description:'ورود لایه‌ها و جابه‌جایی نرم'}];
const roles=[
{id:'operator',title:'بهره‌بردار روزانه',description:'خانه، روزانه، ابزارها، ارتباطات',pages:['home','daily','plugins','voice']},
{id:'manager',title:'مدیر کسب‌وکار',description:'خانه، عملکرد، گردش کار، کسب‌وکارها',pages:['home','insights','flows','spaces']},
{id:'creative',title:'تیم خلاق و عرضه',description:'خانه، هویت برند، دانش، عرضه',pages:['home','brand','knowledge','launch']}
];
const densities=[{id:'compact',title:'فشرده'},{id:'comfortable',title:'باز و راحت'}];
const byId=id=>themes.find(t=>t.id===id)||themes[0];
const has=(arr,id)=>arr.some(t=>t.id===id);
const buttons=['auto','glass','liquid','soft','outline','glow','clay','tactile','morph'];
function preset(id){const t=byId(id);return {dock:t.dock,motion:t.motion,role:t.role,density:t.density,eco:false}}
function normalize(value,theme){const base=preset(theme),v=value&&typeof value==='object'?value:{};return {dock:has(docks,v.dock)?v.dock:base.dock,motion:has(motions,v.motion)?v.motion:base.motion,role:has(roles,v.role)?v.role:base.role,density:has(densities,v.density)?v.density:base.density,eco:v.eco===true}}
function bundle(theme,button,settings){return {appId:'kasbi.ai.web',kind:'appearance',schema:1,theme:byId(theme).id,button:buttons.includes(button)?button:'auto',settings:normalize(settings,theme)}}
function validateBundle(x){return !!x&&x.appId==='kasbi.ai.web'&&x.kind==='appearance'&&x.schema===1&&has(themes,x.theme)&&buttons.includes(x.button)&&x.settings&&has(docks,x.settings.dock)&&has(motions,x.settings.motion)&&has(roles,x.settings.role)&&has(densities,x.settings.density)&&typeof x.settings.eco==='boolean'}
function rolePages(id){return (roles.find(t=>t.id===id)||roles[0]).pages.slice()}
return {families,themes,docks,motions,roles,densities,buttons,byId,preset,normalize,bundle,validateBundle,rolePages};
});

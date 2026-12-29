/* ATMO School analytics: Google Analytics 4 + HubSpot, loaded only after cookie consent. Shared by all pages.
   The Meta Pixel is separate and stays in each page's <head>. */
(function(){
if(window.__atmoAnalytics)return;window.__atmoAnalytics=1;
var GA='G-MC2M63J38P',HS='149190779',KEY='atmo_cookie_consent';
var memory='';
function get(){try{return localStorage.getItem(KEY)||memory}catch(e){return memory}}
function set(v){memory=v;try{localStorage.setItem(KEY,v)}catch(e){}}

/* Google tag: events wait in dataLayer and are only sent if the visitor accepts */
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}
window.gtag=window.gtag||gtag;
gtag('js',new Date());
gtag('config',GA,{allow_google_signals:false,allow_ad_personalization_signals:false});
function track(name,params){window.gtag('event',name,params||{})}

/* Pages can call (window.atmoQ=window.atmoQ||[]).push(['event_name',{...}]) at any time */
var q=window.atmoQ||[];
window.atmoQ={push:function(e){track(e[0],e[1])}};
q.forEach(function(e){track(e[0],e[1])});

/* The site's forms already send leads to HubSpot themselves, so HubSpot must not collect them a second time */
function markForms(){[].forEach.call(document.querySelectorAll('form:not([data-hs-do-not-collect])'),function(f){f.setAttribute('data-hs-do-not-collect','true')})}
function add(src,id){var s=document.createElement('script');s.async=true;s.src=src;if(id)s.id=id;document.head.appendChild(s)}
var loaded=false;
function load(){
  if(loaded)return;loaded=true;
  markForms();new MutationObserver(markForms).observe(document.documentElement,{childList:true,subtree:true});
  add('https://www.googletagmanager.com/gtag/js?id='+GA);
  add('https://js-eu1.hs-scripts.com/'+HS+'.js','hs-script-loader');
}

/* Leads: any successful submission to HubSpot */
var of=window.fetch;
if(of)window.fetch=function(u){
  var p=of.apply(this,arguments);
  try{if(String(u&&u.url||u).indexOf('hsforms.com/submissions')>-1)p.then(function(r){if(r.ok)track('generate_lead',{form_page:location.pathname})},function(){})}catch(e){}
  return p;
};
/* Contact clicks */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href');
  if(/wa\.me|api\.whatsapp\.com/.test(h))track('whatsapp_click',{click_page:location.pathname});
  else if(/^tel:/.test(h))track('phone_click',{click_page:location.pathname});
  else if(/^mailto:/.test(h))track('email_click',{click_page:location.pathname});
  else if(/meetings(-eu1)?\.hubspot\.com/.test(h))track('meeting_link_click',{click_page:location.pathname});
},true);

/* Cookie banner */
var box;
function clearCookies(){
  var host=location.hostname,ds=['','; domain='+host,'; domain=.'+host];
  document.cookie.split(';').forEach(function(c){
    var n=c.split('=')[0].trim();
    if(/^(_ga|hubspotutk$|__hs)/.test(n))ds.forEach(function(d){document.cookie=n+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+d});
  });
}
function choose(v){
  var before=get();set(v);if(box){box.remove();box=null}
  if(v==='yes')load();
  else if(before==='yes'||loaded){clearCookies();location.reload()}
}
function bottomBar(){ /* height of a fixed button bar at the bottom of the screen, so the banner never covers it */
  var el=document.elementFromPoint(innerWidth/2,innerHeight-6);
  for(;el&&el!==document.body&&el!==document.documentElement;el=el.parentElement){
    var p=getComputedStyle(el).position,r=el.getBoundingClientRect();
    if((p==='fixed'||p==='sticky')&&r.height<innerHeight*.3)return Math.max(0,innerHeight-r.top);
  }
  return 0;
}
function banner(){
  if(box)return;
  var st=document.getElementById('atmo-cc-css');
  if(!st){st=document.createElement('style');st.id='atmo-cc-css';st.textContent=
    '.atmo-cc{position:fixed;left:12px;right:12px;bottom:12px;z-index:900;max-width:560px;margin:0 auto;padding:14px 16px;border-radius:16px;background:#fff;color:#0B1437;border:1px solid #DCE3F5;box-shadow:0 18px 50px rgba(11,20,55,.25);font:400 14px/1.45 Inter,system-ui,sans-serif;text-align:left;display:flex;align-items:center;gap:14px;box-sizing:border-box}'+
    '.atmo-cc p{margin:0;flex:1;font:inherit;color:inherit}.atmo-cc div{display:flex;gap:8px;flex:none}'+
    '.atmo-cc button{min-height:44px;min-width:92px;padding:0 16px;border-radius:12px;border:1px solid #1E4FCC;background:#1E4FCC;color:#fff;font:600 14px/1 Inter,system-ui,sans-serif;cursor:pointer;margin:0;width:auto}'+
    '.atmo-cc button:focus-visible{outline:3px solid #FFC53D;outline-offset:2px}'+
    '@media (max-width:560px){.atmo-cc{flex-direction:column;align-items:stretch;gap:10px}.atmo-cc button{flex:1}}'+
    '.atmo-cs{background:none;border:0;padding:8px 0;margin:0;color:inherit;font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;opacity:.8}';
    document.head.appendChild(st)}
  var off=bottomBar();
  box=document.createElement('div');box.className='atmo-cc';box.setAttribute('role','region');box.setAttribute('aria-label','Cookie choice');
  box.innerHTML='<p>Can we use Google Analytics and HubSpot cookies to measure visits and ads?</p><div><button type="button" data-v="no">Reject</button><button type="button" data-v="yes">Accept</button></div>';
  if(/^\/parent-quiz\//.test(location.pathname)){box.style.bottom='auto';box.style.top='110px'} /* keep the quiz start button free */
  else if(off)box.style.bottom=(off+8)+'px';
  box.addEventListener('click',function(e){var b=e.target.closest('button');if(b)choose(b.getAttribute('data-v'))});
  document.body.appendChild(box);
}
function start(){
  var v=get();
  if(v==='yes')load();else if(v!=='no')banner();
  var fs=document.querySelectorAll('footer'),f=fs[fs.length-1];
  if(f){
    var b=document.createElement('button');b.type='button';b.className='atmo-cs';b.textContent='Cookie settings';
    b.style.cssText='display:block;margin:0 auto;background:none;border:0;padding:12px;color:inherit;font:400 13px/1.4 Inter,system-ui,sans-serif;text-decoration:underline;cursor:pointer';
    b.addEventListener('click',banner);f.appendChild(b);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

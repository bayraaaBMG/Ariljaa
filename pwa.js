'use strict';
(()=>{let installPrompt=null;const install=document.getElementById('installApp'),status=document.getElementById('pwaStatus'),update=document.getElementById('updateApp');let registration=null;
function message(s){if(status)status.textContent=s;}
function online(){if(!navigator.onLine)message('Офлайн · хадгалсан хичээл, демо симуляци, CSV Replay, Backtest ашиглаж болно. Бодит үнэ, мэдээ ажиллахгүй.');else if(navigator.serviceWorker?.controller)message('Сургалтын офлайн багц бэлэн · бодит үнэ, мэдээ интернэт шаарддаг.');else message('Офлайн багц бэлтгэж байна…');}
window.addEventListener('online',online);window.addEventListener('offline',online);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(install)install.hidden=false;});
if(install)install.onclick=async()=>{if(!installPrompt)return;try{await installPrompt.prompt();await installPrompt.userChoice;}catch(_){}installPrompt=null;install.hidden=true;};
window.addEventListener('appinstalled',()=>{if(install)install.hidden=true;message('Апп суулгагдлаа.');});
if(!('serviceWorker' in navigator)){message('Энэ браузер офлайн багц дэмжихгүй.');return;}
let reload=false;
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reload)location.reload();else online();});
function showUpdate(){if(update)update.hidden=false;message('Шинэ сургалтын хувилбар бэлэн.');}
if(update)update.onclick=()=>{if(registration?.waiting){reload=true;registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});}};
navigator.serviceWorker.register('/sw.js').then(reg=>{registration=reg;if(reg.waiting&&navigator.serviceWorker.controller)showUpdate();reg.addEventListener('updatefound',()=>{const w=reg.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)showUpdate();if(w.state==='redundant')message('Офлайн багц шинэчлэгдсэнгүй. Интернэттэй үед дахин нээнэ үү.');});});online();}).catch(()=>message('Офлайн багц суулгахад алдаа гарлаа. Онлайн сургалт хэвийн ажиллана.'));
})();
(function(root){
'use strict';
const KEYS=Object.freeze(['ariljaa-learning-v1','ariljaa-exam-v1','ariljaa-practical-v1','ariljaa-execution-practice-v1','ariljaa-study-minutes','ariljaa-mt-guide-v1','ariljaa-journal-v1','demoAcct','demoAcctReal','demoSeen','ariljaaDrawingsV1','ariljaaAlertsV1']);
const MAX=8*1024*1024, record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function safeTree(v,depth=0){if(depth>30)throw Error('Нөөц файлын бүтэц хэт гүн.');if(v&&typeof v==='object'){for(const k of Object.keys(v)){if(['__proto__','prototype','constructor'].includes(k))throw Error('Хүчингүй өгөгдөл.');safeTree(v[k],depth+1);}}}
function checkValue(k,v){
  safeTree(v);
  switch(k){
    case 'ariljaa-study-minutes':return [15,30,60].includes(v);
    case 'demoSeen':return typeof v==='boolean';
    case 'ariljaa-mt-guide-v1':case 'ariljaa-journal-v1':case 'ariljaaAlertsV1':return Array.isArray(v);
    case 'ariljaa-learning-v1':return record(v)&&record(v.passed)&&record(v.tasks)&&typeof v.journal==='string';
    case 'ariljaa-exam-v1':return record(v)&&Array.isArray(v.attempts)&&Array.isArray(v.wrongIds);
    case 'ariljaa-execution-practice-v1':return record(v)&&Array.isArray(v.passed);
    case 'ariljaa-practical-v1':return record(v)&&Number.isFinite(v.score)&&Number.isFinite(v.total)&&Number.isFinite(v.date);
    case 'demoAcct':case 'demoAcctReal':return record(v)&&Number.isFinite(v.balance)&&Array.isArray(v.positions)&&Array.isArray(v.history)&&Array.isArray(v.pending);
    case 'ariljaaDrawingsV1':return record(v);
    default:return false;
  }
}
function snapshot(storage){const data={};for(const k of KEYS){const raw=storage.getItem(k);if(raw!==null){const v=JSON.parse(raw);if(!checkValue(k,v))throw Error('Хадгалсан өгөгдлийн бүтэц буруу: '+k);data[k]=v;}}return {app:'ariljaa',version:1,exportedAt:new Date().toISOString(),data};}
function parseBackup(input){if(typeof input!=='string'||input.length>MAX)throw Error('Нөөц файл хэт том.');let b;try{b=JSON.parse(input);}catch(_){throw Error('JSON файл унших боломжгүй.');}if(!record(b)||b.app!=='ariljaa'||b.version!==1||!record(b.data)||!Object.keys(b.data).length)throw Error('Ariljaa-ийн нөөц файл биш эсвэл өгөгдөлгүй байна.');
const out={};for(const [k,v] of Object.entries(b.data)){if(!KEYS.includes(k)||!checkValue(k,v))throw Error('Хүчингүй нөөц өгөгдөл: '+k);out[k]=JSON.stringify(v);}return out;}
function restore(storage,values){const keys=Object.keys(values);if(keys.some(k=>!KEYS.includes(k)))throw Error('Хүчингүй хадгалалтын түлхүүр.');const before=keys.map(k=>[k,storage.getItem(k)]),done=[];try{for(const k of keys){storage.setItem(k,values[k]);done.push(k);}}catch(e){let failed=false;for(const [k,v] of before.filter(([k])=>done.includes(k)).reverse())try{if(v===null)storage.removeItem(k);else storage.setItem(k,v);}catch(_){failed=true;}throw Error(failed?'Сэргээхэд алдаа гарлаа. Өмнө татсан нөөцөө ашиглана уу.':'Хадгалах багтаамж хүрэлцэхгүй. Өмнөх өгөгдлийг хэвээр үлдээлээ.');}return keys.length;}
function download(storage){const blob=new Blob([JSON.stringify(snapshot(storage))],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ariljaa-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
const api={KEYS,MAX,snapshot,parseBackup,restore};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
root.AriljaaBackup=api;
root.addEventListener('DOMContentLoaded',()=>{
 const status=document.getElementById('backupStatus');
 function say(msg){if(status)status.textContent=msg;else alert(msg);}
 for(const button of document.querySelectorAll('[data-backup-download]'))button.addEventListener('click',()=>{try{download(localStorage);if(status)say('Нөөц татах хүсэлт илгээгдлээ. Файлаа шалгаарай.');}catch(e){say(e.message||'Нөөц үүсгэх боломжгүй.');}});
 const btn=document.getElementById('backupRestore'),file=document.getElementById('backupFile');if(!btn||!file)return;
 btn.addEventListener('click',async()=>{const f=file.files[0];if(!f){say('Нөөц файлаасаа сонгоно уу.');return;}btn.disabled=true;try{if(f.size>MAX)throw Error('Нөөц файл 8 MB-аас их.');const values=parseBackup(await f.text());if(!confirm(Object.keys(values).length+' төрлийн өгөгдлийг энэ браузерт сэргээнэ. Давхардсан хэсгийн одоогийн өгөгдөл солигдоно. Бусад Ariljaa табыг хааж, одоогийн нөөцөө хадгалсан уу?'))return;
 let current;try{current=snapshot(localStorage);}catch(_){throw Error('Одоогийн өгөгдлийг нөөцлөх боломжгүй тул сэргээхийг зогсоолоо.');}if(Object.keys(current.data).length)download(localStorage);
 const n=restore(localStorage,values);say(n+' төрлийн өгөгдөл сэргээгдлээ. Миний самбар руу орж шалгана уу.');file.value='';
 }catch(e){say(e.message||'Сэргээх боломжгүй.');}finally{btn.disabled=false;}});
});
})(globalThis);

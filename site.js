'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 for(const input of document.querySelectorAll('input[type=file]:not([data-native])')){
  const wrap=document.createElement('span'),label=document.createElement('span'),name=document.createElement('span');
  wrap.className='file-picker';label.className='file-label';label.textContent='Файл сонгох';label.setAttribute('aria-hidden','true');name.className='file-name';name.textContent='Файл сонгоогүй';name.setAttribute('aria-live','polite');
  if(!input.getAttribute('aria-label')&&!input.labels?.length)input.setAttribute('aria-label','Файл сонгох');input.before(wrap);wrap.append(input,label,name);label.addEventListener('click',e=>{e.preventDefault();input.click();});
  const refresh=()=>{name.textContent=input.files?.[0]?.name||'Файл сонгоогүй';};input.addEventListener('change',()=>{refresh();setTimeout(refresh,800);});input.form?.addEventListener('reset',()=>setTimeout(refresh,0));
 }
 const more=document.querySelector('.site-more');if(more){document.addEventListener('click',e=>{if(!more.contains(e.target))more.open=false;});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&more.open){more.open=false;more.querySelector('summary').focus();}});}
});

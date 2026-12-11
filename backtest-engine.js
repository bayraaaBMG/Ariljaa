(function(root){'use strict';function parseBars(rows){if(!Array.isArray(rows)||rows.length<60||rows.length>1000)throw Error('60–1000 лаа шаардлагатай');const bars=rows.map(r=>{if(!Array.isArray(r)||r.length<5||r.slice(0,5).some(x=>x==null||String(x).trim()===''))throw Error('Хоосон мөр');const [t,o,h,l,c]=r.slice(0,5).map(Number);return {t,o,h,l,c}});if(bars.some((b,i)=>!Object.values(b).every(Number.isFinite)||b.t<=0||b.t>=8640000000000000||b.l<=0||b.h<Math.max(b.o,b.c,b.l)||b.l>Math.min(b.o,b.c)||i>0&&b.t<=bars[i-1].t))throw Error('OHLC эсвэл огноо буруу');return bars;}
function backtest(bars,cfg){
 const {fast,slow,capital,risk,stop,target,fee,slip,strategy}=cfg;
 if(![fast,slow].every(Number.isInteger)||fast<2||slow<=fast||slow>100||bars.length<slow+3||![capital,risk,stop,target,fee,slip].every(Number.isFinite)||capital<=0||risk<=0||risk>10||stop<=0||stop>=50||target<=0||target>100||fee<0||fee>0.01||slip<0||slip>0.01||!['cross','breakout'].includes(strategy))throw Error('Тохиргоо эсвэл өгөгдөл хүрэлцэхгүй');
 let balance=capital,pos=null,pending=null,peak=capital,dd=0;const trades=[],curve=[];
 const sma=(i,n)=>{let sum=0;for(let j=i-n+1;j<=i;j++)sum+=bars[j].c;return sum/n;};
 function close(px,t,reason,market=true){const exit=px*(market?1-slip:1);const costs=(pos.entry+exit)*pos.qty*fee;const pnl=(exit-pos.entry)*pos.qty-costs;balance+=pnl;trades.push({...pos,exit,closed:t,reason,costs,pnl});pos=null;}
 for(let i=0;i<bars.length;i++){
  const b=bars[i];
  if(pending==='sell'&&pos)close(b.o,b.t,'Signal');
  if(pending==='buy'&&!pos&&balance>0){
   const entry=b.o*(1+slip),sl=entry*(1-stop/100),tp=entry*(1+target/100),stopFill=sl*(1-slip),per=entry-stopFill+(entry+stopFill)*fee;
   const qty=Math.floor(Math.min(balance/(entry*(1+fee)),balance*risk/100/per)*1e6)/1e6;
   if(qty>0)pos={entry,sl,tp,qty,opened:b.t};
  }
  pending=null;
  if(pos){
   if(b.o<=pos.sl)close(b.o,b.t,'SL gap');
   else if(b.o>=pos.tp)close(pos.tp,b.t,'TP',false);
   else if(b.l<=pos.sl)close(pos.sl,b.t,'SL');
   else if(b.h>=pos.tp)close(pos.tp,b.t,'TP',false);
  }
  if(i===bars.length-1&&pos)close(b.c,b.t,'End');
  const equity=balance+(pos?(b.c*(1-slip)-pos.entry)*pos.qty-(b.c*(1-slip)+pos.entry)*pos.qty*fee:0);
  peak=Math.max(peak,equity);dd=Math.max(dd,(peak-equity)/peak*100);curve.push({t:b.t,equity});
  if(i<slow||i===bars.length-1)continue;
  if(strategy==='cross'){
   const a=sma(i,fast)-sma(i,slow),prev=sma(i-1,fast)-sma(i-1,slow);
   if(!pos&&a>0&&prev<=0)pending='buy';
   else if(pos&&a<0&&prev>=0)pending='sell';
  }else{
   const prior=bars.slice(i-slow,i);
   if(!pos&&b.c>Math.max(...prior.map(x=>x.h)))pending='buy';
   else if(pos&&b.c<Math.min(...bars.slice(i-fast,i).map(x=>x.l)))pending='sell';
  }
 }
 const wins=trades.filter(t=>t.pnl>0),losses=trades.filter(t=>t.pnl<0),gross=wins.reduce((a,t)=>a+t.pnl,0),loss=-losses.reduce((a,t)=>a+t.pnl,0);
 return {balance,net:balance-capital,returnPct:(balance/capital-1)*100,drawdown:dd,count:trades.length,winRate:trades.length?wins.length/trades.length*100:null,pf:loss>0?gross/loss:gross>0?Infinity:null,costs:trades.reduce((a,t)=>a+t.costs,0),trades,curve};
}
const api={parseBars,backtest};if(typeof module==='object'&&module.exports)module.exports=api;else root.AriljaaBacktest=api;})(globalThis);
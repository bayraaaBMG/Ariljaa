const {chromium}=require('playwright');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
let simulateOffline=false;
const server=http.createServer((req,res)=>{if(simulateOffline){req.socket.destroy();return;}
const pathname=new URL(req.url,'http://localhost').pathname;
if(pathname==='/api/market'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({fetchedAt:new Date().toISOString(),fed:{ok:true,items:[{title:'Fixture Fed',date:Date.now(),url:'https://www.federalreserve.gov/'}]},bls:{ok:true,items:[]}}));}
if(pathname==='/api/macro'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({fetchedAt:new Date().toISOString(),items:[{name:'Fixture CPI',actual:1,previous:0,period:'2026-01',previousPeriod:'2025-12',unit:'%',forecast:null}]}));}
const file=path.resolve('.', '.'+ (pathname==='/'?'/index.html':pathname));
if(!file.startsWith(process.cwd()+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.statusCode=404;return res.end();}
res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.png')?'image/png':file.endsWith('.webmanifest')?'application/manifest+json':'text/plain');fs.createReadStream(file).pipe(res);
});
(async()=>{
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
browser=await chromium.launch({headless:true});const context=await browser.newContext({viewport:{width:1440,height:900}});const errors=[];
await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
await context.addInitScript(()=>{if(window===window.top&&location.origin!=='null'){try{localStorage.setItem('demoSeen','true');}catch(e){}}});
const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
await page.goto(base+'/demo-terminal.html');await page.locator('#symtabs button').first().waitFor();
await page.locator('#playBtn').click();await page.locator('#vol').fill('0.10');await page.locator('#buyBtn').click();
await page.waitForFunction(()=>document.getElementById('openCount').textContent==='1');
await page.waitForFunction(()=>JSON.parse(localStorage.getItem('demoAcct')).positions.length===1);
await page.reload();await page.waitForFunction(()=>document.getElementById('openCount').textContent==='1');await page.locator('#playBtn').click();
await page.locator('#tbl button.closebtn').first().click();await page.waitForFunction(()=>document.getElementById('openCount').textContent==='0');
await page.locator('[data-v="hist"]').click();assert.ok((await page.locator('#tbl').innerText()).includes('Manual'));
await page.setViewportSize({width:390,height:844});await page.locator('[data-view="quotes"]').click();assert.equal(await page.locator('.watch').isVisible(),true);assert.equal(await page.locator('#chartPanel').isVisible(),false);
await page.locator('#symtabs button').first().click();assert.equal(await page.locator('#chartPanel').isVisible(),true);
await page.locator('[data-view="order"]').click();assert.equal(await page.locator('#orderPanel').isVisible(),true);
await page.locator('[data-view="trade"]').click();assert.equal(await page.locator('#ledgerPanel').isVisible(),true);
await page.setViewportSize({width:1440,height:900});await page.goto(base+'/demo-terminal.html');await page.locator('#symtabs button').first().waitFor();
await page.locator('#zoomIn').click();assert.equal(await page.locator('#zoomReset').innerText(),'125%');
await page.locator('[data-ind="ma"]').click();assert.equal(await page.locator('[data-ind="ma"]').getAttribute('aria-pressed'),'true');await page.waitForFunction(()=>document.querySelector('#indicatorReadout').textContent.includes('MA20'));
await page.locator('[data-ind="rsi"]').click();await page.locator('#oscCanvas').waitFor();await page.locator('#zoomReset').click();assert.equal(await page.locator('#zoomReset').innerText(),'100%');
await page.locator('#alertDetails summary').click();await page.locator('#alertPrice').fill('0.001');await page.locator('#addAlert').click();assert.ok((await page.locator('#alertList').innerText()).includes('Хүрсэн'));await page.locator('#alertList button').first().click();
await page.goto(base+'/exam.html');await page.locator('#length').selectOption('10');await page.locator('#begin').click();for(let i=0;i<10;i++){await page.locator('#options button[data-index="0"]').click();await page.locator('#next').click();}assert.ok((await page.locator('#resultScore').innerText()).includes('10/10'));await page.reload();assert.ok((await page.locator('#attempts').innerText()).includes('10/10'));
await page.goto(base+'/practical.html');const answers=[25,.4,500,580,18,-20,.2,10,6,1.5];for(let i=0;i<answers.length;i++)await page.locator('#cases input').nth(i).fill(String(answers[i]));await page.locator('#grade').click();assert.ok((await page.locator('#score').innerText()).includes('10/10'));
await page.goto(base+'/backtest.html');await page.locator('#sample').click();await page.locator('#run').click();await page.locator('#results').waitFor();assert.ok((await page.locator('#metrics').innerText()).includes('ЗОХИОМОЛ'));
await page.setViewportSize({width:390,height:844});
await page.goto(base+'/journal.html');await page.locator('#symbol').fill('EURUSD');await page.locator('#pnl').fill('20');await page.locator('#risk').fill('10');await page.locator('#setup').fill('Test setup');await page.locator('#save').click();await page.locator('#entries').getByText('Test setup',{exact:false}).waitFor();await page.reload();await page.locator('#filter').selectOption('manual');await page.locator('#entries').getByText('Test setup',{exact:false}).waitFor();await page.goto(base+'/learning.html');await page.locator('#lessons article').first().locator('button').nth(1).click();assert.ok((await page.locator('#progress').innerText()).includes('1/12'));await page.reload();assert.ok((await page.locator('#progress').innerText()).includes('1/12'));
await page.locator('#journal').fill('Test journal');await page.locator('#save').click();await page.reload();assert.equal(await page.locator('#journal').inputValue(),'Test journal');
await page.goto(base+'/replay.html');const csv='timestamp,open,high,low,close\n'+Array.from({length:40},(_,i)=>[1700000000000+i*60000,100,101,99,100].join(',')).join('\n');
await page.locator('#csv').setInputFiles({name:'fixture.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});await page.waitForFunction(()=>document.getElementById('quote').textContent.includes('30 / 40'));await page.locator('#sl').fill('95');await page.locator('#tp').fill('110');await page.locator('#buy').click();await page.locator('#next').click();await page.locator('#close').click();assert.ok((await page.locator('#stats').innerText()).includes('1 хаалт'));
await page.goto(base+'/market.html');await page.getByText('Fixture CPI',{exact:true}).waitFor();await page.getByText('Fixture Fed',{exact:true}).waitFor();
await page.goto(base+'/dashboard.html');await page.locator('#metrics').getByText('1/12',{exact:true}).waitFor();await page.locator('#ask').fill('маржин');await page.locator('#coachForm button').click();await page.locator('#coachAnswer').getByText('Маржин ба хөшүүрэг',{exact:true}).waitFor();await page.locator('#minutes').selectOption('15');assert.ok((await page.locator('#plan').innerText()).includes('минут'));await page.goto(base+'/index.html');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);simulateOffline=true;await context.setOffline(true);await page.goto(base+'/c01.html');assert.ok((await page.locator('body').innerText()).length>300);await page.goto(base+'/exam.html');await page.locator('#bankCount').getByText(/156/).waitFor();await page.goto(base+'/demo-terminal.html');await page.locator('#symtabs button').first().waitFor({state:'attached'});await page.locator('[data-mode="real"]').click();assert.ok((await page.locator('#modeNote').innerText()).includes('Санамсаргүй'));await page.goto(base+'/replay.html');await page.locator('#csv').setInputFiles({name:'offline.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});await page.waitForFunction(()=>document.getElementById('quote').textContent.includes('30 / 40'));await page.goto(base+'/backtest.html');await page.locator('#sample').click();await page.locator('#run').click();await page.locator('#results').waitFor();await page.goto(base+'/market.html');await page.getByRole('heading',{name:'Интернэт холболт байхгүй'}).waitFor();simulateOffline=false;await context.setOffline(false);assert.deepEqual(errors,[]);console.log('Browser smoke passed: desktop, mobile, persistence, learning, replay, market fixtures');
}finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
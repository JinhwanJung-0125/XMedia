const {chromium}=require('playwright-core');
process.chdir(require('node:path').join(__dirname,'..','extension'));
const assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true});
try{
const p=await b.newPage();
await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<main data-testid="primaryColumn"></main>'}));
await p.goto('https://x.com/home');
await p.evaluate(()=>{window.chrome.storage={local:{get:(d,f)=>f({...d,...window.cfg})},onChanged:{addListener:f=>window.changed=f}}});
await p.addStyleTag({path:'feed.css'});
for(const path of ['defaults.js','feed.js'])await p.addScriptTag({path});
const add=rows=>p.evaluate(rows=>rows.forEach(([txt,media])=>document.querySelector('main').insertAdjacentHTML('beforeend','<article data-testid="tweet"><div data-testid="tweetText">'+txt+'</div>'+media+'</article>')),rows);
await add([['chat',''],['photo','<div data-testid="tweetPhoto">photo</div>'],['정 치','<video></video>'],['movie','<video></video>']]);
const count=async n=>{await p.waitForFunction(n=>[...document.querySelectorAll('article')].filter(a=>a.offsetHeight).length===n,n,{timeout:2500})};
await count(2);
await p.getByText('본문 보기').first().click();
await p.getByText('본문 접기').waitFor({timeout:2000});
assert(await p.getByText('photo',{exact:true}).first().isVisible());
await add([['chat2',''],['ok','<video></video>']]);await count(3);
await p.evaluate(()=>history.pushState({},'','/someone'));await count(6);
await p.evaluate(()=>history.pushState({},'','/home'));await count(3);
await p.evaluate(()=>{window.cfg={enabled:false};changed({},'local')});await count(6);
console.log('PASS');
}finally{await b.close()}
})();

const tweet = 'article[data-testid="tweet"]';
const bodyText = '[data-testid="tweetText"]';
const media = '[data-testid="tweetPhoto"],[data-testid="videoPlayer"],[data-testid="videoComponent"],video,img[src*="pbs.twimg.com/media/"]';
const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\s\u200b-\u200d]+/g,'');
let settings, terms, scheduled=false;
const opened = new WeakMap();
function update(a, active) {
  const texts = [...a.querySelectorAll(bodyText)];
  const key = a.querySelector('a[href*="/status/"] time')?.closest('a').pathname || texts[0]?.textContent;
  let blocked = active && !a.querySelector(media);
  if(active && !blocked && settings.politics) {
    const values = [...texts.map(t=>t.textContent), ...Array.from(a.querySelectorAll('[data-testid="tweetPhoto"] img[alt]'),i=>i.alt)];
    blocked = values.some(v=>{const s=normalize(v);return terms.some(w=>s.includes(w))});
  }
  a.toggleAttribute('data-xm-block',blocked);
  const fold = active && !blocked && settings.captions && texts.length>0;
  const expanded = opened.has(a) && opened.get(a)===key;
  a.toggleAttribute('data-xm-fold',fold && !expanded);
  let b = a.querySelector('.xm-toggle');
  if(!fold){b?.remove();return}
  if(!b){
    b=document.createElement('button');
    b.type='button'; b.className='xm-toggle';
    b.onclick=e=>{
      e.preventDefault();e.stopPropagation();
      if(b.getAttribute('aria-expanded')==='true') opened.delete(a);
      else opened.set(a,b.xmKey);
      schedule();
    };
    texts[0].before(b);
  }
  b.xmKey=key;
  b.setAttribute('aria-expanded',String(expanded));
  const label=expanded?'본문 접기':'본문 보기';
  if(b.textContent!==label)b.textContent=label;
}
function refresh(){
  scheduled=false;
  if(!settings)return;
  const active=settings.enabled && /^\/home\/?$/.test(location.pathname);
  document.documentElement.classList.toggle('xm-sidebar',active && settings.sidebar);
  document.querySelectorAll(tweet).forEach(a=>update(a,active && !!a.closest('[data-testid="primaryColumn"]') && !a.closest('[role="dialog"]')));
}
function schedule(){
  if(!scheduled){scheduled=true;requestAnimationFrame(refresh)}
}
function configure(data){
  settings={...defaults,...data};
  terms=settings.words.split(/[,，\n]/).map(normalize).filter(Boolean);
  schedule();
}
chrome.storage.local.get(defaults,configure);
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area==='local')chrome.storage.local.get(defaults,configure);
});
new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['src','alt','data-testid']});
window.addEventListener('popstate',schedule);
window.navigation?.addEventListener('navigatesuccess',schedule);

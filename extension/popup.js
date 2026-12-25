const el=id=>document.getElementById(id);
async function save(key,value){
  try{await chrome.storage.local.set({[key]:value});el('status').textContent='저장됨'}
  catch{el('status').textContent='저장 실패'}
}
chrome.storage.local.get(defaults,data=>{
  for(const key of Object.keys(defaults)){
    const field=el(key), prop=key==='words'?'value':'checked';
    field[prop]=data[key];
    field.oninput=()=>save(key,field[prop]);
  }
  el('reset').onclick=()=>{el('words').value=defaults.words;save('words',defaults.words)};
});

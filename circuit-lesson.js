'use strict';
const {deck, headers, records, fields, toolKey, taskName} = window.electronicsLesson;
const el=id=>document.getElementById(id),form=el('form');
let slide=0;
function drawSlide(){const [title,text,ask]=deck[slide];el('heading').textContent=title;el('bodyText').textContent=text;el('ask').textContent=ask;el('prev').disabled=slide===0;el('next').disabled=slide===deck.length-1;el('position').textContent=(slide+1)+' / '+deck.length}
el('next').onclick=()=>{slide++;drawSlide()};el('prev').onclick=()=>{slide--;drawSlide()};drawSlide();
el('print').onclick=()=>window.print();
const val=n=>form.elements[n].value.trim();
let prior='',id='';
form.onsubmit=e=>{
 e.preventDefault();
 for(const field of form.querySelectorAll('[required]')){if(!field.value.trim()){field.focus();el('status').textContent='빈칸을 작성하세요.';return}}
 if(el('lock') && !el('lock').disabled){el('status').textContent='첫 예상을 확정하세요.';el('lock').focus();return}
 if(visited.size!==records.length){el('status').textContent='모형 기록을 마지막 시점까지 확인하세요.';el('forward').focus();return}
 const answer={type:'practice-answer-v1',tool:toolKey,task:taskName,cls:val('cls'),num:val('num'),name:val('student'),answers:collect()};
 const signature=JSON.stringify(answer);if(prior!==signature){id=crypto.randomUUID();prior=signature}answer.id=id;
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(answer,null,2)],{type:'application/json'}));
 link.href=url;link.download=(taskName+'_'+answer.cls+'_'+answer.num+'_'+answer.name).replace(/[<>:"/\\|?*]/g,'_')+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);el('status').textContent='답안 파일을 내려받았습니다. 선생님이 안내한 곳에 전달하세요.';
};
function renderTable(host,heads,rows){
 const table=document.createElement('table');table.className='log';const head=table.createTHead().insertRow();
 for(const title of heads){const th=document.createElement('th');th.scope='col';th.textContent=title;head.append(th)}
 const body=table.createTBody();for(const values of rows){const row=body.insertRow();for(const v of values)row.insertCell().textContent=v}
 host.replaceChildren(table);
}

const visited=new Set();
let step=0;
function showRecord(){
  visited.add(step);
  const [title,rows]=records[step];
  el('event').textContent=title;
  renderTable(el('liveLog'),headers,rows);
  el('step').textContent=(step+1)+' / '+records.length;
  el('back').disabled=step===0;
  el('forward').disabled=step===records.length-1;
  if(el('chargeGraph'))el('chargeGraph').hidden=step!==records.length-1;
}
el('back').onclick=()=>{step--;showRecord()};
el('forward').onclick=()=>{step++;showRecord()};
if(el('lock')){
  el('lock').onclick=()=>{
    if(!val('guess')){el('lockStatus').textContent='첫 예상과 이유를 적으세요.';el('guess').focus();return}
    el('guess').readOnly=true;
    el('lock').disabled=true;
    el('lockStatus').textContent='첫 예상을 확정했습니다.';
    el('model').hidden=false;
    showRecord();
  };
}else{showRecord()}
function collect(){
  const result=fields.map(([name,title])=>title+' · '+val(name));
  if(el('guess'))result.unshift('재생 전 첫 예상 · '+val('guess'));
  return result;
}

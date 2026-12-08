/* Travel guide AI chat – uses the Cloudflare Worker, no API keys in client code. */
(function(){
'use strict';
const form=document.getElementById('travelBotForm');
const input=document.getElementById('travelBotInput');
const output=document.getElementById('travelBotOutput');
const button=document.getElementById('travelBotSubmit');
const reset=document.getElementById('travelBotReset');
const status=document.getElementById('travelBotStatus');
if(!form||!input||!output||!button||!status)return;
const ENDPOINT='https://morocco-travel-ai.takeda-seiya-0322.workers.dev/chat';
const history=[];
let waiting=false;
function updateStatus(message){status.textContent=message;}
function message(who,text,state){
  const row=document.createElement('div');row.className='travelBotMessage '+(who==='あなた'?'travelBotMine':'travelBotAi');
  const label=document.createElement('span');label.className='travelBotSpeaker';label.textContent=who;
  const content=document.createElement('div');content.className='travelBotMessageBody';content.textContent=text;
  row.append(label,content);if(state)row.setAttribute('data-state',state);
  output.hidden=false;output.append(row);
  return {row,content};
}
function scrollLatest(){output.scrollTop=output.scrollHeight;}
async function ask(question){
 waiting=true;button.disabled=true;input.disabled=true;reset.disabled=true;
 message('あなた',question);
 const pending=message('AI','回答を作成しています…','loading');
 updateStatus('AIが回答を作成中です');scrollLatest();
 try{
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),30000);
  let response;
  try{
   response=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history:history.slice(-12)}),signal:controller.signal});
  }finally{clearTimeout(timer);}
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||'AIへの通信に失敗しました');
  const answer=String(data.answer||'').trim();
  if(!answer)throw new Error('AIから回答が返りませんでした');
  pending.content.textContent=answer;pending.row.removeAttribute('data-state');
  history.push({role:'user',content:question},{role:'assistant',content:answer});
  if(history.length>24)history.splice(0,history.length-24);
  updateStatus('続けて質問できます');
 }catch(error){
  pending.content.textContent=error.name==='AbortError'?'通信がタイムアウトしました。もう一度お試しください。':(error instanceof TypeError?'AIに接続できません。通信環境を確認して再度お試しください。':error.message);
  pending.row.setAttribute('data-state','error');
  updateStatus('回答を取得できませんでした。質問を再送できます');
  input.value=question;
 }finally{
  waiting=false;button.disabled=false;input.disabled=false;reset.disabled=false;scrollLatest();
 }
}
form.addEventListener('submit',event=>{
 event.preventDefault();
 const q=input.value.trim();
 if(waiting||!q)return;
 if(q.length>400){updateStatus('質問は400文字以内で入力してください');return;}
 input.value='';ask(q);
});
reset.addEventListener('click',()=>{
 if(waiting)return;
 history.length=0;output.replaceChildren();output.hidden=true;
 input.value='';updateStatus('会話をリセットしました');input.focus();
});
})();

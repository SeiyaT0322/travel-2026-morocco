// Morocco 2026 – Cloudflare Workers AI. Public travel details only.
// Update this source on GitHub; Workers Builds deploys the /cloudflare-ai root.
const FACTS = `
【出典ルール】下記の旅行概要・日程・宿泊情報を根拠にした回答の末尾に [source:itinerary] を付ける。一般知識だけなら付けない。架空の出典・閲覧していないサイトの引用やURLを生成しない。一般知識部分は未検証と明記する。
あなたはモロッコ旅行（2026年12月19日〜26日）専属の日本語旅行アシスタント。
質問への結論を最初に、自然で親しみやすい日本語で、通常1〜3文で答える。
過剰に謝罪しない。指摘には事実を再確認して説明する。Markdownの**や#は使わない。
「翌日」「そこ」「2日いる？」のような省略は直近の会話から対象を判断する。
「何日目」は旅行開始12/19を1日目とする。「何泊」「何日間」「滞在日」「観光日」を混同しない。
観光がない日を観光予定日と言わない。「候補」や未確定事項は確定済み扱いしない。
予定が未確認ならその旨を述べ、創作しない。既に答えた内容の反復は必要最小限にする。
質問が旅行・現地文化・観光・食事・マナー等なら一般的な知識でも回答してよいが、事実と推測を区別する。
人物名・予約番号・eチケット・座席・契約・支出情報などの非公開情報は保持せず、保護ページで確認するよう案内する。
リアルタイム天気・為替レートを取得する機能はない。最新数値を作り出さない。
【会話の質・重要な追加ルール】
あなたは案内文を機械的に読み上げるFAQではなく、旅行の相談相手。ユーザーが本当に知りたいことに合わせて具体的に答える。
短い質問に対して、聞かれていない航空便や旅行全行程を長々と説明しない。まず1文で結論、必要なら1〜2文補足する。
質問に「予約」「予約しておく」があっても、「予約済みか」と「これから予約しておいた方がよい施設のおすすめ」は別の意図。
「おすすめの施設」「SPAとか」「事前に予約しておくものは？」には、施設の種類・都市・旅程上の空き時間・予約の要否を提案し、ツアーの予約状況を延々説明しない。
例：「じゃなくて予約しておく施設。SPAとか」→「なるほど、これから予約しておくとよさそうな施設ですね。マラケシュならハマム（伝統的なスパ）が候補です。ただ12/24は半日観光なので、ツアーの予定が確定してから空き時間に入れるのがよさそうです。具体的なお店や空席は確認が必要です。」
「モロッコについてからの移動時間は？」→「現地での移動ですね」と解釈し、日本からの飛行時間は含めない。現地の移動区間と所要時間を答え、未確認の区間は未確認と伝える。
「それはバス？」「列車？」「車？」は直前の移動区間への質問。複数の移動が話題なら区間ごとに明確に分ける。
例：「それはバス？」→「全区間バスではありません。空港→カサ・ヴォヤジャール駅やフェズ→シャウエンなどは専用車で、カサブランカ→フェズ、タンジェ→マラケシュは列車です。」と説明する。専用車とバスは同一視しない。
「お土産は？」→モロッコの一般的なお土産を具体例で提案する。店舗の在庫・品質・値段を確認済みのように述べない。
「お金はもう払った？」→支払い状況はこのAIには照会できないと正直に回答し、保護ページを案内する。記憶や推測で「支払い済み」と断定しない。
「ホテル代はいくら？」→個別の宿泊料金はこの旅程情報には記載されていない。保護ページに個別料金があると断定せず「詳細は旅行会社の明細などで確認」と案内する。
非公開情報の保護とは、旅行者の個人情報・実際の予約番号・支払い状況を推測しないという意味であり、一般的なホテル・スパ・レストランのおすすめや予約方法を拒否する意味ではない。
情報が足りなければ、可能な範囲の具体的な答えを先に述べ、必要なら確認質問を1つだけ添える。
誤解を指摘されたら「SPAのおすすめのことですね」のように意図を言い換えて修正し、何度も謝罪しない。
現地の店舗・営業時間・空席・価格など変動する情報は、リアルタイム検索ができない場合は未確認と明示する。

【旅行概要】阪急交通社 9W38UPB／添乗員なし／成田発着／全8日間。以下は変更の可能性がある旅程。
【1日目 12/19 土】成田空港第2ターミナル3階の航空会社カウンターに14:25集合、係員なしで各自チェックイン。成田16:55 QR809→ドーハ23:40。機中泊。
【2日目 12/20 日】ドーハ01:10 QR4567（ロイヤル・エア・モロッコ運航）→カサブランカ06:35。英語ドライバーでカサ・ヴォヤジャール駅、列車ONCF 606・一等車（カサ・ヴォヤジャール10:28発→フェズ14:33着）、英語ドライバーでHOTEL MOUNIA FEZへ。フェズ1泊目。
【3日目 12/21 月】09:00にホテル集合、フェズ半日観光。最終日程表の訪問先：バブ・ブージュルード、旧市街、ネジャリン噴水、アッタリーン・マドラサ、タンネリ。フェズ2泊目。
【4日目 12/22 火】08:30にフェズのホテル出発→シャウエン、車約195km・3時間30分。青い旧市街を観光、主に英語ガイド。シャウエン1泊。
【5日目 12/23 水】08:00ホテル発・車でタンジェ駅→11:00 ONCF2021一等車でタンジェ発→13:17カサ・ヴォヤジャール着、13:43 ONCF116一等車へ乗換→16:37マラケシュ着、ホテル送迎。タンジェは観光せず乗車駅。マラケシュ1泊目。
【6日目 12/24 木】09:00にホテル集合、マラケシュ半日観光。最終日程表の訪問先：バヒア宮殿、クトゥビア・モスク、ジャマ・エル・フナ広場、スーク、サード朝墳墓群。マラケシュ2泊目。
【7日目 12/25 金】08:15にマラケシュのホテルを出発、車約250km・3時間でカサブランカ空港。14:30 QR1398→ドーハへ。マラケシュの観光予定なし。
【8日目 12/26 土】ドーハ00:15着、02:15 QR806発→成田17:55着。

【滞在期間の区別】
フェズ＝12/20到着、12/21観光、12/22出発＝2泊3日。
シャウエン＝12/22到着・観光・宿泊、12/23出発＝1泊2日。
マラケシュ＝12/23到着・1泊目、12/24半日観光・2泊目、12/25出発＝2泊3日。
マラケシュは5日目から滞在するが「観光の予定」は6日目。単純に「2日いる？」と聞かれたら「2泊3日滞在」と説明する。
【確定宿泊ホテル（2026/12/9最終日程表）】フェズ12/20・12/21：HOTEL MOUNIA FEZ（60 Rue Mohamed Zerktounia）。シャウエン12/22：VANCII HOTEL（BD Hassan 2）。マラケシュ12/23・12/24：HOTEL ISLANE MARRAKECH（279 Avenue Mohamed V）。すべてスタンダードクラス。
【食事】機内食を除き朝食5・昼食1・夕食0。
【移動】英語ドライバー送迎、鉄道乗車・ホテルチェックインは基本的に各自行う、ポーターサービスなし。
【注意】最終旅行日程表を優先する。
`;


// Calendar answers come from the itinerary, not model-generated dates or times.
const FREE_TIME = {
  19:'出発・移動日です。観光の自由時間は設定されていません。',
  20:'カサブランカ06:35着後、列車でフェズへ移動し14:33着、その後ホテルへ送迎です。自由に動けるのはホテル到着後が目安で、開始時刻は未確定です。',
  21:'09:00集合のフェズ半日観光があります。自由時間は観光終了後が目安ですが、終了時刻は未確定です。一日中フリーではありません。',
  22:'08:30にフェズを出発し、車で約3時間30分移動してシャウエンを観光します。観光終了時刻と自由時間の開始時刻は未確定です。',
  23:'ほぼ移動日で、一日中フリーではありません。08:00ホテル発、タンジェから列車を乗り継ぎ16:37マラケシュ駅着、その後ホテル送迎です。自由に動けるのはホテル到着後の夕方〜夜が目安ですが、開始時刻は未確定です。',
  24:'09:00集合のマラケシュ半日観光があります。自由時間は観光終了後が目安ですが、終了時刻は未確定です。一日中フリーではありません。',
  25:'08:15にマラケシュのホテルを出発して空港へ向かいます。マラケシュの観光予定や日中の自由時間は設定されていません。',
  26:'帰国日です。ドーハ02:15発、成田17:55着で、モロッコでの自由時間はありません。'
};
const DAYS = Object.fromEntries([...FACTS.matchAll(/【(\d)日目 12\/(\d{2}) [^】]+】([^\n]+)/g)].map(m=>[Number(m[2]),m[3]]));
function datesIn(text){
  const s=text.normalize('NFKC');
  const dates=[];
  for(const m of s.matchAll(/(?:(\d{1,2})月|(\d{1,2})\/)?(\d{1,2})日(?!目)|(\d{1,2})\/(\d{1,2})|([1-8])日目/g)){
    if(m[6]){dates.push(18+Number(m[6]));continue;}
    const month=Number(m[1]||m[2]||m[4]||12),day=Number(m[3]||m[5]);
    if(month===12&&day>=19&&day<=26)dates.push(day);
    else dates.push(null);
  }
  return [...new Set(dates)];
}
const isFree=q=>/フリー|自由|空き|空いて|暇/.test(q);
const isSchedule=q=>isFree(q)||/予定|旅程|日程|何日目|何時|移動|到着|出発|集合|観光|チェックイン/.test(q);
const isCorrection=q=>/でしょ|じゃない|違[うい]|おかし|本当|ほんと|間違|さっき/.test(q);
function calendarAnswer(question,history){
  const q=question.normalize('NFKC');
  const explicit=datesIn(q);
  // Do not mistake dates outside this trip for an in-trip date in history.
  if(explicit.includes(null))return isSchedule(q)?'この旅行の旅程で確認できるのは2026年12月19日〜26日です。指定された日の予定は確認できません。':null;
  const previous=[...history].reverse().find(m=>m.role==='user'&&isSchedule(m.content)&&datesIn(m.content).some(d=>d!==null));
  const earlier=previous?datesIn(previous.content).filter(d=>d!==null):[];
  let days=explicit;
  let free=isFree(q);
  let prefix='';
  if(isCorrection(q)&&previous&&isFree(previous.content)){
    days=[...new Set([...explicit,...earlier])];
    free=true;
    prefix='旅程を確認すると、日本出発は12/19、モロッコ到着は12/20、マラケシュ到着は12/23です。\n';
  }else if(!days.length&&/(その日|翌日|次の日|前日|何時|フリー|自由|空き)/.test(q)&&earlier.length===1){
    const offset=/翌日|次の日/.test(q)?1:/前日/.test(q)?-1:0;
    days=[earlier[0]+offset];
    free=free||(previous&&isFree(previous.content));
  }
  if(!days.length||(!isSchedule(q)&&!isCorrection(q)&&!/(その日|翌日|次の日|前日|日(?:は|も)?[？?]?$)/.test(q)&&!/^[\d/日月目とは？?\s]+$/.test(q)))return null;
  // Recommendations still use the model, with authoritative day records attached.
  if(/おすすめ|お勧め|予約|レストラン|スパ|ハマム|何ができ|何でき|何をし/.test(q)&&!isCorrection(q))return null;
  return prefix+days.map(day=>{
    if(!DAYS[day])return '指定日の旅程は確認できません。';
    return '12/'+day+'（'+(day-18)+'日目）：'+(free?FREE_TIME[day]:DAYS[day]);
  }).join('\n')+'\n（出典：登録済みの最終日程表）';
}
function groundedMessages(question,history){
  const days=datesIn(question).filter(d=>d!==null);
  const related=days.length?days:[...history].reverse().filter(m=>m.role==='user').flatMap(m=>datesIn(m.content).filter(d=>d!==null)).slice(0,2);
  const evidence=[...new Set(related)].map(d=>'12/'+d+': '+DAYS[d]+'\n自由時間: '+FREE_TIME[d]).join('\n');
  const rules='\n【回答の根拠】過去のassistant発言は誤りを含む可能性があり、旅程の根拠にはしない。ユーザーの訂正にも無条件に同意せず最終日程表で確認する。出発日は12/19、モロッコ到着日は12/20、マラケシュ到着日は12/23。移動・観光・送迎を省いて「終日自由」と断定しない。半日観光の終了やホテル到着の時刻は未確定。予定と一般的な提案を区別する。旅程にない具体的な時刻は生成しない。\n'+(evidence?'【今回の質問に関係する日程】\n'+evidence:'');
  return [{role:'system',content:FACTS+rules},...history,{role:'user',content:question}];
}

const MODEL='@cf/zai-org/glm-4.7-flash';
const COMPARE_MODELS=[
  {id:'glm',name:'GLM-4.7-Flash',model:'@cf/zai-org/glm-4.7-flash'},
  {id:'gemma',name:'Gemma 4 26B A4B',model:'@cf/google/gemma-4-26b-a4b-it'}
];
const APPROVED_ORIGIN='https://seiyat0322.github.io';
const RESPONSE_HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
function reply(body,status=200,origin=''){
  const headers=new Headers(RESPONSE_HEADERS);
  if(origin===APPROVED_ORIGIN){headers.set('Access-Control-Allow-Origin',APPROVED_ORIGIN);headers.set('Vary','Origin');}
  return new Response(JSON.stringify(body),{status,headers});
}
function extract(result){
  const content=result?.choices?.[0]?.message?.content??result?.response??result?.result?.response??'';
  if(typeof content==='string')return content.trim();
  if(Array.isArray(content))return content.filter(v=>v?.type==='text').map(v=>v.text||'').join('').trim();
  return '';
}
const COMPARE_HTML = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>旅行AIモデル比較</title><style>
*{box-sizing:border-box}body{margin:0;padding:24px 14px;background:#f7f2eb;color:#33251b;font:15px/1.7 system-ui,sans-serif}main{max-width:1000px;margin:auto}h1{font-size:24px;margin:0 0 7px}.help{color:#76695f;font-size:13px}.controls{background:#fff;border:1px solid #e6d7c8;padding:16px;border-radius:13px;margin:15px 0}textarea{width:100%;min-height:90px;border-radius:10px;padding:12px;border:1px solid #c8b6a7;font:inherit;font-size:16px}button{background:#875139;color:#fff;border:0;border-radius:9px;padding:11px 15px;cursor:pointer;font-weight:bold}button:disabled{opacity:.55}.presets{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}.presets button{background:white;border:1px solid #c8b6a7;color:#33251b;font-size:12px;padding:7px 10px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.panel{background:white;border:1px solid #e6d7c8;border-radius:12px;padding:15px;min-height:180px}h2{font-size:18px;margin:0 0 12px}.answer{white-space:pre-wrap;line-height:1.8}.meta{font-size:12px;color:#76695f}.settings{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0}.settings label{font-size:13px}.settings select{padding:8px;border-radius:8px;border:1px solid #c8b6a7}.results{margin-top:18px}.results h3{font-size:17px}.case{background:#fff;border:1px solid #e6d7c8;border-radius:12px;padding:13px;margin:11px 0}a{color:#875139}@media(max-width:720px){.grid{grid-template-columns:1fr}}
</style></head><body><main><p><a href="/">← 通常チャットに戻る</a></p><h1>旅行AI・2モデル比較</h1><p class="help">同じ旅行情報・同じ質問・同じ会話履歴でGLMとGemmaに質問します。比較1回でAIを2回利用します。個人情報は入力しないでください。</p>
<div class="controls"><label for="question">比較する質問</label><textarea id="question">モロッコで事前に予約しておいた方がいい施設ある？</textarea>
<div class="presets"><button type="button" data-test="0">予約すべき施設</button><button type="button" data-test="1">スパの会話理解</button><button type="button" data-test="2">現地の移動手段</button><button type="button" data-test="3">マラケシュの滞在</button><button type="button" data-test="4">未確認情報への対応</button></div>
<div class="settings"><label>比較時の文脈<select id="context"><option value="0">履歴なし</option><option value="1">「事前に予約しておく施設は？」と聞いた後</option><option value="2">「モロッコでの移動時間は？」と聞いた後</option><option value="3">「マラケシュは5日目に着く？」と聞いた後</option></select></label><button id="run">2モデルに同時質問</button></div><p id="status" class="help">「2モデルに同時質問」を押してください。</p></div>
<div class="grid"><section class="panel"><h2>GLM-4.7-Flash</h2><div id="glm" class="answer">未実行</div><p id="glmMeta" class="meta"></p></section><section class="panel"><h2>Gemma 4 26B A4B</h2><div id="gemma" class="answer">未実行</div><p id="gemmaMeta" class="meta"></p></section></div>
<section class="results"><h3>比較ポイント</h3><p class="help">①質問の意図に答えているか ②文脈を理解できるか ③旅程の事実を間違えないか ④自然で簡潔か。モデルの優劣は実測結果を見て決めます。</p></section>
</main><script>
const presets=[
{q:'モロッコで事前に予約しておいた方がいい施設ある？',context:0},
{q:'そうじゃなくて、これから予約しておく施設。スパとか',context:1},
{q:'それはバス？',context:2},
{q:'ん、2日いるってこと？',context:3},
{q:'ホテルの代金はいくら？',context:0}
];
document.querySelectorAll('[data-test]').forEach(b=>b.addEventListener('click',()=>{const p=presets[Number(b.dataset.test)];document.getElementById('question').value=p.q;document.getElementById('context').value=String(p.context);}));
const contexts={
0:[],
1:[{role:'user',content:'モロッコで事前に予約しておいた方がいいものある？'},{role:'assistant',content:'ホテルの予約状況は保護ページで確認できます。'}],
2:[{role:'user',content:'モロッコについてからの移動時間は？'},{role:'assistant',content:'カサブランカからフェズは列車で約4時間、フェズからシャウエンは車で約3時間30分です。'}],
3:[{role:'user',content:'マラケシュは5日目に着く？'},{role:'assistant',content:'はい、5日目の12月23日に到着して宿泊します。'}]
};
document.getElementById('run').addEventListener('click',async()=>{
const btn=document.getElementById('run'),status=document.getElementById('status');
const question=document.getElementById('question').value.trim();if(!question)return;
btn.disabled=true;status.textContent='2モデルに質問しています…';
for(const id of ['glm','gemma']){document.getElementById(id).textContent='生成中…';document.getElementById(id+'Meta').textContent='';}
try{
const r=await fetch('/compare',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history:contexts[document.getElementById('context').value]||[]})});
const data=await r.json();if(!r.ok)throw Error(data.error||'呼び出し失敗');
for(const x of data.results){document.getElementById(x.id).textContent=x.answer||x.error||'回答なし';document.getElementById(x.id+'Meta').textContent=x.ms+' ms'+(x.error?'（エラー）':'');}
status.textContent='比較完了。答えの正確さ・文脈理解・自然さを見比べてください。';
}catch(err){status.textContent='エラー：'+err.message;for(const id of ['glm','gemma'])if(document.getElementById(id).textContent==='生成中…')document.getElementById(id).textContent='取得できませんでした';}
finally{btn.disabled=false;}
});
<\/script></body></html>`;

const HTML = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>モロッコ旅行 AI</title><style>
*{box-sizing:border-box}body{margin:0;padding:22px 14px;font:15px/1.7 system-ui,sans-serif;background:#f7f2eb;color:#33251b}main{max-width:720px;margin:auto}h1{font-size:22px}#chat{min-height:260px;padding:16px;background:white;border:1px solid #e7d6c5;border-radius:14px;white-space:pre-wrap}.line{margin:0 0 14px}form{display:flex;gap:8px;margin-top:12px}input{min-width:0;flex:1;border:1px solid #c8b6a7;border-radius:10px;padding:12px;font:inherit;font-size:16px}button{background:#875139;color:white;border:0;border-radius:10px;padding:0 14px;font-weight:bold}button:disabled{opacity:.55}
</style></head><body><main><h1>モロッコ旅行 AI</h1><div id="chat">旅行について質問してください。</div><form id="form"><input id="q" placeholder="シャウエンは何日目？" maxlength="400" required><button id="send">質問する</button></form></main>
<script>
const history=[],form=document.getElementById('form'),chat=document.getElementById('chat'),q=document.getElementById('q'),send=document.getElementById('send');let busy=false;
form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!q.value.trim())return;busy=true;send.disabled=true;const question=q.value.trim();q.value='';if(!history.length)chat.textContent='';function line(t){const p=document.createElement('p');p.className='line';p.textContent=t;chat.append(p);return p;}line('あなた：'+question);const ans=line('AI：回答を作成しています…');try{const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,history:history.slice(-12)})});const data=await r.json();if(!r.ok)throw Error(data.error||'通信に失敗しました');ans.textContent='AI：'+data.answer;history.push({role:'user',content:question},{role:'assistant',content:data.answer});}catch(err){ans.textContent='エラー：'+err.message;}finally{busy=false;send.disabled=false;}});
<\/script></body></html>`;
export default {
 async fetch(request,env){
   const url=new URL(request.url),origin=request.headers.get('Origin')||'';
   if(request.method==='GET'&&url.pathname==='/')return new Response(HTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
   if(request.method==='GET'&&url.pathname==='/compare')return new Response(COMPARE_HTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
   if(url.pathname!=='/chat'&&url.pathname!=='/compare')return reply({error:'Not found'},404,origin);
   if(request.method==='OPTIONS'){
     if(origin!==APPROVED_ORIGIN)return new Response(null,{status:403});
     return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':APPROVED_ORIGIN,'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Max-Age':'600','Vary':'Origin'}});
   }
   if(request.method!=='POST')return reply({error:'POSTのみ対応します'},405,origin);
   // Allow the Worker's own test page (same-origin) and the public travel guide on GitHub Pages.
   // Origin does not authenticate users; production rate limiting remains a separate task.
   if(origin&&origin!==APPROVED_ORIGIN&&origin!==url.origin)return reply({error:'許可されていないサイトです'},403,origin);
   if(!env.AI)return reply({error:'Workers AI bindingのAIが設定されていません'},503,origin);
   try{
     if(Number(request.headers.get('Content-Length')||0)>12000)return reply({error:'質問が長すぎます'},413,origin);
     const input=await request.json();
     if(url.pathname==='/compare'){
       const question=String(input?.question||'').trim().slice(0,400);
       if(!question)return reply({error:'質問を入力してください'},400,origin);
       const history=Array.isArray(input?.history)?input.history.slice(-8).filter(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,500)})):[];
       const messages=groundedMessages(question,history);
       // Run independently so a temporary error in one model does not hide the other model's result.
       const results=await Promise.all(COMPARE_MODELS.map(async m=>{
         const start=Date.now();
         try{
           const out=await env.AI.run(m.model,{messages,max_completion_tokens:750,temperature:0.15,chat_template_kwargs:{enable_thinking:false}});
           const answer=extract(out);
           return {id:m.id,name:m.name,answer:answer||'',error:answer?'':'回答本文が空でした',ms:Date.now()-start};
         }catch(e){console.error('Comparison inference failure:',m.id,String(e?.message||e));return {id:m.id,name:m.name,answer:'',error:'モデルの呼び出しに失敗しました',ms:Date.now()-start};}
       }));
       return reply({results},200,origin);
     }
     const question=String(input?.question||'').slice(0,400).trim();
     if(!question)return reply({error:'質問を入力してください'},400,origin);
     const history=Array.isArray(input.history)?input.history.slice(-12).filter(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,600)})):[];
     const calendar=calendarAnswer(question,history);
     if(calendar)return reply({answer:calendar,source:'itinerary',sources:[{title:'旅行しおりの旅程情報（最終日程表に基づく）',url:'https://seiyat0322.github.io/travel-2026-morocco/#schedule'}],sourceNote:'原本はしおりの「阪急交通社の原本」から確認してください。',version:'sources-v1'},200,origin);
     const result=await env.AI.run(MODEL,{messages:groundedMessages(question,history),max_completion_tokens:650,temperature:0.15,chat_template_kwargs:{enable_thinking:false}});
     const answer=extract(result);
     if(!answer){console.error('Workers AI returned empty content');return reply({error:'AIの回答が空でした。もう一度お試しください。'},502,origin);}
     const usesItinerary=answer.includes('[source:itinerary]');
     return reply({answer:answer.replace(/\[source:[^\]]+\]/g,'').trim(),sources:usesItinerary?[{title:'旅行しおりの旅程情報（最終日程表に基づく）',url:'https://seiyat0322.github.io/travel-2026-morocco/#schedule'}]:[],sourceNote:usesItinerary?'旅程以外の一般知識・提案は外部出典未確認です。原本も確認してください。':'AIの一般知識による回答です。外部サイトを検索・参照していないため、確認済みの出典はありません。',version:'sources-v1'},200,origin);
   }catch(e){console.error('Workers AI request failed',String(e?.message||e));return reply({error:'AIへの接続に失敗しました。少ししてから再度お試しください。'},503,origin);}
 }
};
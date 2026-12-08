/**
 * 旅行支出管理 API - 既存のGoogleスプレッドシートに紐付けるGAS用。
 * 1) スプレッドシート→拡張機能→Apps Script に貼り付け
 * 2) setupExpenseSecret を1回実行。実行ログに表示される長い鍵を控える
 * 3) デプロイ→新しいデプロイ→ウェブアプリ→「自分として実行」「全員（Anyone）」
 * 4) Webアプリ URL を Cloudflare Worker の GAS_EXPENSE_URL に設定
 * 5) 鍵を Cloudflare Worker の EXPENSE_GAS_SECRET に設定
 * !! このファイルに鍵や旅行者の個人情報を直接書かないでください。
 */
const EXP = {sheet:"支出データ", trip:"モロッコ2026",
  cats:["食事","交通","お土産","チケット","その他","宿泊"],
  currencies:["MAD","JPY"]};
function setupExpenseSecret(){
  const bytes=Array.from({length:32},()=>Math.floor(Math.random()*256));
  const secret=bytes.map(n=>n.toString(16).padStart(2,"0")).join("");
  PropertiesService.getScriptProperties().setProperty("EXPENSE_GAS_SECRET",secret);
  console.log("CloudflareのEXPENSE_GAS_SECRETに設定してください: "+secret);
  return "設定しました。実行ログを確認してください";
}
function doGet(){return json_({ok:false,error:"POSTのみ対応します"});}
function doPost(e){
  try{
    if(!e || !e.postData || !e.postData.contents)throw Error("リクエストが空です");
    const req=JSON.parse(e.postData.contents);
    const expected=PropertiesService.getScriptProperties().getProperty("EXPENSE_GAS_SECRET");
    if(!expected||typeof req.secret!=="string"||req.secret!==expected)throw Error("認証できません");
    const action=String(req.action||"");
    const payload=req.payload||{};
    if(action==="list")return json_({ok:true,items:list_()});
    if(!["create","update","delete"].includes(action))throw Error("不正な操作");
    const lock=LockService.getScriptLock();lock.waitLock(20000);
    try{
      const result=action==="create"?create_(payload):action==="update"?update_(payload):remove_(payload);
      SpreadsheetApp.flush();
      return json_({ok:true,item:result});
    }finally{lock.releaseLock();}
  }catch(err){return json_({ok:false,error:String(err.message||"処理に失敗しました")});}
}
function json_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
function sheet_(){
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  if(!ss)throw Error("スプレッドシートに紐付けたApps Scriptから実行してください");
  const sh=ss.getSheetByName(EXP.sheet);
  if(!sh)throw Error("「支出データ」シートがありません");
  return sh;
}
function safeText_(v,max){
  let s=String(v==null?"":v).trim().slice(0,max);
  if(/^[=+@]/.test(s))s="'"+s; // スプレッドシートの数式として実行させない
  return s;
}
function validate_(p){
  const date=String(p.date||"");
  if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date+"T12:00:00Z"))||new Date(date+"T12:00:00Z").toISOString().slice(0,10)!==date)throw Error("日付が不正です");
  const payer=safeText_(p.payer,80);if(!payer)throw Error("支払者を入力してください");
  const category=safeText_(p.category,30);if(!EXP.cats.includes(category))throw Error("費目を選択してください");
  const currency=String(p.currency||"");if(!EXP.currencies.includes(currency))throw Error("通貨を選択してください");
  const amount=Number(p.amount);if(!Number.isFinite(amount)||amount<=0||amount>1000000000)throw Error("金額が不正です");
  return {date,payer,category,currency,amount, memo:safeText_(p.memo,400)};
}
function rate_(currency,original){
  if(currency==="JPY")return {rate:1,date:"JPY"};
  if(original&&original.currency===currency&&Number(original.rate)>0)return {rate:Number(original.rate),date:String(original.rateDate||"")};
  try{
    const res=UrlFetchApp.fetch("https://api.frankfurter.dev/v2/rate/MAD/JPY",{muteHttpExceptions:true});
    if(res.getResponseCode()!==200)throw Error("応答コード "+res.getResponseCode());
    const x=JSON.parse(res.getContentText());
    if(!Number.isFinite(Number(x.rate))||Number(x.rate)<=0)throw Error("レートが不正");
    return {rate:Number(x.rate),date:String(x.date||"")};
  }catch(e){throw Error("為替レートを取得できません。通信状況を確認して再度登録してください");}
}
function toItem_(r){
  const date = r[2] instanceof Date ? Utilities.formatDate(r[2],"Asia/Tokyo","yyyy-MM-dd") : String(r[2]||"");
  return {trip:String(r[0]||""),id:String(r[1]||""),date:date,payer:String(r[3]||""),category:String(r[4]||""),memo:String(r[5]||""),currency:String(r[6]||""),
  amount:Number(r[7]||0),rate:Number(r[8]||0),yen:Number(r[9]||0),createdAt:String(r[10]||""),updatedAt:String(r[11]||""),status:String(r[12]||""),rateDate:String(r[13]||"")};
}
function list_(){
  const sh=sheet_(),last=sh.getLastRow();if(last<3)return [];
  const data=sh.getRange(3,1,last-2,14).getValues();
  return data.filter(r=>r[1]&&r[0]===EXP.trip&&r[12]==="有効").map(toItem_).reverse();
}
function rowForId_(sh,id){
  if(!id||id.length>100)throw Error("支出IDが不正です");
  const last=sh.getLastRow();if(last<3)throw Error("明細が見つかりません");
  const ids=sh.getRange(3,2,last-2,1).getValues();
  const idx=ids.findIndex(x=>String(x[0])===id);
  if(idx<0)throw Error("明細が見つかりません");
  const row=idx+3;
  const v=sh.getRange(row,1,1,14).getValues()[0];
  if(v[0]!==EXP.trip||v[12]!=="有効")throw Error("この明細は変更できません");
  return {row,v};
}
function stamp_(){return Utilities.formatDate(new Date(),"Asia/Tokyo","yyyy-MM-dd HH:mm:ss");}
function write_(sh,row,item,createdAt){
  const yen=item.currency==="JPY"?item.amount:Math.round(item.amount*item.rate*100)/100;
  const values=[EXP.trip,item.id,item.date,item.payer,item.category,item.memo,item.currency,item.amount,item.rate];
  sh.getRange(row,1,1,9).setValues([values]);
  sh.getRange(row,11,1,4).setValues([[createdAt,stamp_(),"有効",item.rateDate]]);
  // J列はシートのARRAYFORMULAが計算するため変更しない
  return Object.assign({},item,{trip:EXP.trip,yen,createdAt,status:"有効"});
}
function create_(p){
  const v=validate_(p),rate=rate_(v.currency);
  const sh=sheet_(),id=Utilities.getUuid();
  const row=Math.max(3,sh.getLastRow()+1),now=stamp_();
  return write_(sh,row,Object.assign(v,rate,{id,rateDate:rate.date}),now);
}
function update_(p){
  const sh=sheet_(),record=rowForId_(sh,String(p.id||""));
  const v=validate_(p);
  // 通貨が同じで「レートを再取得」指定がない場合、登録時レートを固定
  const old={currency:String(record.v[6]),rate:Number(record.v[8]),rateDate:String(record.v[13]||"")};
  const rate=rate_(v.currency,p.refreshRate?null:old);
  return write_(sh,record.row,Object.assign(v,rate,{id:String(p.id),rateDate:rate.date}),String(record.v[10]));
}
function remove_(p){
  const sh=sheet_(),record=rowForId_(sh,String(p.id||""));
  sh.getRange(record.row,13).setValue("削除");
  sh.getRange(record.row,12).setValue(stamp_());
  return {id:p.id,status:"削除"};
}

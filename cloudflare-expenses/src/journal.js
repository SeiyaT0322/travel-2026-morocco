import { b2Bucket } from './b2.js';
// Private diary and album in Backblaze B2.
const PREFIX='morocco-2026/';
const dates=Array.from({length:8},(_,i)=>'2026-12-'+(19+i));
const people=['誠也','ひなの'];
const json=(v,status=200)=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
const idOK=id=>typeof id==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);
const text=(v,n)=>String(v??'').slice(0,n);
const metaKey=id=>PREFIX+'meta/'+id;
const photoKey=id=>PREFIX+'photos/'+id;
const thumbKey=id=>PREFIX+'thumbs/'+id;
function decode(v,max){if(typeof v!=='string'||v.length>Math.ceil(max/3)*4+8||!/^[A-Za-z0-9+/=]+$/.test(v))throw Error('画像サイズまたは形式が不正です');const b=Uint8Array.from(atob(v),c=>c.charCodeAt(0));if(!b.length||b.length>max)throw Error('画像が大きすぎます');return b;}
const mimeTypes=['image/jpeg','image/png','image/webp','image/heic','image/heif'];
function validImage(b,m){return m==='image/jpeg'?b[0]===255&&b[1]===216:m==='image/png'?b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71:m==='image/webp'?String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP':String.fromCharCode(...b.slice(4,8))==='ftyp';}
async function listAll(bucket,prefix){const out=[];let cursor;do{const x=await bucket.list({prefix,cursor,limit:500,include:['customMetadata']});out.push(...x.objects);cursor=x.truncated?x.cursor:undefined;}while(cursor);return out;}
function metadata(o){const m=o.customMetadata||{};return {id:o.key.split('/').pop(),date:m.date,person:m.person,name:m.name,mime:m.mime,bytes:Number(m.bytes)||0,thumbBytes:Number(m.thumbBytes)||0,comment:m.comment||'',uploadedAt:m.uploadedAt};}
export async function journal(request,env){
 try{
 const b=await b2Bucket(env);
  if(Number(request.headers.get('Content-Length')||0)>29000000)return json({ok:false,error:'画像が大きすぎます（原本20MBまで）'},413);
  const body=await request.text();if(body.length>29000000)return json({ok:false,error:'画像が大きすぎます'},413);
  const {action,payload:p={}}=JSON.parse(body);
  if(action==='list'){
   const [photos,notes]=await Promise.all([listAll(b,PREFIX+'meta/'),listAll(b,PREFIX+'notes/')]);
   const records=await Promise.all(notes.map(async o=>{const v=await b.get(o.key);return v?await v.json():null;}));
   const items=photos.map(metadata).sort((a,c)=>c.date.localeCompare(a.date)||c.uploadedAt.localeCompare(a.uploadedAt));
   return json({ok:true,photos:items,notes:records.filter(Boolean),bytes:await b.usage()});
  }
  if(action==='saveNote'){
   if(!dates.includes(p.date)||!people.includes(p.person))throw Error('日付・記録者を確認してください');
   const note={date:p.date,person:p.person,events:text(p.events,4000),memo:text(p.memo,8000),rating:Math.max(0,Math.min(5,Math.round(Number(p.rating)||0))),updatedAt:new Date().toISOString()};
   await b.put(PREFIX+'notes/'+note.date+'/'+people.indexOf(note.person)+'.json',JSON.stringify(note),{httpMetadata:{contentType:'application/json'}});return json({ok:true,note});
  }
  if(!idOK(p.id))throw Error('写真IDが不正です');
  if(action==='upload'){
   if(!dates.includes(p.date)||!people.includes(p.person)||!mimeTypes.includes(p.mime))throw Error('日付・撮影者・画像形式を確認してください');
   const existing=await b.head(metaKey(p.id));if(existing)return json({ok:true,photo:metadata(existing)});
   const image=decode(p.image,20*1024*1024),thumb=decode(p.thumb,512*1024);
   if(!validImage(image,p.mime)||!validImage(thumb,'image/jpeg'))throw Error('画像形式が不正です');
   if(await b.usage()+image.length+thumb.length+16384>9000000000)throw Error('保存容量の上限（9GB）に達しました');
   const m={date:p.date,person:p.person,name:text(p.name,120),mime:p.mime,bytes:String(image.length),thumbBytes:String(thumb.length),comment:text(p.comment,300),uploadedAt:new Date().toISOString()};
   await b.put(photoKey(p.id),image,{httpMetadata:{contentType:p.mime}});
   await b.put(thumbKey(p.id),thumb,{httpMetadata:{contentType:'image/jpeg'}});
   await b.put(metaKey(p.id),'',{customMetadata:m});return json({ok:true,photo:{id:p.id,...m,bytes:image.length,thumbBytes:thumb.length}});
  }
  const existing=await b.head(metaKey(p.id));if(!existing)return json({ok:false,error:'写真が見つかりません'},404);
  if(action==='image'||action==='thumbnail'){const o=await b.get(action==='image'?photoKey(p.id):thumbKey(p.id));if(!o)return json({ok:false,error:'画像が見つかりません'},404);return new Response(o.body,{headers:{'Content-Type':o.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
  if(action==='comment'){await b.put(metaKey(p.id),'',{customMetadata:{...existing.customMetadata,comment:text(p.comment,300)}});return json({ok:true});}
  if(action==='delete'){await b.delete([photoKey(p.id),thumbKey(p.id),metaKey(p.id)]);return json({ok:true});}
  return json({ok:false,error:'操作が不正です'},400);
 }catch(e){return json({ok:false,error:e instanceof SyntaxError?'リクエストが不正です':String(e.message||'処理できません').slice(0,160)},400);}
}

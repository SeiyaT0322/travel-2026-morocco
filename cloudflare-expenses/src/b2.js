// Adapter for a private, bucket-scoped Backblaze B2 application key.
const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const safeName=s=>s.split('/').map(encodeURIComponent).join('/');
let session;
export async function b2Bucket(env){
 const key=env.B2_KEY_ID,secret=env.B2_APPLICATION_KEY,name=env.B2_BUCKET_NAME;
 if(!key||!secret||!name)throw Error('Backblaze B2の接続設定が必要です');
 if(!session||session.key!==key||session.name!==name||session.until<Date.now()){
  const r=await fetch('https://api.backblazeb2.com/b2api/v3/b2_authorize_account',{headers:{Authorization:'Basic '+btoa(key+':'+secret)}});
  if(!r.ok)throw Error('Backblaze認証に失敗しました（HTTP '+r.status+'）');
  const a=await r.json(),s=a.apiInfo.storageApi;
  if(s.bucketName!==name||!s.bucketId||s.namePrefix)throw Error('対象バケット専用の制限なしプレフィックスのキーを確認してください');
  for(const c of ['listFiles','readFiles','writeFiles','deleteFiles'])if(!s.capabilities.includes(c))throw Error('Backblazeキーの権限が不足しています');
  session={key,name,until:Date.now()+3600000,api:s.apiUrl,download:s.downloadUrl,bucket:s.bucketId,token:a.authorizationToken};
 }
 const a=session;
 async function call(op,p){const r=await fetch(a.api+'/b2api/v3/'+op,{method:'POST',headers:{Authorization:a.token,'Content-Type':'application/json'},body:JSON.stringify(p)});if(!r.ok){if(r.status===401)session=null;throw Error('Backblaze '+op+' HTTP '+r.status);}return r.json();}
 async function versions(prefix){let startFileName,startFileId;const all=[];do{const v=await call('b2_list_file_versions',{bucketId:a.bucket,prefix,maxFileCount:1000,...(startFileName?{startFileName,startFileId}:{})});all.push(...v.files);startFileName=v.nextFileName;startFileId=v.nextFileId;}while(startFileName);return all;}
 function obj(f){let customMetadata={};try{customMetadata=JSON.parse(decodeURIComponent(f.fileInfo?.journal||'%7B%7D'));}catch{}return {key:f.fileName,size:f.contentLength,customMetadata,fileId:f.fileId};}
 async function list({prefix='',cursor,limit=500}){const x=await call('b2_list_file_names',{bucketId:a.bucket,prefix,maxFileCount:limit,...(cursor?{startFileName:cursor}:{})});return {objects:x.files.map(obj),truncated:!!x.nextFileName,cursor:x.nextFileName};}
 async function head(k){const x=await list({prefix:k,limit:1});return x.objects.find(o=>o.key===k)||null;}
 async function get(k){const r=await fetch(a.download+'/file/'+encodeURIComponent(name)+'/'+safeName(k),{headers:{Authorization:a.token}});if(r.status===404)return null;if(!r.ok)throw Error('画像取得に失敗しました（HTTP '+r.status+'）');return {body:r.body,httpMetadata:{contentType:r.headers.get('Content-Type')},json:()=>r.json()};}
 async function removeVersions(k,keep){for(const f of await versions(k)){if(f.fileName===k&&f.fileId!==keep)await call('b2_delete_file_version',{fileName:k,fileId:f.fileId});}}
 async function put(k,value,opts={}){const bytes=typeof value==='string'?enc.encode(value):value;const u=await call('b2_get_upload_url',{bucketId:a.bucket});const headers={Authorization:u.authorizationToken,'X-Bz-File-Name':encodeURIComponent(k),'Content-Type':opts.httpMetadata?.contentType||'application/octet-stream','X-Bz-Content-Sha1':hex(await crypto.subtle.digest('SHA-1',bytes))};if(opts.customMetadata)headers['X-Bz-Info-journal']=encodeURIComponent(JSON.stringify(opts.customMetadata));const r=await fetch(u.uploadUrl,{method:'POST',headers,body:bytes});if(!r.ok)throw Error('Backblaze保存失敗（HTTP '+r.status+'）');const f=await r.json();await removeVersions(k,f.fileId);return f;}
 return {list,head,get,put,delete:async keys=>{for(const k of Array.isArray(keys)?keys:[keys])await removeVersions(k);},usage:async()=> (await versions('')).reduce((n,f)=>n+(Number(f.contentLength)||0),0)};
}

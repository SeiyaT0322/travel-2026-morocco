/**
 * Cloudflare Worker: morocco-expenses-api
 * 新規Workerを作成し、このファイルを全体貼り付け→Deploy。
 * Settings→Variables and Secrets で以下をSecretとして設定:
 *   GAS_EXPENSE_URL   : Apps Script /exec URL
 *   EXPENSE_GAS_SECRET: GASの setupExpenseSecret() 実行ログに出た64桁のキー
 *   EXPENSE_ACCESS_KEY: 自分で作る16文字以上のランダムな管理パスワード
 * ※ GitHubソースコードやサイトHTMLにはSecretを一切記載しない。
 */
const ORIGIN='https://seiyat0322.github.io';
const JSON_HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
function respond(data,status=200,origin){
  const h=new Headers(JSON_HEADERS);
  if(origin===ORIGIN){h.set('Access-Control-Allow-Origin',ORIGIN);h.set('Vary','Origin');}
  return new Response(JSON.stringify(data),{status,headers:h});
}
export default {
  async fetch(request,env){
    const origin=request.headers.get('Origin')||'';
    const url=new URL(request.url);
    if(request.method==='OPTIONS'){
      if(origin!==ORIGIN)return new Response(null,{status:403});
      return new Response(null,{status:204,headers:{
        'Access-Control-Allow-Origin':ORIGIN,
        'Access-Control-Allow-Methods':'POST, OPTIONS',
        'Access-Control-Allow-Headers':'Content-Type, Authorization',
        'Access-Control-Max-Age':'600', 'Vary':'Origin'}});
    }
    if(url.pathname!=='/expenses'||request.method!=='POST')return respond({ok:false,error:'Not found'},404,origin);
    if(origin!==ORIGIN)return respond({ok:false,error:'許可されていないサイトです'},403,origin);
    if(!env.GAS_EXPENSE_URL||!env.EXPENSE_GAS_SECRET||!env.EXPENSE_ACCESS_KEY)return respond({ok:false,error:'WorkerのSecretsが未設定です'},503,origin);
    const provided=request.headers.get('Authorization')||'';
    if(provided!=='Bearer '+env.EXPENSE_ACCESS_KEY)return respond({ok:false,error:'支出管理のアクセスキーが違います'},401,origin);
    if(Number(request.headers.get('Content-Length')||0)>16000)return respond({ok:false,error:'データが大きすぎます'},413,origin);
    try{
      const data=await request.json();
      if(!data||!['list','create','update','delete'].includes(data.action))return respond({ok:false,error:'操作が不正です'},400,origin);
      const payload=data.payload||{};
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),20000);
      let response;
      try{
        response=await fetch(env.GAS_EXPENSE_URL,{
          method:'POST',
          headers:{'Content-Type':'text/plain;charset=UTF-8'},
          body:JSON.stringify({secret:env.EXPENSE_GAS_SECRET,action:data.action,payload}),
          redirect:'follow',signal:controller.signal
        });
      }finally{clearTimeout(timer);}
      if(!response.ok)return respond({ok:false,error:'スプレッドシートへの通信に失敗しました'},502,origin);
      const text=await response.text();
      let result;
      try{result=JSON.parse(text);}catch(_){return respond({ok:false,error:'GASの公開設定またはURLを確認してください'},502,origin);}
      return respond(result,result.ok?200:400,origin);
    }catch(_){return respond({ok:false,error:'保存先との通信に失敗しました。再度お試しください'},503,origin);}
  }
};

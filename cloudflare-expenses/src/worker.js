/**
 * Expense API Worker. Deploys from GitHub via Cloudflare Workers Builds.
 * Configure GAS_EXPENSE_URL, EXPENSE_GAS_SECRET and EXPENSE_ACCESS_KEY
 * as Cloudflare encrypted Secrets. Never put credentials in this repository.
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
    // Public, read-only service status, safe to inspect before configuring a client.
    if(request.method==='GET'&&url.pathname==='/')return respond({service:'morocco-expenses-api',status:'running',help:'Use /health to check deployment; expense operations require authorized POST /expenses.'},200,origin);
    // Public, read-only health endpoint. Never return secrets or expense data.
    if(request.method==='GET'&&url.pathname==='/health')return respond({ok:true,service:'morocco-expenses-api',version:'2026-12-08-health'},200,origin);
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
    if(Number(request.headers.get('Content-Length')||0)>1500000)return respond({ok:false,error:'データが大きすぎます'},413,origin);
    try{
      const body=await request.text();if(body.length>1500000)return respond({ok:false,error:'データが大きすぎます'},413,origin);const data=JSON.parse(body);
      if(!data||!['list','create','update','delete'].includes(data.action))return respond({ok:false,error:'操作が不正です'},400,origin);
      const payload=data.payload||{};
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),45000);
      let response;
      try{
        response=await fetch(env.GAS_EXPENSE_URL,{
          method:'POST',
          headers:{'Content-Type':'text/plain;charset=UTF-8'},
          body:JSON.stringify({secret:env.EXPENSE_GAS_SECRET,action:data.action,payload}),
          redirect:'follow',signal:controller.signal
        });
      }finally{clearTimeout(timer);}
      if(!response.ok){
        // Show only the upstream HTTP status, never credentials, URLs or response body.
        const status=response.status;
        const guidance=status===401||status===403?'GASのデプロイ設定「アクセスできるユーザー：全員」を確認してください。':status===404?'GAS_EXPENSE_URLがウェブアプリの /exec URLか確認してください。':status>=500?'GASまたはGoogle側で一時的なエラーが発生しています。':'GASのURLと公開設定を確認してください。';
        return respond({ok:false,error:'GASへの通信がHTTP '+status+'で失敗しました。'+guidance},502,origin);
      }
      const text=await response.text();
      let result;
      try{result=JSON.parse(text);}catch(_){
        const loginPage=/accounts\.google\.com|<title>.*(?:Sign in|ログイン|Authorization)/i.test(text);
        return respond({ok:false,error:loginPage?'GASがGoogleのログイン画面を返しました。ウェブアプリのアクセス権を「全員」にしてください。':'GASがJSON以外を返しました。ウェブアプリの /exec URLとアクセス設定を確認してください。'},502,origin);
      }
      return respond(result,result.ok?200:400,origin);
    }catch(_){return respond({ok:false,error:'保存先との通信に失敗しました。再度お試しください'},503,origin);}
  }
};

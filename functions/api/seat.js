const ALLOW=['https://elmostashar.pages.dev'];
const LIMIT=30;
function ad(s){return s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776)}
function nm(s){return ad(s).replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/[ىئ]/g,'ي').replace(/ؤ/g,'و').replace(/[^\u0621-\u063A\u0641-\u064A0-9a-zA-Z ]+/g,' ').replace(/\s+/g,' ').trim()}
let D=null,N=null;
async function load(env){
  if(D)return;
  let b='';for(let i=0;env['SEATS_'+i];i++)b+=env['SEATS_'+i];
  const bin=Uint8Array.from(atob(b),c=>c.charCodeAt(0));
  const txt=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  D=txt.split('\n').map(l=>{const p=l.split('|');return [p[0],p[1],+p[2],p[3]]});
  N=D.map(x=>nm(x[1]));
}
function search(raw){
  const t=nm(raw);
  if(t.replace(/ /g,'').length<2)return null;
  const res=[];
  if(/^\d+$/.test(t)){
    if(t.length<=2){const c=+t;for(let i=0;i<D.length;i++)if(D[i][2]===c)res.push(i)}
    if(t.length>2||!res.length)for(let i=0;i<D.length;i++)if(D[i][0].indexOf(t)>-1)res.push(i);
  }else if(/^لجنه\s*\d{1,2}$/.test(t)){
    const c=+t.replace(/\D/g,'');for(let i=0;i<D.length;i++)if(D[i][2]===c)res.push(i);
  }else{
    const w=t.split(' ');
    for(let i=0;i<D.length;i++){let ok=true;for(const x of w)if(N[i].indexOf(x)<0){ok=false;break}if(ok)res.push(i)}
  }
  return res;
}
function cors(req){const o=req.headers.get('Origin');const h={'Vary':'Origin','Cache-Control':'no-store','X-Robots-Tag':'noindex'};if(o&&ALLOW.includes(o)){h['Access-Control-Allow-Origin']=o}return h}
function json(b,s,h){return new Response(JSON.stringify(b),{status:s,headers:{...h,'Content-Type':'application/json; charset=utf-8'}})}
const DAILY=300,MISS=10;
async function bump(cache,name,ttl){
  const key=new Request('https://rl.invalid/'+name);
  const hit=await cache.match(key);
  const n=(hit?(+(await hit.text())||0):0)+1;
  await cache.put(key,new Response(String(n),{headers:{'Cache-Control':'max-age='+ttl}}));
  return n;
}
async function limited(req){
  const ip=encodeURIComponent(req.headers.get('CF-Connecting-IP')||'unknown');
  const cache=caches.default;
  const min=Math.floor(Date.now()/60000);
  const day=Math.floor(Date.now()/86400000);
  const key=new Request('https://rl.invalid/'+ip+'/'+min);
  const hit=await cache.match(key);
  const n=hit?(+(await hit.text())||0):0;
  if(n>=LIMIT)return true;
  await cache.put(key,new Response(String(n+1),{headers:{'Cache-Control':'max-age=70'}}));
  const d=await bump(cache,'d/'+ip+'/'+day,90000);
  return d>DAILY;
}
async function missDelay(req){
  const ip=encodeURIComponent(req.headers.get('CF-Connecting-IP')||'unknown');
  const m=await bump(caches.default,'m/'+ip+'/'+Math.floor(Date.now()/60000),70);
  if(m>MISS)await new Promise(r=>setTimeout(r,1500));
}
export async function onRequest({request,env}){
  const h=cors(request);
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...h,'Access-Control-Allow-Methods':'GET','Access-Control-Max-Age':'600'}});
  if(request.method!=='GET')return json({error:'method'},405,h);
  const o=request.headers.get('Origin');
  if(o&&!ALLOW.includes(o))return json({error:'origin'},403,h);
  const q=(new URL(request.url).searchParams.get('q')||'').slice(0,60);
  if(await limited(request))return json({error:'rate'},429,{...h,'Retry-After':'30'});
  try{await load(env)}catch(e){return json({error:'data'},500,h)}
  const r=search(q);
  if(r===null)return json({total:0,rows:[]},200,h);
  if(!r.length)await missDelay(request);
  return json({total:r.length,rows:r.slice(0,20).map(i=>[D[i][0],D[i][1],D[i][2],D[i][3]])},200,h);
}

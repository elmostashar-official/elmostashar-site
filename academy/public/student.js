(function(){var $=function(i){return document.getElementById(i)},cat={},enr={};
if(!A.user())return A.go('/academy/login/');
$('out').onclick=function(){A.signOut();A.go('/academy/login/')};
async function tryEmailPaths(){var ids=Object.keys(cat);for(var i=0;i<ids.length;i++){try{await A.db('PUT','/enrolled/'+A.user().uid+'/'+ids[i],{via:'email',at:Date.now()});}catch(e){}}}
async function load(){
 try{cat=await A.db('GET','/catalogue',undefined,true)||{};
  var inf=await A.info();$('who').textContent=inf.email;
  enr=await A.db('GET','/enrolled/'+A.user().uid)||{};
  if(!Object.keys(enr).length&&inf.emailVerified){await tryEmailPaths();enr=await A.db('GET','/enrolled/'+A.user().uid)||{}}
  $('verify').style.display=inf.emailVerified?'none':'';
  render()}catch(e){if(e.message==='signin'){A.signOut();A.go('/academy/login/')}else A.say('msg','تعذر تحميل البيانات.')}}
function render(){var box=$('courses');box.textContent='';var ids=Object.keys(cat).sort(function(a,b){return(cat[a].order||0)-(cat[b].order||0)});
 var any=false;ids.forEach(function(id){var c=cat[id],ok=!!enr[id];if(ok)any=true;
  var card=A.el('div',{class:'card'},[A.el('h3',{text:c.title||id,style:'margin:0 0 .3rem'})]);
  if(!ok){card.appendChild(A.el('p',{class:'mut',text:'🔒 الدورة مقفلة. فعّلها بكود الدخول.'}));box.appendChild(card);return}
  var secs=c.sections||{};Object.keys(secs).forEach(function(sid){var s=secs[sid];card.appendChild(A.el('h4',{text:s.title||'',style:'margin:.8rem 0 .2rem'}));
   var ls=s.lessons||{};Object.keys(ls).sort(function(a,b){return(ls[a].order||0)-(ls[b].order||0)}).forEach(function(lid){
    card.appendChild(A.el('button',{class:'lbtn',type:'button',text:'▶ '+(ls[lid].title||lid),on:{click:function(){play(id,lid,ls[lid].title,card)}}}))})});
  card.appendChild(A.el('div',{id:'p-'+id}));box.appendChild(card)});
 $('redeem').style.display=any&&ids.every(function(i){return enr[i]})?'none':''}
async function play(cid,lid,title,card){var h=document.getElementById('p-'+cid);h.textContent='جاري التحميل...';
 try{var d=await A.db('GET','/content/'+cid+'/'+lid);h.textContent='';if(!d||!d.videoUrl){h.textContent='لا يوجد فيديو لهذا الدرس بعد.';return}
  h.appendChild(A.el('iframe',{src:d.videoUrl,allowfullscreen:'',allow:'accelerometer; encrypted-media; picture-in-picture',style:'width:100%;aspect-ratio:16/9;border:0;border-radius:12px;margin-top:.8rem',referrerpolicy:'strict-origin-when-cross-origin'}));
  if(d.notes)h.appendChild(A.el('p',{text:d.notes}))}catch(e){h.textContent='غير مسموح. تأكد من تفعيل الدورة.'}}
$('rf').onsubmit=async function(ev){ev.preventDefault();var code=$('code').value.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'');if(code.length<6)return A.say('msg','اكتب الكود كما وصلك.');
 var u=A.user().uid;A.say('msg','جاري التفعيل...',1);
 try{await A.db('PUT','/redemptions/'+code,{uid:u,at:Date.now()})}catch(e){return A.say('msg','الكود غير صحيح أو مستخدم من حساب آخر.')}
 var done=false;for(var cid in cat){try{await A.db('PUT','/enrolled/'+u+'/'+cid,{code:code,at:Date.now()});done=true}catch(e){}}
 if(done){A.say('msg','تم التفعيل. الدورة مفتوحة الآن.',1);$('code').value='';load()}else A.say('msg','الكود لا يخص أي دورة متاحة.')};
$('vbtn').onclick=async function(){try{await A.verify();A.say('msg','أرسلنا رابط التأكيد إلى بريدك. بعد التأكيد حدّث الصفحة.',1)}catch(e){A.say('msg','تعذر إرسال الرابط الآن.')}};
load()})();

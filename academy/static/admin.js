(function(){var $=function(i){return document.getElementById(i)},T=function(t,txt,cls){return A.el(t,{text:txt,class:cls||''})};
if(!A.user())return A.go('/academy/login/');
$('out').onclick=function(){A.signOut();A.go('/academy/login/')};
var cat={},stu={},enr={},codes={},red={},paid={};
function fmt(ts){return ts?new Date(ts).toLocaleDateString('ar-EG'):''}
function say(t,ok){A.say('msg',t,ok)}
async function load(){
 if(!(await A.isAdmin())){$('app').textContent='';$('app').appendChild(T('p','هذا الحساب ليس حساب إدارة. (تأكد من تأكيد البريد الإلكتروني للحساب الرئيسي.)','note bad'));return}
 $('app').style.display='';
 [cat,stu,enr,codes,red,paid]=await Promise.all([A.db('GET','/catalogue'),A.db('GET','/students'),A.db('GET','/enrolled'),A.db('GET','/codes'),A.db('GET','/redemptions'),A.db('GET','/paidEmails')]).then(function(r){return r.map(function(x){return x||{}})});
 var o=$('course');o.textContent='';Object.keys(cat).forEach(function(id){o.appendChild(A.el('option',{value:id,text:cat[id].title||id}))});
 students();codeList();paidList()}
function students(){var b=$('stb');b.textContent='';var uids=Object.keys(stu);$('cnt').textContent=uids.length+' طالب، '+uids.filter(function(u){return enr[u]}).length+' مدفوع';
 uids.sort(function(a,b){return(stu[b].createdAt||0)-(stu[a].createdAt||0)}).forEach(function(u){var s=stu[u],e=enr[u]||{},cs=Object.keys(e),tr=A.el('tr');
  tr.appendChild(T('td',s.name||''));tr.appendChild(T('td',s.email||''));
  tr.appendChild(T('td',cs.length?'✅ مدفوع':'⏳ غير مدفوع',cs.length?'ok':'mut'));
  tr.appendChild(T('td',cs.map(function(c){return(cat[c]&&cat[c].title)||c}).join('، ')));
  var td=A.el('td');
  if(cs.length)td.appendChild(A.el('button',{class:'sm bad',type:'button',text:'إلغاء الاشتراك',on:{click:async function(){if(!confirm('إلغاء اشتراك '+(s.email||'')+'؟'))return;for(var i=0;i<cs.length;i++)await A.db('DELETE','/enrolled/'+u+'/'+cs[i]);say('تم الإلغاء.',1);load()}}}));
  else td.appendChild(A.el('button',{class:'sm',type:'button',text:'تحديد كمدفوع',on:{click:function(){markPaid(s.email)}}}));
  tr.appendChild(td);b.appendChild(tr)})}
async function markPaid(email){var k=A.ek(email),c=$('course').value;if(!k)return say('البريد غير صالح.');if(!c)return say('اختر الدورة.');
 await A.db('PUT','/paidEmails/'+k+'/'+c,true);say('تم. أول ما يسجل '+email+' ويؤكد بريده تفتح له الدورة تلقائياً.',1);load()}
$('pf').onsubmit=function(ev){ev.preventDefault();markPaid($('pemail').value).then(function(){$('pemail').value=''}).catch(function(){say('تعذر الحفظ.')})};
function paidList(){var b=$('ptb');b.textContent='';Object.keys(paid).forEach(function(k){Object.keys(paid[k]).forEach(function(c){var tr=A.el('tr');tr.appendChild(T('td',k.replace(/,/g,'.')));tr.appendChild(T('td',(cat[c]&&cat[c].title)||c));
 tr.appendChild(A.el('td',{},[A.el('button',{class:'sm bad',type:'button',text:'حذف',on:{click:async function(){await A.db('DELETE','/paidEmails/'+k+'/'+c);load()}}})]));b.appendChild(tr)})})}
$('gen').onclick=async function(){var c=$('course').value;if(!c)return say('أنشئ دورة أولاً.');var code=A.genCode();
 await A.db('PUT','/codes/'+code,{courseId:c,active:true,note:$('note').value.trim(),createdAt:Date.now()});$('note').value='';say('كود جديد: '+code,1);load()};
function codeList(){var b=$('ctb');b.textContent='';var by={};Object.keys(stu).forEach(function(u){by[u]=stu[u]});
 Object.keys(codes).sort(function(a,b){return(codes[b].createdAt||0)-(codes[a].createdAt||0)}).forEach(function(k){var c=codes[k],r=red[k],tr=A.el('tr');
  tr.appendChild(A.el('td',{text:k,dir:'ltr',style:'font-family:monospace'}));tr.appendChild(T('td',(cat[c.courseId]&&cat[c.courseId].title)||c.courseId));tr.appendChild(T('td',c.note||''));
  var st=!c.active?'ملغي':r?'مستخدم: '+((by[r.uid]&&by[r.uid].email)||r.uid):'جاهز';tr.appendChild(T('td',st,c.active&&!r?'ok':'mut'));
  var td=A.el('td');
  td.appendChild(A.el('button',{class:'sm',type:'button',text:'نسخ',on:{click:function(){navigator.clipboard&&navigator.clipboard.writeText(k);say('تم النسخ.',1)}}}));
  if(c.active)td.appendChild(A.el('button',{class:'sm bad',type:'button',text:'إلغاء الكود',on:{click:async function(){await A.db('PUT','/codes/'+k+'/active',false);load()}}}));
  tr.appendChild(td);b.appendChild(tr)})}
$('cf').onsubmit=async function(ev){ev.preventDefault();var t=$('ctitle').value.trim();if(!t)return;var id='c'+Date.now().toString(36);
 await A.db('PUT','/catalogue/'+id,{title:t,order:Object.keys(cat).length+1,sections:{main:{title:'الدروس'}}});$('ctitle').value='';say('تمت إضافة الدورة.',1);load()};
$('lf').onsubmit=async function(ev){ev.preventDefault();var c=$('course').value,t=$('ltitle').value.trim(),v=$('lurl').value.trim();
 if(!c||!t)return say('اختر الدورة واكتب عنوان الدرس.');if(!/^https:\/\/[^\s"'<>]+$/.test(v))return say('رابط الفيديو لازم يبدأ بـ https://');
 var id='l'+Date.now().toString(36),n=Object.keys(((cat[c].sections||{}).main||{}).lessons||{}).length+1;
 await A.db('PUT','/content/'+c+'/'+id,{videoUrl:v});await A.db('PUT','/catalogue/'+c+'/sections/main/lessons/'+id,{title:t,order:n});
 $('ltitle').value='';$('lurl').value='';say('تمت إضافة الدرس. الرابط محفوظ للمشتركين فقط.',1);load()};
load().catch(function(e){if(e.message==='signin'){A.signOut();A.go('/academy/login/')}else say('تعذر التحميل.')})})();

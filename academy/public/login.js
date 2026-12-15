(function(){var mode='in',$=function(i){return document.getElementById(i)};
function setMode(m){mode=m;$('name-row').style.display=m==='up'?'':'none';$('go').textContent=m==='up'?'إنشاء الحساب':'دخول';$('t-in').className=m==='in'?'tab on':'tab';$('t-up').className=m==='up'?'tab on':'tab';$('pw-row').style.display='';$('forgot').style.display=m==='in'?'':'none'}
$('t-in').onclick=function(){setMode('in')};$('t-up').onclick=function(){setMode('up')};
$('forgot').onclick=async function(){var e=$('email').value.trim();if(!e)return A.say('msg','اكتب بريدك أولاً ثم اضغط نسيت كلمة المرور.');try{await A.reset(e);A.say('msg','أرسلنا رابط تغيير كلمة المرور إلى بريدك.',1)}catch(x){A.say('msg',x.message)}};
$('f').onsubmit=async function(ev){ev.preventDefault();var e=$('email').value.trim(),p=$('pw').value,n=$('name').value.trim();$('go').disabled=true;A.say('msg','لحظة...',1);
 try{if(mode==='up'){if(!n)throw new Error('اكتب اسمك.');await A.signUp(e,p,n)}else await A.signIn(e,p);
  A.go(await A.isAdmin()?'/academy/admin/':'/academy/student/')}catch(x){A.say('msg',x.message);$('go').disabled=false}};
if(A.user())A.go('/academy/student/');setMode('in')})();

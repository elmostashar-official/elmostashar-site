/* Admin sign-in only. Separate from the student screens: no sign-up, no link to /login/. */
(function(){
var $=function(i){return document.getElementById(i)};
function err(m){A.say('msg',m)}
async function enter(){
  $('go').disabled=true;A.say('msg','لحظة...',1);
  try{
    var s=await A.signIn($('email').value.trim(),$('pw').value);
    var ok=false;
    try{ok=await A.isAdmin()}catch(e){ok=false}
    if(!ok){A.signOut();throw new Error('هذا الحساب ليس حساب إدارة.')}
    A.go('/admin/');
  }catch(x){err(x.message);$('go').disabled=false}
}
$('f').onsubmit=function(ev){ev.preventDefault();enter()};
$('forgot').onclick=async function(){
  var e=$('email').value.trim();
  if(!e)return err('اكتب بريد الإدارة أولاً ثم اضغط نسيت كلمة المرور.');
  try{await A.reset(e);A.say('msg','أرسلنا رابط تغيير كلمة المرور إلى البريد.',1)}catch(x){err(x.message)}
};
(async function(){
  if(!A.user())return;
  try{ if(await A.isAdmin())return A.go('/admin/'); }catch(e){}
  A.signOut();
})();
})();

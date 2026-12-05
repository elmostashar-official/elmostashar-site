/* Academy client: Firebase Auth + Realtime Database over REST. No SDK, no anonymous reads. */
(function(){
var K='AIzaSyAv3SHzemlCSlWa8uSFOTBG8vRh4oDecOY',DB='https://elmostashar-default-rtdb.firebaseio.com',SK='acad_s',IT='https://identitytoolkit.googleapis.com/v1/accounts:';
var A=window.A={};
function ld(){try{return JSON.parse(localStorage.getItem(SK))}catch(e){return null}}
function sv(s){if(s)localStorage.setItem(SK,JSON.stringify(s));else localStorage.removeItem(SK)}
function msg(m){var t={EMAIL_EXISTS:'هذا البريد مسجل من قبل، سجل الدخول.',INVALID_LOGIN_CREDENTIALS:'البريد أو كلمة المرور غير صحيحة.',INVALID_PASSWORD:'كلمة المرور غير صحيحة.',EMAIL_NOT_FOUND:'لا يوجد حساب بهذا البريد.',INVALID_EMAIL:'البريد الإلكتروني غير صالح.',MISSING_PASSWORD:'اكتب كلمة المرور.',TOO_MANY_ATTEMPTS_TRY_LATER:'محاولات كثيرة، حاول بعد قليل.'};
 m=String(m||'');for(var k in t)if(m.indexOf(k)===0)return t[k];if(m.indexOf('WEAK_PASSWORD')===0)return 'كلمة المرور ضعيفة، استخدم 6 أحرف على الأقل.';return 'حدث خطأ، حاول مرة أخرى.'}
async function post(url,b){var r=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});var d=await r.json();if(!r.ok)throw new Error(msg(d.error&&d.error.message));return d}
function pack(d,old){var s={idToken:d.idToken||d.id_token,refreshToken:d.refreshToken||d.refresh_token,uid:d.localId||d.user_id||(old&&old.uid),email:d.email||(old&&old.email),exp:Date.now()+(parseInt(d.expiresIn||d.expires_in,10)-60)*1000};sv(s);return s}
A.user=function(){return ld()};
A.signIn=async function(e,p){return pack(await post(IT+'signInWithPassword?key='+K,{email:e,password:p,returnSecureToken:true}))};
A.signUp=async function(e,p,name){var s=pack(await post(IT+'signUp?key='+K,{email:e,password:p,returnSecureToken:true}));
 await A.db('PUT','/students/'+s.uid,{name:name,email:e.toLowerCase(),createdAt:Date.now()});
 try{await A.verify()}catch(x){}return s};
A.reset=function(e){return post(IT+'sendOobCode?key='+K,{requestType:'PASSWORD_RESET',email:e})};
A.verify=async function(){var t=await A.token();return post(IT+'sendOobCode?key='+K,{requestType:'VERIFY_EMAIL',idToken:t})};
A.info=async function(){var t=await A.token();var d=await post(IT+'lookup?key='+K,{idToken:t});return d.users&&d.users[0]};
A.signOut=function(){sv(null)};
A.token=async function(){var s=ld();if(!s)throw new Error('signin');if(Date.now()<s.exp)return s.idToken;
 var r=await fetch('https://securetoken.googleapis.com/v1/token?key='+K,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(s.refreshToken)});
 var d=await r.json();if(!r.ok){sv(null);throw new Error('signin')}return pack(d,s).idToken};
A.db=async function(m,p,b,anon){var u=DB+p+'.json';if(!anon)u+='?auth='+encodeURIComponent(await A.token());
 var r=await fetch(u,{method:m,body:b===undefined?undefined:JSON.stringify(b)});var t=await r.text();
 if(!r.ok){var e=new Error(r.status===401?'denied':'db');e.status=r.status;throw e}return t?JSON.parse(t):null};
A.ek=function(e){e=String(e||'').trim().toLowerCase();if(!/^[^\s@\/#$\[\]]+@[^\s@\/#$\[\]]+\.[^\s@\/#$\[\]]+$/.test(e))return null;return e.replace(/\./g,',')};
A.el=function(t,props,kids){var e=document.createElement(t);for(var k in(props||{}))if(k==='text')e.textContent=props[k];else if(k==='on')for(var n in props.on)e.addEventListener(n,props.on[n]);else e.setAttribute(k,props[k]);(kids||[]).forEach(function(c){e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e};
A.say=function(id,t,ok){var e=document.getElementById(id);if(e){e.textContent=t;e.className='note '+(ok?'ok':'bad')}};
A.go=function(u){location.href=u};
A.isAdmin=async function(){try{await A.db('GET','/admins');return true}catch(e){return false}};
A.genCode=function(){var c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',a=new Uint8Array(12);crypto.getRandomValues(a);var s='';for(var i=0;i<12;i++){s+=c[a[i]%c.length];if(i%4===3&&i<11)s+='-'}return s};
})();

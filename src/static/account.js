(function(){
var r=document.getElementById('acct'); if(!r||!window.supabase) return;
var d=r.dataset, sb=supabase.createClient(d.url,d.key), $=function(i){return document.getElementById(i)};
function msg(t){$('acct-msg').textContent=t}
function show(session){
  $('acct-out').hidden=!!session; $('acct-in').hidden=!session; if(!session) return;
  sb.from('profiles').select('tier,tier_expires_at,ads_enabled').single().then(function(x){
    if(x.error||!x.data) return;
    $('ac-tier').textContent=d['t_'+x.data.tier]||x.data.tier;
    $('ac-exp').textContent=x.data.tier_expires_at?d.until+' '+x.data.tier_expires_at.slice(0,10):'';
    $('ac-ads').textContent=x.data.ads_enabled?d.ads:'';
  });
}
sb.auth.getSession().then(function(x){show(x.data.session)});
sb.auth.onAuthStateChange(function(_e,s){show(s)});
function cred(){return {email:$('ac-email').value.trim(),password:$('ac-pw').value}}
$('acct-form').addEventListener('submit',function(e){e.preventDefault();sb.auth.signInWithPassword(cred()).then(function(x){msg(x.error?d.err:'')})});
$('ac-up').addEventListener('click',function(){var c=cred();if(!c.email||c.password.length<8){msg(d.err);return}
  c.options={emailRedirectTo:location.href};sb.auth.signUp(c).then(function(x){msg(x.error?d.err:d.check)})});
$('ac-google').addEventListener('click',function(){sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.href}})});
$('ac-signout').addEventListener('click',function(){sb.auth.signOut()});
$('ac-tg').addEventListener('click',function(){sb.rpc('start_telegram_verify').then(function(x){
  $('ac-tgout').textContent=x.error?d.err:d.tgnote+' /verify '+x.data})});
$('ac-redeem').addEventListener('click',function(){sb.rpc('redeem_gift',{p_code:$('ac-gift').value.trim()}).then(function(x){
  $('ac-tgout').textContent=x.error?d.err:d.ok; if(!x.error) sb.auth.getSession().then(function(s){show(s.data.session)})})});
})();

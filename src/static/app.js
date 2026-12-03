
document.addEventListener("click",function(e){var b=e.target.closest("[data-copy]");if(b){navigator.clipboard.writeText(b.dataset.copy).then(function(){b.textContent=(window.MS&&MS.copied)||"OK"});}
var l=e.target.closest("[data-like]");if(l){var k="like:"+l.dataset.like,on=localStorage.getItem(k)==="1";localStorage.setItem(k,on?"0":"1");paint(l);}});
function paint(l){var on=localStorage.getItem("like:"+l.dataset.like)==="1";l.classList.toggle("on",on);l.innerHTML=(on?"♥ ":"♡ ")+"<b>"+l.dataset.liketxt+"</b>";}
document.querySelectorAll("[data-like]").forEach(paint);
var r=document.getElementById("results");
if(r){var q=(new URLSearchParams(location.search).get("q")||"").trim();
var norm=function(s){return s.replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").toLowerCase()};
fetch(r.dataset.src).then(function(x){return x.json()}).then(function(d){
var words=norm(q).split(/\s+/).filter(Boolean);
var res=d.filter(function(i){var h=norm(i.t+" "+i.k+" "+i.y);return words.every(function(w){return h.indexOf(w)>-1})});
var esc=function(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;")};
r.innerHTML=(q?"<p>"+r.dataset.res+" «"+esc(q)+"»: "+res.length+"</p>":"<p>"+r.dataset.empty+"</p>")+"<div class=grid>"+res.map(function(i){return "<a class=card href=\""+i.u+"\"><h3>"+esc(i.t)+"</h3><p>"+esc(i.k)+(i.y?" · "+esc(i.y):"")+"</p></a>"}).join("")+"</div>";});}

var tb=document.getElementById("theme");
if(tb){tb.addEventListener("click",function(){var n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;try{localStorage.setItem("theme",n)}catch(e){}});}
document.addEventListener("click",function(e){var d=document.querySelector("details.langs");if(d&&d.open&&!d.contains(e.target))d.open=false;});

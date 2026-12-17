
document.addEventListener("click",function(e){var b=e.target.closest("[data-copy]");if(b){navigator.clipboard.writeText(b.dataset.copy).then(function(){b.textContent=(document.body.dataset.copied)||"OK"});}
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
if(tb){tb.addEventListener("click",function(){var n=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=n;try{localStorage.setItem("theme",n)}catch(e){}try{document.cookie="ms_theme="+n+";path=/;max-age=31536000;SameSite=Lax"}catch(e){}});}
document.addEventListener("click",function(e){var d=document.querySelector("details.langs");if(d&&d.open&&!d.contains(e.target))d.open=false;});

/* videos page: click a poster to play the video in place */
document.addEventListener("click",function(e){var p=e.target.closest(".play");if(p&&!p.dataset.on){p.dataset.on="1";var f=document.createElement("iframe");f.src="https://www.youtube-nocookie.com/embed/"+p.dataset.id+"?autoplay=1&rel=0";f.title=p.getAttribute("aria-label")||"";f.allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture";f.setAttribute("allowfullscreen","");f.style.cssText="position:absolute;inset:0;width:100%;height:100%;border:0";p.innerHTML="";p.appendChild(f);p.style.cursor="default";}});
document.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("play")){e.preventDefault();e.target.click();}});

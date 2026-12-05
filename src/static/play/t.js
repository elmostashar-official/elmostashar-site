(function(){try{var D="https://play-elmostashar-default-rtdb.firebaseio.com/visits.json",s=localStorage,k="_vid",v=s.getItem(k);if(!v){v=Math.random().toString(36).slice(2)+Date.now().toString(36);s.setItem(k,v)}
var ua=navigator.userAgent,c=function(x,n){return String(x||"").slice(0,n)};
var d={ts:{".sv":"timestamp"},site:c(location.host,100),path:c(location.pathname+location.search,300),ref:c(document.referrer,300),vid:v,ua:c(ua,300),lang:c(navigator.language,20),scr:screen.width+"x"+screen.height+"@"+(window.devicePixelRatio||1),tz:c(Intl.DateTimeFormat().resolvedOptions().timeZone,40),dev:/Mobi|Android/i.test(ua)?"mobile":"desktop",bot:/bot|crawl|spider|headless/i.test(ua)?1:0};
fetch(D,{method:"POST",body:JSON.stringify(d),keepalive:true})}catch(e){}})();

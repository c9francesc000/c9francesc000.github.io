/* Decide whether to show the China edition (red + Chinese + dragon).
   Uses a free country lookup by IP (no key, no permission prompt). If it fails, the site simply stays green.
   Test without a VPN: add ?cn=1 to any address (and ?cn=0 to go back). */
(function(){
  var d=document.documentElement,K='fc_cc',q=location.search,st=null;
  var on=function(){window.__cn=1;d.classList.add('cn');d.lang='zh-CN';if(window.cnApply)window.cnApply()};
  try{
    if(/[?&]cn=1(&|$)/.test(q))localStorage.setItem(K,JSON.stringify({c:'CN',t:Date.now(),f:1}));
    if(/[?&]cn=0(&|$)/.test(q))localStorage.removeItem(K);
    st=JSON.parse(localStorage.getItem(K)||'null');
  }catch(e){}
  if(st&&(st.f||Date.now()-st.t<30*60*1000)){if(st.c==='CN')on();return}
  var src=[
    ['https://api.country.is/',function(j){return j.country}],
    ['https://get.geojs.io/v1/ip/country.json',function(j){j=Array.isArray(j)?j[0]:j;return j.country||j.country_code}]
  ];
  var tryN=function(i){
    if(i>=src.length||!window.fetch)return;
    var ctl=window.AbortController?new AbortController():null,tm=setTimeout(function(){ctl&&ctl.abort()},4000);
    fetch(src[i][0],ctl?{signal:ctl.signal}:{}).then(function(r){return r.json()}).then(function(j){
      clearTimeout(tm);var c=String(src[i][1](j)||'').toUpperCase();
      if(!c){tryN(i+1);return}
      try{localStorage.setItem(K,JSON.stringify({c:c,t:Date.now()}))}catch(e){}
      if(c==='CN')on();
    }).catch(function(){clearTimeout(tm);tryN(i+1)});
  };
  tryN(0);
})();

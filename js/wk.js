// Safari / WebKit (also every iPhone browser): paint the header loops on a canvas, "darken" over the page colour,
// because mix-blend-mode on <video> is unreliable there and leaves a lighter box behind the face and the name.
(function(){try{
var ua=navigator.userAgent,wk=/AppleWebKit/.test(ua)&&!/Chrome|Chromium|OPR|Edg|Android/.test(ua)||/iPhone|iPad|iPod|CriOS|FxiOS/.test(ua);
if(!(wk||/[?&]wk=1/.test(location.search)))return;
document.documentElement.classList.add('wk');
var bgc=function(){return getComputedStyle(document.body).backgroundColor};
[].forEach.call(document.querySelectorAll('.logo video'),function(v){
  var c=document.createElement('canvas');c.className=v.className;c.setAttribute('aria-hidden','true');
  var x=c.getContext('2d'),w=+v.getAttribute('width')||260,h=+v.getAttribute('height')||274;c.width=w;c.height=h;
  v.parentNode.insertBefore(c,v);
  var paint=function(src,sw,sh){if(c.width!==sw){c.width=sw;c.height=sh}
    x.globalCompositeOperation='source-over';x.fillStyle=bgc();x.fillRect(0,0,c.width,c.height);
    x.globalCompositeOperation='darken';x.drawImage(src,0,0,c.width,c.height)};
  var gotVideo=false;
  var draw=function(){if(v.readyState>=2&&v.videoWidth){gotVideo=true;paint(v,v.videoWidth,v.videoHeight)}};
  // until the first video frame, show the poster the same way
  if(v.getAttribute('poster')){var im=new Image();im.onload=function(){if(!gotVideo)paint(im,im.naturalWidth,im.naturalHeight)};im.src=v.getAttribute('poster')}
  var loop=function(){draw();if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(loop);else requestAnimationFrame(loop)};
  ['loadeddata','canplay','seeked','pause','play','playing'].forEach(function(n){v.addEventListener(n,draw)});
  loop();
  var p=v.play();p&&p.catch(function(){});
  var kick=function(){v.play().catch(function(){})};addEventListener('touchstart',kick,{once:true,passive:true});addEventListener('click',kick,{once:true});
});
}catch(e){}})();

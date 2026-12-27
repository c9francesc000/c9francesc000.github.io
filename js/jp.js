/* Japan edition: white page, red artwork, Japanese text, and a manga girl who dashes across the screen now and then. */
(function(){
  var done=false;
  var SET={'face.png':1,'face-404.png':1,'face-video.png':1,'mouth-happy.png':1,'mouth-sad.png':1,'favicon.png':1,
    'logo-faccia.mp4':1,'logo-nome.mp4':1,'about-faccia.mp4':1,'logo-faccia-poster.png':1,'logo-nome-poster.png':1,'about-faccia-poster.jpg':1,'card-front.jpg':1,'card-back.jpg':1};
  var jpUrl=function(u){
    if(!u)return u;var m=u.match(/^(.*assets\/(?:img|video)\/)([^\/?#]+)\.(png|jpg|mp4)$/);
    return(m&&SET[m[2]+'.'+m[3]])?m[1]+m[2]+'-jp.'+m[3]:u;
  };
  var norm=function(t){return t.replace(/\s+/g,' ').trim()};
  function translate(){
    var Z=window.ZH||{};
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,list=[];
    while((n=w.nextNode())){var p=n.parentNode&&n.parentNode.nodeName;if(p==='SCRIPT'||p==='STYLE')continue;list.push(n)}
    var cjk=/[\u3000-\u30ff\u3400-\u9fff]/;list.forEach(function(n){var z=Z[norm(n.data)];if(z){var a=n.data.match(/^\s*/)[0],b=n.data.match(/\s*$/)[0];if(cjk.test(z.charAt(0)))a='';if(cjk.test(z.charAt(z.length-1)))b='';n.data=a+z+b}});
    var h=document.querySelector('.ptitle h1');if(h){var z=Z[norm(h.textContent)];if(z)h.textContent=z}
    var nt=document.querySelector('.nt');if(nt){var z2=Z[norm(nt.textContent.replace('→',''))];if(z2)nt.textContent=z2+' →'}
    [].forEach.call(document.querySelectorAll('[alt],[aria-label]'),function(e){
      ['alt','aria-label'].forEach(function(a){var v=e.getAttribute(a);if(v&&Z[norm(v)])e.setAttribute(a,Z[norm(v)])})});
    var T=window.ZHT||{};if(T[document.title])document.title=T[document.title];
    var hl=document.querySelector('.hl');
    if(hl&&hl.dataset.phrases){try{var a=JSON.parse(hl.dataset.phrases).map(function(s){return Z[norm(s)]||s});
      hl.dataset.phrases=JSON.stringify(a);if(hl.__set)hl.__set(a)}catch(e){}}
  }
  function assets(){
    [].forEach.call(document.querySelectorAll('img[src],video[src],video[poster],link[rel~=icon]'),function(e){
      if(e.tagName==='LINK'){e.href=jpUrl(e.getAttribute('href'));return}
      var po=e.getAttribute('poster');if(po)e.setAttribute('poster',jpUrl(po));
      var s=e.getAttribute('src'),c=jpUrl(s);
      if(c&&c!==s){
        var was=e.tagName==='VIDEO'&&!e.paused&&!e.ended;
        e.setAttribute('src',c);
        if(e.tagName==='VIDEO'){e.load();if(was||e.hasAttribute('autoplay'))e.play().catch(function(){})}
      }
    });
  }
  /* ---------- manga girl (an original character) ---------- */
  var INK='#BC002D',WH='#fff',cv,cx,W,H,dpr=1,busy=false,timer;
  function setup(){
    if(cv)return;cv=document.createElement('canvas');cv.className='manga';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
    cx=cv.getContext('2d');
    var rs=function(){dpr=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px'};
    rs();addEventListener('resize',rs);
  }
  var lw=function(w,c){cx.lineWidth=w;cx.strokeStyle=c||INK;cx.lineJoin='round';cx.lineCap='round'};
  var tube=function(a,b,c,w){ /* outlined limb */
    cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo(b[0],b[1],c[0],c[1]);
    lw(w);cx.stroke();lw(w-5.5,WH);cx.stroke()};
  var limb=function(sx,sy,a1,l1,a2,l2,w){
    var kx=sx+Math.sin(a1)*l1,ky=sy+Math.cos(a1)*l1,fx=kx+Math.sin(a2)*l2,fy=ky+Math.cos(a2)*l2;
    lw(w);cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(kx,ky);cx.lineTo(fx,fy);cx.stroke();
    lw(w-5.5,WH);cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(kx,ky);cx.lineTo(fx,fy);cx.stroke();
    return [fx,fy,kx,ky]};
  function girl(x,y,S,t,dir){
    cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
    cx.save();cx.translate(x,y);if(dir<0)cx.scale(-1,1);cx.scale(S,S);
    var ph=t*15,bob=-Math.abs(Math.sin(ph))*9,sn=Math.sin(ph),cs=Math.cos(ph);
    /* speed lines */
    lw(3);
    for(var k=0;k<9;k++){var yy=-20-k*24-((k*37)%11),len=90+((k*53)%110),off=((t*1100+k*173)%520);
      cx.beginPath();cx.moveTo(-70-off,yy);cx.lineTo(-70-off-len,yy);cx.stroke()}
    /* sound effect */
    cx.save();cx.translate(-300,-196);cx.scale(dir<0?-1:1,1);cx.rotate(-.1);
    cx.font='900 56px "Hiragino Sans","Yu Gothic","Meiryo","Noto Sans CJK JP",sans-serif';cx.textAlign='center';
    lw(10);cx.strokeText('ダダダッ！',0,0);cx.fillStyle=WH;cx.fillText('ダダダッ！',0,0);cx.restore();
    cx.translate(0,bob);
    var hip=[0,-62],sh=[0,-110];
    /* back arm with school bag */
    var bh=limb(sh[0],sh[1],-1.9-.25*sn,22,-1.2-.3*sn,22,9);
    cx.save();cx.translate(bh[0],bh[1]);cx.rotate(-.5+.2*cs);
    lw(3.2);cx.fillStyle=INK;cx.beginPath();cx.roundRect(-34,-4,40,30,5);cx.fill();cx.stroke();
    lw(2.2,WH);cx.beginPath();cx.moveTo(-30,8);cx.lineTo(2,8);cx.stroke();cx.fillStyle=WH;cx.beginPath();cx.arc(-14,14,3.2,0,6.3);cx.fill();cx.restore();
    /* back leg */
    var a=-sn*.95,f1=limb(hip[0],hip[1],a,30,a-.5-.55*Math.max(0,cs),30,11);
    lw(3.2);cx.fillStyle=INK;cx.beginPath();cx.ellipse(f1[0]+6,f1[1]+3,11,6,0,0,6.3);cx.fill();cx.stroke();
    /* upper body (leans into the run) */
    cx.save();cx.translate(hip[0],hip[1]);cx.rotate(.2);cx.translate(-hip[0],-hip[1]);
    /* hair behind */
    cx.beginPath();cx.moveTo(-34,-160);cx.bezierCurveTo(-52,-176,-38,-198,2,-196);cx.bezierCurveTo(42,-196,50,-170,42,-142);cx.lineTo(38,-126);
    cx.bezierCurveTo(14,-118,-26,-118,-42,-130);cx.closePath();cx.fillStyle=INK;cx.fill();
    for(var s=0;s<3;s++){var w2=Math.sin(ph*.8+s)*7;cx.beginPath();cx.moveTo(-36,-146+s*8);
      cx.quadraticCurveTo(-62-s*8,-148+s*8+w2,-84-s*14,-138+s*10+w2*1.4);cx.quadraticCurveTo(-58-s*8,-132+s*8,-34,-130+s*6);cx.closePath();cx.fill()}
    /* skirt */
    var fl=Math.sin(ph*2)*4;cx.beginPath();cx.moveTo(-16,-72);cx.lineTo(16,-72);cx.lineTo(32+fl,-40);cx.quadraticCurveTo(0,-34,-32-fl,-40);cx.closePath();
    cx.fillStyle=INK;cx.fill();lw(3.2);cx.stroke();lw(1.8,WH);
    [-18,-6,6,18].forEach(function(p){cx.beginPath();cx.moveTo(p*.55,-70);cx.lineTo(p*1.5,-42);cx.stroke()});
    /* torso, collar, ribbon */
    cx.beginPath();cx.moveTo(-15,-112);cx.lineTo(15,-112);cx.lineTo(17,-70);cx.lineTo(-17,-70);cx.closePath();cx.fillStyle=WH;cx.fill();lw(3.2);cx.stroke();
    cx.beginPath();cx.moveTo(-17,-114);cx.lineTo(17,-114);cx.lineTo(0,-90);cx.closePath();cx.fillStyle=INK;cx.fill();
    lw(1.8,WH);cx.beginPath();cx.moveTo(-12,-110);cx.lineTo(0,-94);cx.lineTo(12,-110);cx.stroke();
    cx.fillStyle=WH;lw(2.6);cx.beginPath();cx.moveTo(0,-92);cx.lineTo(-13,-100);cx.lineTo(-13,-84);cx.closePath();cx.fill();cx.stroke();
    cx.beginPath();cx.moveTo(0,-92);cx.lineTo(13,-100);cx.lineTo(13,-84);cx.closePath();cx.fill();cx.stroke();
    /* head */
    cx.beginPath();cx.ellipse(4,-150,37,35,0,0,6.3);cx.fillStyle=WH;cx.fill();lw(3.4);cx.stroke();
    /* face */
    cx.fillStyle=INK;cx.beginPath();cx.ellipse(21,-148,7.5,12.5,0,0,6.3);cx.fill();cx.beginPath();cx.ellipse(-3,-149,6.5,11.5,0,0,6.3);cx.fill();
    cx.fillStyle=WH;cx.beginPath();cx.arc(23.5,-153,3.4,0,6.3);cx.fill();cx.beginPath();cx.arc(-1,-154,3,0,6.3);cx.fill();
    lw(2.6);cx.beginPath();cx.moveTo(11,-165);cx.quadraticCurveTo(21,-172,32,-164);cx.moveTo(-12,-163);cx.quadraticCurveTo(-3,-170,6,-164);cx.stroke();
    lw(1.8);for(var b=0;b<3;b++){cx.beginPath();cx.moveTo(9+b*5,-138);cx.lineTo(13+b*5,-132);cx.stroke()}
    /* toast in mouth */
    cx.save();cx.translate(30,-130);cx.rotate(-.12);lw(3);cx.fillStyle=WH;cx.beginPath();cx.roundRect(0,-12,28,24,7);cx.fill();cx.stroke();
    lw(1.8);cx.beginPath();cx.roundRect(5,-7,18,14,4);cx.stroke();cx.restore();
    lw(2.4);cx.beginPath();cx.moveTo(22,-128);cx.lineTo(30,-129);cx.stroke();
    /* bangs, clip, sweat */
    cx.beginPath();cx.moveTo(-36,-164);cx.bezierCurveTo(-22,-192,22,-196,42,-168);cx.lineTo(39,-156);cx.lineTo(29,-170);cx.lineTo(21,-154);cx.lineTo(11,-172);cx.lineTo(1,-153);cx.lineTo(-9,-171);cx.lineTo(-19,-156);cx.lineTo(-30,-164);cx.closePath();cx.fillStyle=INK;cx.fill();
    lw(2.2,WH);cx.beginPath();cx.moveTo(-18,-184);cx.lineTo(-10,-174);cx.moveTo(-10,-184);cx.lineTo(-18,-174);cx.stroke();
    lw(2.6);cx.fillStyle=WH;[[-44,-194+Math.sin(ph)*3],[-58,-172+Math.sin(ph+1)*3]].forEach(function(d){
      cx.beginPath();cx.moveTo(d[0],d[1]-9);cx.quadraticCurveTo(d[0]+8,d[1]+2,d[0],d[1]+6);cx.quadraticCurveTo(d[0]-8,d[1]+2,d[0],d[1]-9);cx.fill();cx.stroke()});
    cx.restore();
    /* front leg and arm */
    var a2=sn*.95,f2=limb(hip[0],hip[1],a2,30,a2-.5-.55*Math.max(0,-cs),30,11);
    lw(3.2);cx.fillStyle=INK;cx.beginPath();cx.ellipse(f2[0]+6,f2[1]+3,11,6,0,0,6.3);cx.fill();cx.stroke();
    var fh=limb(sh[0],sh[1],1.2+.9*sn,22,.9+.8*sn,21,9);
    lw(3);cx.fillStyle=WH;cx.beginPath();cx.arc(fh[0],fh[1],6,0,6.3);cx.fill();cx.stroke();
    cx.restore();
  }
  function run(){
    if(busy)return;busy=true;setup();
    var S=Math.max(.6,Math.min(1.25,innerWidth/1100)),dir=Math.random()<.5?1:-1,span=innerWidth+900*S,dur=3.1+innerWidth/1400,st=performance.now();
    var step=function(now){
      var t=(now-st)/1000,p=t/dur;
      if(p>=1){cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);busy=false;schedule();return}
      var px=-420*S+p*span;
      girl(dir>0?px:W-px,H-8*S,S,t,dir);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function schedule(first){clearTimeout(timer);timer=setTimeout(run,first?6000:28000+Math.random()*17000)}
  window.__mangaNow=run;
  window.__mangaStill=function(x,t,dir){setup();var S=Math.max(.6,Math.min(1.25,innerWidth/1100));girl(x,innerHeight-8*S,S,t,dir||1)};
  window.jpApply=function(){
    if(done)return;done=true;
    var go=function(){translate();assets();
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches){setup();schedule(true)}};
    if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
  };
  if(window.__jp)window.jpApply();
})();

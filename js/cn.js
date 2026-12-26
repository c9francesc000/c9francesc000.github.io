/* China edition: Chinese text, red artwork, and a dragon that crosses the page now and then. */
(function(){
  var done=false;
  var CNSET={'face.png':1,'face-404.png':1,'face-video.png':1,'mouth-happy.png':1,'mouth-sad.png':1,'favicon.png':1,
    'logo-faccia.mp4':1,'logo-nome.mp4':1,'about-faccia.mp4':1,'logo-faccia-poster.png':1,'logo-nome-poster.png':1,'about-faccia-poster.jpg':1};
  var cnUrl=function(u){
    if(!u)return u;var m=u.match(/^(.*assets\/(?:img|video)\/)([^\/?#]+)\.(png|jpg|mp4)$/);
    return(m&&CNSET[m[2]+'.'+m[3]])?m[1]+m[2]+'-cn.'+m[3]:u;
  };
  var norm=function(t){return t.replace(/\s+/g,' ').trim()};
  var tr=function(t){var k=norm(t);return window.ZH[k]};
  function translate(){
    var Z=window.ZH||{};
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,list=[];
    while((n=w.nextNode())){var p=n.parentNode&&n.parentNode.nodeName;if(p==='SCRIPT'||p==='STYLE')continue;list.push(n)}
    list.forEach(function(n){var z=Z[norm(n.data)];if(z)n.data=n.data.match(/^\s*/)[0]+z+n.data.match(/\s*$/)[0]});
    // titles that are split over several elements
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
      if(e.tagName==='LINK'){e.href=cnUrl(e.getAttribute('href'));return}
      var po=e.getAttribute&&e.getAttribute('poster');if(po)e.setAttribute('poster',cnUrl(po));
      var s=e.getAttribute('src'),c=cnUrl(s);
      if(c&&c!==s){
        var wasPlaying=e.tagName==='VIDEO'&&!e.paused&&!e.ended;
        e.setAttribute('src',c);
        if(e.tagName==='VIDEO'){e.load();if(wasPlaying||e.hasAttribute('autoplay'))e.play&&e.play().catch(function(){})}
      }
    });
  }
  /* ---------- dragon ---------- */
  var INK='#A8141C',CREAM='#F1EFE3',cv,cx,W,H,dpr=1,busy=false,seed=0;
  function setup(){
    if(cv)return;cv=document.createElement('canvas');cv.className='dragon';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
    cx=cv.getContext('2d');
    var rs=function(){dpr=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px'};
    rs();addEventListener('resize',rs);
  }
  var N=70;
  function frame(hx,t,dir,y0,S,A,lam,L){
    cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
    if(dir<0){cx.translate(W,0);cx.scale(-1,1)}
    var seg=L/(N-1),ph=t*1.1;
    var Y=function(x){return y0+A*Math.sin(6.2832*x/lam+ph)};
    var P=[],i;
    for(i=0;i<N;i++){
      var x=hx-i*seg*0.93,y=Y(x),dy=A*6.2832/lam*Math.cos(6.2832*x/lam+ph),d=Math.hypot(1,dy);
      var u=i/(N-1),w=S*1.3*(i<5?18+i*1.8:27*Math.pow(1-u,0.72)+2.4);
      P.push({x:x,y:y,tx:1/d,ty:dy/d,nx:-dy/d,ny:1/d,w:w});
    }
    var line=function(w,c){cx.lineWidth=w;cx.strokeStyle=c||INK;cx.lineJoin='round';cx.lineCap='round'};
    /* legs */
    [.26,.37,.62,.73].forEach(function(f,k){
      var p=P[Math.round(f*(N-1))],sw=Math.sin(t*5+k*1.7)*.35,sc=S*(k<2?1:.9);
      var bx=p.x+p.nx*p.w*.8,by=p.y+p.ny*p.w*.8;
      var kx=bx+p.nx*30*sc-p.tx*16*sc+Math.sin(sw)*10*sc,ky=by+p.ny*30*sc-p.ty*16*sc;
      var fx=kx+p.nx*26*sc-p.tx*(8+sw*22)*sc,fy=ky+p.ny*26*sc-p.ty*(8+sw*22)*sc;
      line(3.4*S);cx.beginPath();cx.moveTo(bx,by);cx.quadraticCurveTo(kx,ky,fx,fy);cx.stroke();
      line(2.4*S);for(var c=-1;c<=1;c++){cx.beginPath();cx.moveTo(fx,fy);
        cx.quadraticCurveTo(fx+(p.nx*10+p.tx*c*8)*sc,fy+(p.ny*10+p.ty*c*8)*sc,fx+(p.nx*15+p.tx*(c*12+6))*sc,fy+(p.ny*15+p.ty*(c*12+6))*sc);cx.stroke()}
    });
    /* body */
    cx.beginPath();
    for(i=0;i<N;i++){var q=P[i];i?cx.lineTo(q.x-q.nx*q.w,q.y-q.ny*q.w):cx.moveTo(q.x-q.nx*q.w,q.y-q.ny*q.w)}
    for(i=N-1;i>=0;i--){var q2=P[i];cx.lineTo(q2.x+q2.nx*q2.w,q2.y+q2.ny*q2.w)}
    cx.closePath();cx.fillStyle=CREAM;cx.fill();line(3.4*S);cx.stroke();
    /* belly plates */
    line(1.5*S);cx.beginPath();
    for(i=2;i<N-2;i++){var b=P[i];i>2?cx.lineTo(b.x+b.nx*b.w*.5,b.y+b.ny*b.w*.5):cx.moveTo(b.x+b.nx*b.w*.5,b.y+b.ny*b.w*.5)}
    cx.stroke();cx.beginPath();
    for(i=3;i<N-3;i+=2){var b2=P[i];cx.moveTo(b2.x+b2.nx*b2.w*.5,b2.y+b2.ny*b2.w*.5);cx.lineTo(b2.x+b2.nx*b2.w*.92,b2.y+b2.ny*b2.w*.92)}
    cx.stroke();
    /* scales */
    line(1.4*S);cx.beginPath();
    for(i=3;i<N-4;i+=2){var s=P[i],ww=s.w*.46;
      for(var r=-1;r<=1;r+=2){var ox=s.x-s.nx*s.w*.0,oy=s.y-s.ny*s.w*.0;
        var cxp=s.x-s.nx*ww*r*0,cyp=s.y-s.ny*ww*r*0;}
      cx.moveTo(s.x-s.nx*ww*1.0,s.y-s.ny*ww*1.0);
      cx.quadraticCurveTo(s.x-s.tx*ww*1.1,s.y-s.ty*ww*1.1,s.x,s.y);
      cx.quadraticCurveTo(s.x-s.tx*ww*1.1,s.y-s.ty*ww*1.1,s.x+s.nx*ww*.35,s.y+s.ny*ww*.35);
    }
    cx.stroke();
    /* dorsal spikes */
    cx.fillStyle=INK;
    for(i=3;i<N-2;i+=2){var d=P[i],h=S*(15*(1-i/N)+4),bx2=d.x-d.nx*d.w,by2=d.y-d.ny*d.w,nx=P[i+1];
      var ex=nx.x-nx.nx*nx.w,ey=nx.y-nx.ny*nx.w;
      cx.beginPath();cx.moveTo(bx2,by2);cx.lineTo(bx2-d.nx*h-d.tx*h*.9,by2-d.ny*h-d.ty*h*.9);cx.lineTo(ex,ey);cx.closePath();cx.fill()}
    /* tail tuft */
    var tp=P[N-1],tq=P[N-4];line(2.6*S);
    for(var k=-2;k<=2;k++){cx.beginPath();cx.moveTo(tp.x,tp.y);
      cx.quadraticCurveTo(tp.x-tp.tx*18*S+tp.nx*k*8*S,tp.y-tp.ty*18*S+tp.ny*k*8*S,tp.x-tp.tx*(34+Math.abs(k)*-4)*S+tp.nx*k*(16+Math.sin(t*7+k)*4)*S,tp.y-tp.ty*(34-Math.abs(k)*4)*S+tp.ny*k*(16+Math.sin(t*7+k)*4)*S);cx.stroke()}
    /* head */
    var hp=P[0],ang=Math.atan2(hp.ty,hp.tx);
    cx.save();cx.translate(hp.x,hp.y);cx.rotate(ang);cx.scale(S*1.15,S*1.15);
    var lw=function(w){cx.lineWidth=w;cx.strokeStyle=INK;cx.lineJoin='round';cx.lineCap='round'};
    var sw2=Math.sin(t*5);
    /* hair behind head */
    lw(2.2);for(var hk=0;hk<4;hk++){cx.beginPath();cx.moveTo(-4,-26-hk*3);
      cx.bezierCurveTo(-30,-42-hk*6+sw2*4,-50,-30-hk*6-sw2*5,-74-hk*6,-38-hk*10+sw2*6);cx.stroke()}
    /* horns */
    lw(4.2);cx.beginPath();cx.moveTo(30,-36);cx.bezierCurveTo(34,-62,14,-84,-30,-92);cx.stroke();
    lw(3);cx.beginPath();cx.moveTo(26,-58);cx.bezierCurveTo(34,-76,22,-88,4,-98);cx.stroke();
    cx.beginPath();cx.moveTo(12,-80);cx.bezierCurveTo(14,-92,2,-100,-14,-102);cx.stroke();
    /* lower jaw */
    cx.beginPath();cx.moveTo(8,10);cx.bezierCurveTo(40,20,84,18,118,4);cx.bezierCurveTo(122,14,112,24,96,28);cx.bezierCurveTo(70,38,34,36,0,26);cx.closePath();
    cx.fillStyle=CREAM;cx.fill();lw(3.2);cx.stroke();
    /* mouth */
    cx.beginPath();cx.moveTo(26,8);cx.bezierCurveTo(64,4,98,0,122,-6);cx.lineTo(116,6);cx.bezierCurveTo(90,16,52,18,26,12);cx.closePath();cx.fillStyle=INK;cx.fill();
    /* upper head */
    cx.beginPath();cx.moveTo(0,-24);cx.bezierCurveTo(12,-36,30,-42,52,-42);cx.bezierCurveTo(84,-42,104,-32,120,-24);
    cx.bezierCurveTo(132,-20,134,-10,126,-6);cx.bezierCurveTo(112,-4,90,0,60,2);cx.lineTo(22,8);cx.lineTo(0,12);cx.closePath();
    cx.fillStyle=CREAM;cx.fill();lw(3.4);cx.stroke();
    /* teeth */
    cx.fillStyle=CREAM;lw(1.6);
    [[50,2],[66,0],[82,-1],[98,-3],[112,-5]].forEach(function(a){cx.beginPath();cx.moveTo(a[0]-5,a[1]);cx.lineTo(a[0],a[1]+9);cx.lineTo(a[0]+5,a[1]-1);cx.closePath();cx.fill();cx.stroke()});
    [[62,15],[84,12]].forEach(function(a){cx.beginPath();cx.moveTo(a[0]-4,a[1]);cx.lineTo(a[0],a[1]-8);cx.lineTo(a[0]+4,a[1]);cx.closePath();cx.fill();cx.stroke()});
    /* eye, brow, nostril, snout bump */
    cx.beginPath();cx.moveTo(48,-26);cx.quadraticCurveTo(58,-34,70,-26);cx.quadraticCurveTo(58,-19,48,-26);cx.closePath();cx.fillStyle=CREAM;cx.fill();lw(2.4);cx.stroke();
    cx.beginPath();cx.arc(59,-26,3.4,0,6.3);cx.fillStyle=INK;cx.fill();
    lw(3.6);cx.beginPath();cx.moveTo(42,-36);cx.quadraticCurveTo(58,-44,78,-32);cx.stroke();
    cx.beginPath();cx.arc(118,-17,2.8,0,6.3);cx.fillStyle=INK;cx.fill();
    lw(2);cx.beginPath();cx.moveTo(100,-30);cx.quadraticCurveTo(112,-34,122,-27);cx.stroke();
    cx.beginPath();cx.moveTo(6,-14);cx.quadraticCurveTo(26,-12,38,-6);cx.moveTo(8,-4);cx.quadraticCurveTo(24,-2,34,2);cx.stroke();
    /* whiskers and beard */
    lw(2.4);
    cx.beginPath();cx.moveTo(122,-10);cx.bezierCurveTo(150,-14+sw2*6,168,12+sw2*8,150,40+sw2*10);cx.stroke();
    cx.beginPath();cx.moveTo(118,-6);cx.bezierCurveTo(146,6+sw2*5,150,30+sw2*6,128,54+sw2*8);cx.stroke();
    cx.beginPath();cx.moveTo(84,26);cx.quadraticCurveTo(76,46+sw2*3,64,56+sw2*4);cx.moveTo(94,24);cx.quadraticCurveTo(90,44+sw2*3,82,58+sw2*4);cx.stroke();
    cx.restore();
  }
  function fly(){
    if(busy)return;busy=true;setup();
    var dir=Math.random()<.5?1:-1,S=Math.max(.5,Math.min(1.1,innerWidth/1300)),L=Math.min(880*S/.9,innerWidth*1.05),
      A=70*S,lam=560*S,y0=innerHeight*(.3+Math.random()*.35),speed=260*S+90,
      x0=-170*S*1.15-20,xE=innerWidth+L+60,T=(xE-x0)/speed,st=performance.now();
    var step=function(now){
      var t=(now-st)/1000,p=t/T;
      if(p>=1){cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);busy=false;schedule();return}
      frame(x0+t*speed+ (0),t,dir,y0,S,A,lam,L);requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  var timer;
  function schedule(first){clearTimeout(timer);timer=setTimeout(fly,(first?6000:32000+Math.random()*16000))}
  window.__dragonNow=function(){fly()};
  window.__dragonStill=function(hx,t,dir){setup();var S=Math.max(.5,Math.min(1.1,innerWidth/1300));frame(hx,t,dir||1,innerHeight*.45,S,70*S,560*S,Math.min(880*S/.9,innerWidth*1.05))};
  window.cnApply=function(){
    if(done)return;done=true;
    var go=function(){translate();assets();
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches){setup();schedule(true)}};
    if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
  };
  if(window.__cn)window.cnApply();
})();

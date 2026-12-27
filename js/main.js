(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var body=document.body;
// header shrink
var sc=function(){body.classList.toggle('scrolled',scrollY>40)};addEventListener('scroll',sc,{passive:true});sc();
// header loops: pause when reduced motion
document.querySelectorAll('.logo video').forEach(function(v){if(reduce){v.removeAttribute('autoplay');v.pause()}else{var p=v.play();p&&p.catch(function(){})}});
// home loops: load + play only when in viewport
var loops=document.querySelectorAll('video.loop');
if(loops.length&&!reduce&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(en){var v=en.target;
    if(en.isIntersecting){
      if(!v.src){v.src=v.dataset.src;v.addEventListener('playing',function(){v.classList.add('on')},{once:true})}
      var p=v.play();p&&p.catch(function(){});
    }else if(v.src){v.pause()}
  })},{threshold:.25});
  loops.forEach(function(v){io.observe(v)});
}
// about: eyes follow pointer
var portrait=document.getElementById('portrait');
if(portrait&&!reduce){
  var eyes=portrait.querySelectorAll('.eye'),svg=portrait.querySelector('svg');
  var offs=[[0,0],[0,0]],tgt=[[0,0],[0,0]],eraf=0,elast=0;
  // both eyes glide together, same speed, driven by one frame loop (no CSS transition: Safari times each eye differently)
  var eyeStep=function(now){eraf=0;var dt=Math.min(now-(elast||now),50);elast=now;
    if(typeof dizzy!=='undefined'&&dizzy||typeof busy!=='undefined'&&busy){elast=0;return}
    var f=1-Math.exp(-dt/45),more=false;
    eyes.forEach(function(e,i){var o=offs[i],t=tgt[i],nx=o[0]+(t[0]-o[0])*f,ny=o[1]+(t[1]-o[1])*f;
      if(Math.abs(t[0]-nx)>.03||Math.abs(t[1]-ny)>.03)more=true;else{nx=t[0];ny=t[1]}
      offs[i]=[nx,ny];e.style.transform='translate('+nx.toFixed(2)+'px,'+ny.toFixed(2)+'px)'});
    if(more)eraf=requestAnimationFrame(eyeStep);else elast=0};
  var look=function(cx,cy){var r=svg.getBoundingClientRect(),s=r.width/svg.viewBox.baseVal.width;
    eyes.forEach(function(e,idx){var b=e.getBBox(),ex=r.left+(b.x+b.width/2)*s,ey=r.top+(b.y+b.height/2)*s;
      var dx=cx-ex,dy=cy-ey,d=Math.hypot(dx,dy)||1,m=Math.min(d/6,24)/s*s;
      var k=Math.min(24,d/s/8);tgt[idx]=[dx/d*k,dy/d*k]});if(!eraf)eraf=requestAnimationFrame(eyeStep)};
  var nudge=function(cx,cy){var nx=Math.max(-1,Math.min(1,(cx/innerWidth-.5)*2)),ny=Math.max(-1,Math.min(1,(cy/innerHeight-.5)*2));
    portrait.style.transform='translate('+(nx*14).toFixed(1)+'px,'+(ny*9).toFixed(1)+'px) rotate('+(nx*1.1).toFixed(2)+'deg)'};
  var dizzy=false,samples=[],cool=0;
  var EM=window.EYEM,NS='http://www.w3.org/2000/svg',SP=[],DOT=[];
  var easeIO=function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
  eyes.forEach(function(e,i){var A=EM[i].a,n=A.length/2,ar=0,mx=0,my=0;for(var q=0;q<n;q++){var x1=A[2*q],y1=A[2*q+1],x2=A[2*((q+1)%n)],y2=A[2*((q+1)%n)+1];ar+=x1*y2-x2*y1;mx+=x1;my+=y1}
    DOT[i]={x:mx/n,y:my/n,d:2*Math.sqrt(Math.abs(ar)/2/Math.PI)*.9};
    var p=document.createElementNS(NS,'path');p.setAttribute('fill','none');p.setAttribute('stroke',getComputedStyle(document.documentElement).getPropertyValue('--g2').trim()||'#10551d');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.style.opacity=0;svg.appendChild(p);SP[i]=p});
  var D2=[108,100],SG=[1,-1];
  // e: 0 = dot, 1 = full spiral; ang in radians
  var paint=function(i,e,ox,oy,ang){
    var sx=EM[i].ox,sy=EM[i].oy,cx=ox+(sx-ox)*e,cy=oy+(sy-oy)*e,R=D2[i]/2*(.02+.98*e),turns=.3+2.3*e,w=DOT[i].d+(8-DOT[i].d)*e,s='';
    for(var k=0;k<=120;k++){var t=k/120,th=t*turns*2*Math.PI+ang,r=R*t;s+=(k?' L':'M')+(cx+SG[i]*r*Math.cos(th)).toFixed(1)+' '+(cy+r*Math.sin(th)).toFixed(1)}
    SP[i].setAttribute('d',s);SP[i].setAttribute('stroke-width',w.toFixed(1));SP[i].style.opacity=1;
    eyes[i].style.opacity=Math.max(0,1-e*4)};
  var makeDizzy=function(){
    dizzy=true;portrait.classList.add('dizzy','eyesdz');
    var T0=performance.now(),IN=650,SPIN=900,OUT=650,last=T0,ang=[0,0],st=[0,1].map(function(i){return[DOT[i].x+offs[i][0],DOT[i].y+offs[i][1]]});
    var reset=false;
    var step=function(now){
      var T=now-T0,dt=Math.min(now-last,50)/1000;last=now;var e;
      if(T<IN)e=easeIO(T/IN);else if(T<IN+SPIN)e=1;else e=1-easeIO(Math.min(1,(T-IN-SPIN)/OUT));
      if(!reset&&T>=IN){reset=true;eyes.forEach(function(e){e.style.transform='none'})}
      for(var i=0;i<2;i++){
        ang[i]+=(i?-1:1)*7.5*dt*(.25+.75*e);
        var ox=T<IN+SPIN?DOT[i].x+(st[i][0]-DOT[i].x)*(1-e):DOT[i].x,oy=T<IN+SPIN?DOT[i].y+(st[i][1]-DOT[i].y)*(1-e):DOT[i].y;
        paint(i,e,ox,oy,ang[i])}
      if(T>=IN+SPIN&&portrait.classList.contains('dizzy'))portrait.classList.remove('dizzy');
      if(T<IN+SPIN+OUT)requestAnimationFrame(step);
      else{for(var j=0;j<2;j++){SP[j].style.opacity=0;eyes[j].style.opacity='';eyes[j].style.transform='';offs[j]=[0,0]}
        portrait.classList.remove('eyesdz');dizzy=false;samples=[];cool=performance.now()+1000}
    };
    requestAnimationFrame(step);
  };
  var track=function(x,y){
    var now=performance.now();if(dizzy||busy||now<cool)return;
    samples.push([now,x,y]);while(samples.length&&now-samples[0][0]>1200)samples.shift();
    if(samples.length<12||now-samples[0][0]<900)return;
    var cx=0,cy=0;samples.forEach(function(p){cx+=p[1];cy+=p[2]});cx/=samples.length;cy/=samples.length;
    var tot=0,rad=0;
    for(var i=1;i<samples.length;i++){var a1=Math.atan2(samples[i-1][2]-cy,samples[i-1][1]-cx),a2=Math.atan2(samples[i][2]-cy,samples[i][1]-cx),d=a2-a1;
      if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;tot+=d;rad+=Math.hypot(samples[i][1]-cx,samples[i][2]-cy)}
    rad/=samples.length-1;
    if(Math.abs(tot)>=Math.PI*5&&rad>25)makeDizzy();
  };
  // brow morph (normal <-> angry), point-by-point interpolation
  var B=window.BROWS,bp={l:portrait.querySelector('.bl3'),r:portrait.querySelector('.br3')},bt=0,btar=0,braf=0,bprev=0;
  var draw=function(t){['l','r'].forEach(function(k){var a=B[k].a,b=B[k].b,s='M';for(var i=0;i<a.length;i+=2){s+=(i?' L':'')+(a[i]+(b[i]-a[i])*t).toFixed(1)+' '+(a[i+1]+(b[i+1]-a[i+1])*t).toFixed(1)}bp[k].setAttribute('d',s+'Z')})};
  var ease=function(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
  var morph=function(to){btar=to;cancelAnimationFrame(braf);var from=bt,t0=performance.now(),dur=520*Math.abs(to-from)||1;
    if(reduce){bt=to;draw(bt);return}
    (function step(now){var p=Math.max(0,Math.min(1,(now-t0)/dur));bt=from+(to-from)*ease(p);draw(bt);if(p<1)braf=requestAnimationFrame(step)})(t0)};
  if(B){draw(0)}
  // chin tick (touch): happy -> sad morph by bending the shape downward
  var TK=window.TICK,tickEl=portrait.querySelector('.tick'),tt=0,traf=0,touchTick=!!(TK&&tickEl&&matchMedia('(hover:none)').matches);
  var drawTick=function(t){if(!touchTick)return;var A=TK.a,B=TK.b,s='M';for(var i=0;i<A.length;i+=2){s+=(i?' L':'')+(A[i]+(B[i]-A[i])*t).toFixed(1)+' '+(A[i+1]+(B[i+1]-A[i+1])*t).toFixed(1)}tickEl.setAttribute('d',s+'Z')};
  var tmorph=function(to){if(!touchTick)return;cancelAnimationFrame(traf);var from=tt,t0=performance.now(),dur=520*Math.abs(to-from)||1;
    (function step(now){var p=Math.max(0,Math.min(1,(now-t0)/dur));tt=from+(to-from)*ease(p);drawTick(tt);if(p<1)traf=requestAnimationFrame(step)})(t0)};
  drawTick(0);
  var busy=false,t1,t2,t3,t4,pv=matchMedia('(hover:none)').matches?portrait.querySelector('.pv'):null;
  if(pv){pv.preload='auto';pv.play().catch(function(){})}
  portrait.addEventListener('animationend',function(e){if(e.animationName==='shake')portrait.classList.remove('shake')});
  portrait.addEventListener('selectstart',function(e){e.preventDefault()});
  portrait.addEventListener('dragstart',function(e){e.preventDefault()});
  portrait.addEventListener('mousedown',function(e){e.preventDefault()});
  portrait.addEventListener('click',function(){
    if(dizzy)return;
    busy=true;samples=[];clearTimeout(t1);clearTimeout(t2);clearTimeout(t3);clearTimeout(t4);
    if(pv){pv.pause();try{pv.currentTime=0}catch(e){}portrait.classList.add('vhide')}
    portrait.classList.remove('angry');portrait.classList.add('hurt');if(B)morph(0);tmorph(1);
    portrait.classList.remove('shake');void portrait.offsetWidth;portrait.classList.add('shake');
    t1=setTimeout(function(){portrait.classList.remove('hurt');portrait.classList.add('angry');if(B)morph(1);
      t2=setTimeout(function(){portrait.classList.remove('angry');if(B)morph(0);busy=false;tmorph(0);
        if(pv)t3=setTimeout(function(){portrait.classList.remove('vhide');t4=setTimeout(function(){pv.play().catch(function(){})},500)},600)},1100)},800);
  });
  var move=function(x,y){if(!dizzy&&!busy)look(x,y);nudge(x,y);track(x,y)};
  if(!matchMedia('(hover:none)').matches){addEventListener('pointermove',function(e){move(e.clientX,e.clientY)})}
}

// headline with typing
(function(){
  var hl=document.querySelector('.hl');if(!hl)return;
  var phrases=JSON.parse(hl.dataset.phrases),rotate=hl.dataset.rotate==='1';var skip=matchMedia('(hover:none)').matches?JSON.parse(hl.dataset.skipTouch||'[]'):[];
  var filt=function(a){return a.filter(function(_,i){return skip.indexOf(i)<0})};
  var L=JSON.parse(hl.dataset.late||'[]'),late=filt(phrases.map(function(_,i){return L.indexOf(i)>=0}));
  phrases=filt(phrases);hl.__set=function(a){phrases=filt(a)};
  var firstVisit=true;try{firstVisit=!localStorage.getItem('hl-seen');localStorage.setItem('hl-seen','1')}catch(e){}
  var text=hl.querySelector('.hl-text'),typ=hl.querySelector('.hl-typing');
  var pick=function(noLate){
    if(phrases.length<2)return 0;
    var st;try{st=JSON.parse(localStorage.getItem('hl-bag2')||'{}')}catch(e){st={}}
    var used=(st.used||[]).filter(function(i){return i<phrases.length}),last=st.last;
    var pool=[];for(var i=0;i<phrases.length;i++)if(used.indexOf(i)<0&&i!==last)pool.push(i);
    if(!pool.length){used=[];for(var k=0;k<phrases.length;k++)if(k!==last)pool.push(k)}
    if(noLate){var p2=pool.filter(function(i){return!late[i]});if(p2.length)pool=p2}
    var n=pool[Math.floor(Math.random()*pool.length)];used.push(n);
    try{localStorage.setItem('hl-bag2',JSON.stringify({used:used,last:n}))}catch(e){}
    return n;
  };
  var setH=function(el){hl.style.height=el.offsetHeight+'px'};
  var reset=function(el){el.style.transition='none';el.classList.remove('is-in','is-out');void el.offsetWidth;el.style.transition=''};
  var inn=function(el){reset(el);void el.offsetWidth;el.classList.add('is-in')};
  var out=function(el){el.classList.remove('is-in');el.classList.add('is-out')};
  var put=function(first){var s=phrases[pick(first)];text.innerHTML=s};
  var cur=text;
  put(firstVisit);
  if(reduce){text.classList.add('is-in');hl.style.height='auto';hl.style.transition='none';text.style.position='static';text.style.opacity=1;text.style.transform='none';return}
  addEventListener('resize',function(){setH(cur)});
  var showTyping=function(cb){inn(typ);cur=typ;setH(typ);setTimeout(cb,800)};
  var showText=function(){out(typ);cur=text;setH(text);setTimeout(function(){inn(text)},180)};
  var loop=function(){
    setTimeout(function(){
      out(text);
      setTimeout(function(){showTyping(function(){put();showText();loop()})},350);
    },5000);
  };
  setH(typ);
  showTyping(function(){showText();if(rotate)loop()});
})();
// lightbox
var figs=[].slice.call(document.querySelectorAll('.gallery .g'));
if(figs.length){
  var lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');
  lb.innerHTML='<div class="lb-stage"><img alt=""></div><button class="lb-close" aria-label="Close">×</button><button class="lb-prev" aria-label="Previous">‹</button><button class="lb-next" aria-label="Next">›</button><div class="lb-count"></div>';
  document.body.appendChild(lb);
  var im=lb.querySelector('img'),cnt=lb.querySelector('.lb-count'),cur=0,zoom=false,tx=0,ty=0,sc=1;
  if(figs.length<2)lb.classList.add('single');
  var apply=function(){im.style.transform=zoom?'translate('+tx+'px,'+ty+'px) scale('+sc+')':'none'};
  var resetZ=function(){zoom=false;tx=ty=0;sc=1;lb.classList.remove('zoom');apply()};
  var show=function(i){cur=(i+figs.length)%figs.length;resetZ();im.src=figs[cur].dataset.full;cnt.textContent=(cur+1)+' / '+figs.length};
  var open=function(i){show(i);lb.classList.add('open');body.style.overflow='hidden'};
  var close=function(){lb.classList.remove('open');body.style.overflow='';resetZ()};
  figs.forEach(function(f,i){f.addEventListener('click',function(){open(i)})});
  lb.querySelector('.lb-close').onclick=close;
  lb.querySelector('.lb-prev').onclick=function(e){e.stopPropagation();show(cur-1)};
  lb.querySelector('.lb-next').onclick=function(e){e.stopPropagation();show(cur+1)};
  lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('lb-stage'))close()});
  addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;
    if(e.key==='Escape')close();else if(e.key==='ArrowRight')show(cur+1);else if(e.key==='ArrowLeft')show(cur-1)});
  // click = zoom toggle at point; drag = pan when zoomed
  var drag=null,moved=false;
  im.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,tx:tx,ty:ty};moved=false;im.setPointerCapture(e.pointerId)});
  im.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;if(zoom){tx=drag.tx+dx;ty=drag.ty+dy;apply()}});
  im.addEventListener('pointerup',function(e){
    var d=drag;drag=null;if(!d)return;
    var dx=e.clientX-d.x;
    if(!zoom&&moved&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(e.clientY-d.y)){show(cur+(dx<0?1:-1));return}
    if(moved)return;
    if(zoom){resetZ()}else{var r=im.getBoundingClientRect();sc=2.4;zoom=true;lb.classList.add('zoom');
      tx=-(e.clientX-(r.left+r.width/2))*(sc-1);ty=-(e.clientY-(r.top+r.height/2))*(sc-1);apply()}
  });
}
})();

// touch devices, About page: the header logo stays still (the big face is already animated)
(function(){var p=document.getElementById('portrait'),v=document.querySelector('.logo-face');
  if(!p||!v||typeof v.pause!=='function'||!matchMedia('(hover:none)').matches)return;
  v.removeAttribute('autoplay');v.pause();try{v.currentTime=0}catch(e){}
  v.addEventListener('play',function(){v.pause()});
  v.addEventListener('loadeddata',function(){v.pause();try{v.currentTime=0}catch(e){}});
})();

// product page: gallery, 3D card, quantity
;(function(){
var g=document.getElementById('gal');if(!g)return;
var slides=[].slice.call(g.querySelectorAll('.slide')),ths=[].slice.call(g.querySelectorAll('.th')),s3=g.querySelector('.s3d'),scene=document.getElementById('scene'),card=document.getElementById('card3d'),wrap=g.querySelector('.stage-wrap');
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var RX0=8,RY0=-28,rx=RX0,ry=RY0,vx=0,vy=0,live=false,cur=0,raf=0;
var draw=function(){card.style.transform='rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg)'};
var size=function(){card.style.setProperty('--w',Math.round(Math.min(wrap.clientWidth*.74,wrap.clientHeight*1.2))+'px')};
size();addEventListener('resize',size);draw();
var stop=function(){cancelAnimationFrame(raf);raf=0;vx=vy=0};
var setLive=function(on){live=on;s3.classList.toggle('live',on);if(!on){stop();rx=RX0;ry=RY0;draw()}};
var go=function(i){cur=(i+slides.length)%slides.length;slides.forEach(function(s,k){s.classList.toggle('on',k===cur)});ths.forEach(function(t,k){t.classList.toggle('on',k===cur)});if(cur!==2)setLive(false);else size()};
ths.forEach(function(t){t.addEventListener('click',function(){go(+t.dataset.i)})});
g.querySelector('.prev').addEventListener('click',function(){go(cur-1)});g.querySelector('.next').addEventListener('click',function(){go(cur+1)});
var drag=null;
document.getElementById('b3d').addEventListener('click',function(){setLive(true);if(!reduce){var t0=performance.now(),a=ry,b=ry+360+30,ax=rx,bx=14;var step=function(n){var p=Math.min(1,(n-t0)/1100),e=1-Math.pow(1-p,3);ry=a+(b-a)*e;rx=ax+(bx-ax)*e;draw();if(p<1&&live&&!drag)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}scene.focus&&scene.focus({preventScroll:true})});
// drag to rotate (mouse, finger, pen)
scene.addEventListener('pointerdown',function(e){if(!live)return;stop();drag={x:e.clientX,y:e.clientY,t:performance.now()};scene.classList.add('drag');try{scene.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
scene.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y,now=performance.now(),dt=Math.max(8,now-drag.t);
  ry+=dx*.5;rx-=dy*.5;vy=dx*.5/dt*16;vx=-dy*.5/dt*16;drag.x=e.clientX;drag.y=e.clientY;drag.t=now;draw()});
var end=function(){if(!drag)return;drag=null;scene.classList.remove('drag');
  var fly=function(){vx*=.95;vy*=.95;ry+=vy;rx+=vx;draw();if(Math.abs(vx)+Math.abs(vy)>.05&&live)raf=requestAnimationFrame(fly);else raf=0};
  if(!reduce&&Math.abs(vx)+Math.abs(vy)>.3)raf=requestAnimationFrame(fly)};
scene.addEventListener('pointerup',end);scene.addEventListener('pointercancel',end);
scene.addEventListener('keydown',function(e){if(!live)return;var k={ArrowLeft:[0,-12],ArrowRight:[0,12],ArrowUp:[12,0],ArrowDown:[-12,0]}[e.key];if(k){rx+=k[0];ry+=k[1];draw();e.preventDefault()}});
// swipe between the flat images
var sw=null,sl=g.querySelector('.slides');
sl.addEventListener('pointerdown',function(e){if(live&&cur===2)return;sw={x:e.clientX,y:e.clientY}});
sl.addEventListener('pointerup',function(e){if(!sw)return;var dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5&&!(live&&cur===2))go(cur+(dx<0?1:-1))});
// quantity
var qn=g.parentNode.querySelector('.qn'),n=0;
g.parentNode.querySelector('.qm').addEventListener('click',function(){n=Math.max(0,n-1);qn.textContent=n});
g.parentNode.querySelector('.qp').addEventListener('click',function(){n=Math.min(99,n+1);qn.textContent=n});
})();

// about page: dictionary pop-up on "the torrezno."
;(function(){
var t=document.querySelector('.torr'),tip=document.getElementById('torrtip');if(!t||!tip)return;
var tm=0;
var place=function(){var r=t.getClientRects()[0]||t.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight,vw=document.documentElement.clientWidth,vh=innerHeight;
  var x=Math.max(12,Math.min(r.left,vw-w-12)),y=r.top-h-10;if(y<12)y=Math.min(r.bottom+10,vh-h-12);
  tip.style.left=x+'px';tip.style.top=y+'px'};
var at=0;var show=function(){at=performance.now();clearTimeout(tm);place();tip.classList.add('show');t.classList.add('open');tip.setAttribute('aria-hidden','false')};
var hide=function(){tm=setTimeout(function(){tip.classList.remove('show');t.classList.remove('open');tip.setAttribute('aria-hidden','true')},90)};
t.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')show()});t.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')hide()});t.addEventListener('focus',show);t.addEventListener('blur',hide);
var tg=function(e){e.stopPropagation();if(performance.now()-at<400)return;tip.classList.contains('show')?hide():show()};
var lastUp=0;
t.addEventListener('pointerup',function(e){if(e.pointerType==='mouse')return;lastUp=performance.now();tg(e)});
t.addEventListener('touchend',function(e){if(performance.now()-lastUp<400)return;lastUp=performance.now();tg(e)},{passive:true});
t.addEventListener('click',function(e){if(performance.now()-lastUp<700){e.stopPropagation();return}tg(e)});
document.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'&&tip.classList.contains('show')&&!t.contains(e.target)&&!tip.contains(e.target))hide()});
document.addEventListener('click',function(){if(tip.classList.contains('show'))hide()});
if(tip.parentNode!==document.body)document.body.appendChild(tip);
addEventListener('scroll',function(){if(tip.classList.contains('show'))place()},{passive:true});
addEventListener('resize',function(){if(tip.classList.contains('show'))place()});
})();

// product page: physical card / digital asset switch
;(function(){
var s=document.getElementById('fmt'),box=document.querySelector('.pinfo');if(!s||!box)return;
var set=function(){box.setAttribute('data-opt',s.value)};
s.value='physical';set();
s.addEventListener('change',set);
addEventListener('pageshow',function(){s.value='physical';set()});
})();

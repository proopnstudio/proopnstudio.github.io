'use strict';{
// ===================================================================== outils
const {COL,TL}=self.OPN,REG=self.REGLAGES;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mx=(a,b,k)=>a+(b-a)*k,vers=(v,c,rate,dt)=>v+(c-v)*(1-Math.exp(-rate*dt));
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,DPR=Math.min(self.devicePixelRatio||1,2),sou={x:0,y:0,la:0};
const lance=v=>{const p=v.play();if(p)p.catch(()=>{})};

// ===================================================================== les six lignes
const films=$('#films'),lignes=REG.films.map((f,i)=>{const b=document.createElement('button');b.className='ligne';b.style.setProperty('--i',i);b.setAttribute('aria-label',`Lancer ${f.titre}, ${f.genre}`);b.innerHTML=`<span class="bande"><video muted loop playsinline preload="${i<4?'auto':'metadata'}" poster="media/bandes/${f.id}.jpg" src="media/bandes/${f.id}${innerWidth<=700?'-petit':''}.mp4" tabindex="-1" aria-hidden="true"></video></span><span class="titre"></span><span class="genre"></span>`;
 $('.titre',b).textContent=f.titre;$('.genre',b).textContent=TL[f.id]&&TL[f.id].total?`${f.genre}, ${TL[f.id].total} sons`:f.genre;films.append(b);return b});
for(const [k,t] of [['instagram','Instagram'],['tiktok','TikTok'],['x','X']])if(REG[k]){const a=document.createElement('a');a.href=REG[k];a.target='_blank';a.rel='noopener';a.textContent=t;$('#reseaux').append(a)}
// les images ne tournent que quand on les voit
const bandes=$$('.bande video');let visee=-1,fige=false;const anime=()=>bandes.forEach((v,i)=>{const oui=v.vu&&!calme&&!fige&&(visee<0||visee==i);if(oui!=!v.paused)oui?lance(v):v.pause()});
const vues=new IntersectionObserver(L=>{for(const e of L)e.target.vu=e.isIntersecting;anime()},{threshold:.05});bandes.forEach(v=>vues.observe(v));films.addEventListener('pointerleave',()=>{visee=-1;anime()});

// ===================================================================== un clic : l'ecran s'ecarte, le film est derriere
const page=$('#page'),ecran=$('#ecran'),film=$('video',ecran),barre=$('.barre'),toile=$('canvas',barre),tete=$('i',barre);
{const r=document.createElement('span');r.className='reste';r.append(document.createElement('b'));toile.after(r)}const reste=$('.reste b');
let ouvert=null,pret='',av1=false,cache=0,fin=0;
// AV1 (plus beau, plus leger) seulement si l'appareil le lit sans effort
if(navigator.mediaCapabilities)navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="av01.0.08M.10"',width:1920,height:1080,bitrate:1800000,framerate:24}}).then(r=>av1=r.supported&&r.smooth&&(r.powerEfficient||innerWidth>900)).catch(()=>{});
function prepare(f){if(pret==f.id)return;pret=f.id;film.src=`media/films/${f.id}${av1?'-av1':''}.mp4${f.debut?'#t='+f.debut:''}`;film.preload='auto';film.load()}
film.addEventListener('loadedmetadata',()=>{const f=ouvert||REG.films.find(q=>q.id==pret);if(f&&f.debut&&film.currentTime<f.debut-.2)film.currentTime=f.debut});
film.addEventListener('error',()=>{if(av1&&pret){av1=false;const f=REG.films.find(q=>q.id==pret);pret='';prepare(f);if(ouvert)lance(film)}});
for(const [e,c] of [['playing',0],['waiting',1],['seeked',0]])film.addEventListener(e,()=>ecran.classList.toggle('charge',!!c));
film.addEventListener('ended',()=>ferme());

function ouvre(i){if(ouvert)return;clearTimeout(fin);const f=REG.films[i],b=lignes[i],r=b.getBoundingClientRect(),H=innerHeight;taire();
 ecran.hidden=false;ecran.className='charge calme';fige=true;anime();prepare(f);if(film.readyState>0&&f.debut&&Math.abs(film.currentTime-f.debut)>.3||film.ended)film.currentTime=f.debut||0;film.volume=1;film.muted=false;ouvert=f;{const p=film.play();if(p)p.catch(()=>{if(ouvert==f&&film.paused){ecran.classList.remove('charge');ecran.classList.add('pause')}})}
 page.style.setProperty('--dh',Math.max(0,r.top)+6+'px');page.style.setProperty('--db',Math.max(0,H-r.bottom)+6+'px');
 [$('header'),...lignes.slice(0,i)].forEach(e=>e.classList.add('haut'));[...lignes.slice(i+1),$('#monstre'),$('#contact')].forEach(e=>e.classList.add('bas'));b.classList.add('choisi');document.documentElement.classList.add('film');page.inert=true;
 $('.nom').textContent=f.titre;history.pushState({f:f.id},'');
 fin=setTimeout(()=>{page.style.visibility='hidden';dessine(f);montre();$('.fermer').focus({preventScroll:true})},880);requestAnimationFrame(suit)}
function ferme(retour){if(!ouvert)return;const i=REG.films.indexOf(ouvert);ouvert=null;clearTimeout(fin);clearTimeout(cache);if(!retour&&history.state&&history.state.f)history.back();
 page.style.visibility='';page.inert=false;ecran.classList.add('calme');void page.offsetWidth;$$('.haut,.bas',page).forEach(e=>e.classList.remove('haut','bas'));lignes[i].classList.remove('choisi');document.documentElement.classList.remove('film');
 let n=10;const baisse=setInterval(()=>{n--;try{film.volume=Math.max(0,n/10)}catch(e){}if(n<=0){clearInterval(baisse);if(!ouvert)film.pause()}},45);fin=setTimeout(()=>{ecran.hidden=true;fige=false;visee=-1;anime()},900);lignes[i].focus({preventScroll:true})}
addEventListener('popstate',()=>{if(ouvert)ferme(true)});history.scrollRestoration='manual';
lignes.forEach((b,i)=>{let t=0;b.addEventListener('pointerenter',e=>{if(e.pointerType=='touch')return;visee=i;anime();t=setTimeout(()=>ouvert||prepare(REG.films[i]),140)});b.addEventListener('pointerleave',()=>clearTimeout(t));b.addEventListener('touchstart',()=>ouvert||prepare(REG.films[i]),{passive:true});b.addEventListener('click',()=>ouvre(i))});

// ------- pendant le film : un clic met en pause, la timeline sert de barre de lecture
function montre(){ecran.classList.remove('calme');clearTimeout(cache);if(!film.paused)cache=setTimeout(()=>ouvert&&!film.paused&&ecran.classList.add('calme'),2400)}
const bascule=()=>{if(film.paused)lance(film);else film.pause();ecran.classList.toggle('pause',film.paused);montre()};
film.addEventListener('click',()=>ouvert&&bascule());film.addEventListener('playing',()=>ecran.classList.remove('pause'));ecran.addEventListener('pointermove',e=>{if(ouvert&&e.pointerType!='touch')montre()});$('.fermer').addEventListener('click',()=>ferme());
const va=t=>{if(film.duration)film.currentTime=cl(t,0,film.duration-.1)};let glisse=false;const pointe=e=>{const b=barre.getBoundingClientRect();va(cl((e.clientX-b.left)/b.width)*film.duration)};
barre.addEventListener('pointerdown',e=>{glisse=true;barre.setPointerCapture(e.pointerId);pointe(e);montre()});barre.addEventListener('pointermove',e=>{if(glisse){pointe(e);montre()}});for(const n of ['pointerup','pointercancel'])barre.addEventListener(n,()=>glisse=false);
addEventListener('keydown',e=>{if(!ouvert)return;const k=e.key;if(k=='Escape')ferme();else if(k==' '&&!e.target.closest('.fermer')){e.preventDefault();bascule()}else if(k=='ArrowRight'||k=='ArrowLeft'){e.preventDefault();va(film.currentTime+(k=='ArrowRight'?5:-5));montre()}});
function suit(){if(!ouvert)return;requestAnimationFrame(suit);if(ecran.classList.contains('calme')||!film.duration)return;const k=film.currentTime/film.duration;tete.style.transform=`translate3d(${k*barre.clientWidth}px,0,0)`;reste.style.transform=`scaleX(${1-k})`;const s=Math.round(film.currentTime);if(barre.s!=s){barre.s=s;barre.setAttribute('aria-valuenow',s);barre.setAttribute('aria-valuemax',Math.round(film.duration));barre.setAttribute('aria-valuetext',`${s} secondes`)}}
// vraie timeline du projet, ou onde du son pour les autres videos
function dessine(f){const d=TL[f.id],w=barre.clientWidth,h=barre.clientHeight;toile.width=w*DPR;toile.height=h*DPR;const q=toile.getContext('2d');q.scale(DPR,DPR);if(!d)return;
 if(d.clips){const rh=h/d.n;for(const [r,a,b,c] of d.clips){const [x,y,z]=COL[c]||COL[0];q.fillStyle=`rgb(${x},${y},${z})`;q.fillRect(a/d.duree*w,r*rh,Math.max(1.5,(b-a)/d.duree*w-.3),Math.max(1.1,rh*.9))}}
 else{const n=d.onde.length,p=w/n;q.fillStyle='#ffd9a0';for(let i=0;i<n;i++){const v=Math.max(1,(d.onde.charCodeAt(i)-48)/60*h*.92);q.fillRect(i*p,(h-v)/2,Math.max(1,p*.62),v)}}}
addEventListener('resize',()=>{if(ouvert)dessine(ouvert)});
addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;sou.x=e.clientX;sou.y=e.clientY;sou.la=1},{passive:true});

// ===================================================================== son du cyclope
const Son={ctx:null,an:null,bus:null,lp:null,f:new Uint8Array(1024),w:new Uint8Array(2048),cache:{},
 reveil(){if(!this.ctx){const C=self.AudioContext||self.webkitAudioContext;this.ctx=new C({latencyHint:'interactive'});if(navigator.audioSession)try{navigator.audioSession.type='playback'}catch(e){}
   const c=this.ctx;this.bus=c.createGain();this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=20000;this.lp.Q.value=.3;this.an=c.createAnalyser();this.an.fftSize=2048;this.an.smoothingTimeConstant=.55;this.an.minDecibels=-82;this.an.maxDecibels=-18;this.bus.connect(this.lp).connect(this.an).connect(c.destination)}
  if(this.ctx.state!='running')this.ctx.resume();return this.ctx.state=='running'},
 charge(n){return this.cache[n]||(this.cache[n]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='sons/'+n+'.js';s.onload=ok;s.onerror=ko;document.head.append(s)}).then(async()=>{const O=self.OfflineAudioContext||self.webkitOfflineAudioContext;const o={};await Promise.all(Object.entries(self.SONS[n]).map(async([k,b])=>{const t=atob(b),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);o[k]=await new Promise((r,x)=>new O(2,48000,48000).decodeAudioData(u.buffer,r,x))}));delete self.SONS[n];return o}))},
 // lance toutes les pistes d'un son au meme instant ; g[nom] = son volume
 joue(b,{depuis=0,boucle=false}={}){const c=this.ctx,t0=c.currentTime+.02,L={},S=[];const o=c.createGain();o.connect(this.bus);for(const k in b){const s=c.createBufferSource(),g=c.createGain();s.buffer=b[k];s.loop=boucle;g.gain.value=0;s.connect(g).connect(o);s.start(t0,depuis);L[k]=g;S.push(s)}
  this.lp.frequency.cancelScheduledValues(t0);this.lp.frequency.setValueAtTime(20000,t0);const lat=c.outputLatency||c.baseLatency||0;
  return {g:L,t:()=>Math.max(depuis,c.currentTime-t0+depuis-lat),vol(k,v,d=.1){const p=L[k].gain,n=c.currentTime;p.cancelScheduledValues(n);p.setValueAtTime(p.value,n);p.linearRampToValueAtTime(v,n+Math.max(.005,d))},
   stop(d=.9,sourd=true){const n=c.currentTime;o.gain.setValueAtTime(o.gain.value,n);o.gain.setTargetAtTime(0,n,d/3.5);if(sourd){const q=Son.lp.frequency;q.cancelScheduledValues(n);q.setValueAtTime(q.value,n);q.exponentialRampToValueAtTime(180,n+d*.8)}for(const s of S)s.stop(n+d*1.6)}}},
 lis(){if(this.an){this.an.getByteFrequencyData(this.f);this.an.getByteTimeDomainData(this.w)}},
 // niveau de la bande i sur n, graves a gauche
 bande(i,n){if(!this.an)return 0;const hz=this.ctx.sampleRate/2048,a=38*Math.pow(9000/38,i/n),b=38*Math.pow(9000/38,(i+1)/n);let m=0,j0=Math.max(1,Math.floor(a/hz)),j1=Math.max(j0+1,Math.ceil(b/hz));for(let j=j0;j<j1;j++)m=Math.max(m,this.f[j]);return cl(Math.pow(m/255*(1+.45*i/n),1.7))},
 force(){if(!this.an)return 0;let s=0;for(let i=0;i<2048;i+=4){const v=(this.w[i]-128)/128;s+=v*v}return cl(Math.sqrt(s/512)*3.2)}};
// ===================================================================== le cyclope : trois couches, un oeil en temps reel
const COU={cri:[95,225,215],douleur:[255,92,104],taille:[255,184,72]};const Cy={on:{},piste:null,pa:0,ir:0,fe:.4,rx:0,ry:0,sh:0,sa:0,vu:false,n:0,f:0};
const taire=()=>{if(Cy.piste){Cy.piste.stop(.6);Cy.piste=null}for(const k in Cy.on)Cy.on[k]=0;$$('.cordes button').forEach(b=>b.setAttribute('aria-pressed','false'))};
$$('.cordes button').forEach(b=>b.addEventListener('click',async()=>{const k=b.dataset.couche;Son.reveil();Cy.on[k]=Cy.on[k]?0:1;b.setAttribute('aria-pressed',String(!!Cy.on[k]));const n=Object.values(Cy.on).filter(Boolean).length;const B=await Son.charge('monstre').catch(()=>null);if(!B)return;
 if(!n){if(Cy.piste){Cy.piste.stop(.7);Cy.piste=null}return}
 // chaque couche ajoutee relance le cri depuis le debut, pour l'entendre grossir
 if(Cy.on[k]||!Cy.piste){if(Cy.piste)Cy.piste.stop(.25,false);Cy.piste=Son.joue(B,{boucle:true});for(const q in Cy.on)if(Cy.on[q])Cy.piste.vol(q,1,.006);Cy.sh=.1;Cy.sa=n==3?1.4:.5}else Cy.piste.vol(k,0,.25)}));
const N=`precision highp float;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*vn(p);p=m*p+3.7;a*=.5;}return s;}
varying vec2 v;uniform vec2 uRg;uniform float uT,uIr,uPa,uPu,uLu,uFe,uShA,uSh,uTr;
void main(){vec2 p=v*.62+vec2(.00037,.00053);float r=length(p)/.30;float cr=fbm(p*8.+4.),cr2=fbm(p*25.+9.);float disc=smoothstep(1.012,.990,r),bord=1.-.55*pow(min(r,1.),5.);
 vec3 lu=vec3(.20,.40,.48)*(.14+1.05*smoothstep(.32,.74,cr)+.35*(cr2-.4))*bord*uLu;
 vec2 q=p/.30-uRg;float d=length(q);vec2 u=q/max(d,1e-4);float R0=.64,k=d/R0;float fib=fbm(u*13.+vec2(d*.9,-d*.6))*.62+fbm(u*38.+d*1.7)*.38;
 vec3 feu=mix(vec3(1.9,1.02,.26),vec3(1.25,.17,.016),smoothstep(.36,1.0,k));feu=mix(feu,vec3(1.6,.10,.03)*(1.2-.4*k),uTr);
 float it=(.16+1.75*smoothstep(.34,.64,fib))*(1.25-1.02*pow(min(k,1.1),4.));it*=.75+.55*smoothstep(.62,.40,abs(k-.52)*2.);
 float ir=smoothstep(R0+.028,R0-.022,d)*smoothstep(uPu-.012,uPu+.035,d);
 vec3 c=lu*mix(1.,.55+.45*smoothstep(R0,1.05,d),uIr);c*=1.-uIr*smoothstep(R0+.05,R0-.01,d);c+=feu*it*ir*uIr*.62;c+=vec3(1.,.62,.22)*.30*exp(-pow((d-uPu-.05)*18.,2.))*uIr*(.4+fib)*smoothstep(uPu-.005,uPu+.03,d);c*=mix(1.,smoothstep(uPu-.05,uPu+.02,d),uIr);
 float X=p.x/.30,Y=p.y/.30,li=uPa*sqrt(max(0.,1.03-X*X)),y=Y+(1.-uPa)*.10*(1.-X*X),vis=smoothstep(-.012,.02,li-abs(y));
 vec3 pp=vec3(.030,.052,.064)*(.35+1.1*cr)*bord*(.6+.9*smoothstep(-.9,.9,Y));pp+=vec3(.10,.19,.23)*pow(min(r,1.),9.)*smoothstep(-.7,.8,Y)*.8;
 float fe=exp(-abs(abs(y)-li)*46.)*smoothstep(1.02,.55,abs(X));pp+=vec3(1.5,.36,.04)*fe*uFe;pp+=vec3(.55,.10,.01)*exp(-abs(abs(y)-li)*9.)*smoothstep(1.,.3,abs(X))*uFe*.35;
 c=mix(pp,c,vis)*disc;float ou=uIr*uPa;float h=.020/(r*r*.55+.03)*smoothstep(.96,1.05,r);c+=(vec3(.16,.34,.42)*uLu*.55*(1.-uIr*.6)+vec3(1.25,.40,.06)*ou*.85+vec3(.35,.09,.015)*uFe*.35)*h;
 for(int i=0;i<2;i++){float gz=i==0?70.:125.;vec2 g=p*gz+float(i)*17.+vec2(uT*.12,-uT*.25);vec2 gi=floor(g),go=h22(gi+float(i)*31.);float gd=length(fract(g)-.25-.5*go);c+=vec3(1.7,.72,.16)*smoothstep(.22,.03,gd)*step(.70,h21(gi+9.))*exp(-pow((r-1.16)*3.2,2.))*step(1.,r)*ou*.9;}
 c+=vec3(1.5,.75,.30)*uShA*exp(-pow((length(p)-uSh)*17.,2.))*mix(.10,1.,smoothstep(.98,1.03,r));c*=smoothstep(1.,.62,length(v));
 c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2))+(h21(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.035;gl_FragColor=vec4(c*smoothstep(1.,.7,length(v)),1.);}`;
const oc=$('#oeil');let gl=null,U={};const cordes=$$('.cordes button').map(b=>({b,c:$('canvas',b),k:b.dataset.couche,a:0}));
function oeilPret(){gl=oc.getContext('webgl',{antialias:false,alpha:false})||0;if(!gl)return;const S=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};const p=gl.createProgram();gl.attachShader(p,S(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'));gl.attachShader(p,S(gl.FRAGMENT_SHADER,N));gl.linkProgram(p);gl.useProgram(p);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),2,gl.FLOAT,false,0,0);for(const n of ['uRg','uT','uIr','uPa','uPu','uLu','uFe','uShA','uSh','uTr'])U[n]=gl.getUniformLocation(p,n)}
let av=0;const tourne=ms=>{if(!Cy.vu)return;requestAnimationFrame(tourne);const now=ms/1000,dt=cl(now-av,.001,.1);av=now;if(document.hidden||ouvert)return;Son.lis();cyclope(now,dt)};document.addEventListener('visibilitychange',()=>document.hidden&&taire());
new IntersectionObserver(e=>{const av2=Cy.vu;Cy.vu=e[0].isIntersecting;if(Cy.vu&&!av2)requestAnimationFrame(tourne);if(Cy.vu){Son.charge('monstre').catch(()=>{});if(gl===null)oeilPret()}else if(Cy.piste)taire()},{rootMargin:'0px'}).observe($('#monstre'));
function cyclope(now,dt){if(!Cy.vu)return;const n=Object.values(Cy.on).filter(Boolean).length,f=Cy.piste?Son.force():0;Cy.f=vers(Cy.f,f,f>Cy.f?26:3.2,dt);
 const but=n?[0,.20,.46,.92][n]*(.35+.65*cl(Cy.f*1.9)):0;Cy.pa=vers(Cy.pa,but,but>Cy.pa?9:3,dt);Cy.fe=vers(Cy.fe,.34+.08*Math.sin(now*1.3)+(n?1.1*Cy.f:0),6,dt);Cy.sh+=dt*1.05;Cy.sa*=Math.exp(-dt*2.2);
 const b=oc.getBoundingClientRect(),vx=sou.la?cl((sou.x-b.left-b.width/2)/(b.width*.5),-1,1):Math.sin(now*.35)*.4,vy=sou.la?cl((sou.y-b.top-b.height/2)/(b.height*.5),-1,1):Math.sin(now*.27)*.2;Cy.rx=vers(Cy.rx,vx*.20,5,dt);Cy.ry=vers(Cy.ry,-vy*.14,5,dt);
 if(gl){const t=Math.min(Math.round(b.width*Math.min(DPR,1.25)),innerWidth<820?620:1000);if(oc.width!=t){oc.width=oc.height=t;gl.viewport(0,0,t,t)}gl.uniform2f(U.uRg,Cy.rx,Cy.ry);const V={uT:now%600,uIr:1,uPa:Cy.pa,uPu:.27-.07*Cy.f+(n==3?-.02:0),uLu:.62+.3*Cy.f,uFe:Cy.fe,uShA:Cy.sa,uSh:Cy.sh,uTr:.85*(Cy.on.douleur&&n<3?1:0)*Cy.f};for(const k in V)gl.uniform1f(U[k],V[k]);gl.drawArrays(gl.TRIANGLES,0,3)}
 for(const c of cordes){const w=c.c.clientWidth,h=c.c.clientHeight;if(c.w!=w){c.w=w;c.c.width=w*DPR;c.c.height=h*DPR}const q=c.c.getContext('2d');q.setTransform(DPR,0,0,DPR,0,0);q.clearRect(0,0,w,h);const on=Cy.on[c.k]&&Cy.piste?1:0;c.a=vers(c.a,on,on?14:5,dt);const surv=c.b.matches(':hover')&&!on?.10:0;const [r,v,bl]=COU[c.k];const col=k=>`rgba(${mx(244,r,c.a)|0},${mx(239,v,c.a)|0},${mx(230,bl,c.a)|0},${k})`;
  const dec=c.k=='cri'?0:c.k=='douleur'?600:1200;const tr=(lw,al)=>{q.beginPath();for(let x=0;x<=w;x+=2){const u=x/w,env=Math.sin(Math.PI*u);const s=Cy.piste?(Son.w[(dec+(x*.42|0))%2048]-128)/128:0;const y=h/2+env*(s*h*.95*c.a+Math.sin(x*.16+now*16)*h*surv);x?q.lineTo(x,y):q.moveTo(x,y)}q.strokeStyle=col(al);q.lineWidth=lw;q.stroke()};if(c.a>.05){tr(9,.10*c.a);tr(4,.28*c.a)}tr(1.6,.95)}}
self.__opn={ouvre,ferme,film,Cy,Son,lignes,get ouvert(){return ouvert}};
}

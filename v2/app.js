'use strict';{
const $=(s,r=document)=>r.querySelector(s),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,vers=(v,c,k,dt)=>v+(c-v)*(1-Math.exp(-k*dt));
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,DPR=Math.min(devicePixelRatio||1,2),FILMS='../media/films/';
const T=[['oppenheimer','Oppenheimer'],['odyssey','The Odyssey'],['creator','The Creator'],['etoile','L’étoile respire'],['cyclope','Le cri du cyclope'],['showreel','Showreel 2026']].map(([id,nom],i)=>({id,nom,i,...DATA[id],col:t=>'#'+DATA[id].c.substr(cl(Math.floor(t),0,DATA[id].n-1)*6,6),vol:t=>(DATA[id].v.charCodeAt(cl(Math.floor(t),0,DATA[id].n-1))-48)/60}));
let debut=0;for(const f of T){f.a=debut;debut+=f.n}const TOUT=debut;

// ================================================= la ligne : une barre = un instant (couleur = image, hauteur = son)
const ligne=$('#ligne'),cv=$('#ligne canvas'),g=cv.getContext('2d'),vue=$('#vue'),plan=$('.plan'),lire=$('.lire b'),noms=$('#noms');
let W=0,H=0,vert=false,B=[],pas=4,sw=0,sh=0,L=0,place=.09,cible=null,montee=calme?1:0,avant=0,film=null,img=-1,tenu=false,repos=0;
for(const f of T){const b=document.createElement('button');b.textContent=f.nom;b.addEventListener('click',()=>ouvre(f,f.deb,b));b.addEventListener('pointerenter',e=>{if(e.pointerType!='touch'){cible=(f.a+f.n*.32)/TOUT;repos=0}});noms.append(b);f.b=b;const p=new Image;p.src='planches/'+f.id+'.webp';p.decode&&p.decode().catch(()=>{});f.p=p}
function taille(){W=ligne.clientWidth;H=ligne.clientHeight;vert=W<520||H>W*.8;document.body.classList.toggle('vertical',vert);cv.width=W*DPR;cv.height=H*DPR;const long=vert?H:W;
 if(vert){sw=W;sh=Math.min(W*9/16,H*.5);sw=Math.min(W,sh*16/9)}else{sh=Math.min(H*.98,W*.40*9/16);sw=sh*16/9}
 const creux=16;L=long-(vert?sh:sw)-2*creux;const mini=vert?4.7:6.6;let s=1;while((L)/(TOUT/s+15)<mini&&s<24)s++;
 // regroupe les secondes en barres, avec un blanc entre deux videos
 B=[];for(const f of T){for(let t=0;t<f.n;t+=s){let v=0,k=0;for(let j=t;j<Math.min(f.n,t+s);j++){v+=f.vol(j);k++}v/=k;B.push({t:(f.a+t+s/2)/TOUT,v,c:f.col(t+Math.floor(k/2)),f})}if(f.i<5)for(let j=0;j<3;j++)B.push(null)}
 pas=L/B.length;B.forEach((b,i)=>{if(b)b.x=i*pas});vue.style.width=Math.round(sw)+'px';vue.style.height=Math.round(sh)+'px';plan.style.backgroundSize='';img=-1}
new ResizeObserver(taille).observe(ligne);
// position 0..1 dans tout le travail -> place sur la ligne (les blancs comptent)
const surLigne=p=>{let a=0,b=B.length-1;let m=null;for(const q of B)if(q){if(q.t<=p)m=q;else break}return m?m.x+pas:0};
const enTemps=x=>{let m=null;for(const q of B)if(q){if(q.x<=x)m=q;else break}return m?m.t:B.find(q=>q).t};
function montre(p){const s=p*TOUT;let f=T[0];for(const q of T)if(s>=q.a)f=q;const t=cl(s-f.a,0,f.n-.01),k=cl(Math.floor(t/3),0,f.nb-1);if(f!=film){film=f;lire.textContent=f.nom;for(const q of T)q.b.classList.toggle('la',q==f);plan.style.backgroundImage=`url(planches/${f.id}.webp)`;plan.style.backgroundSize=`800% ${f.li}00%`;img=-1}if(k!=img){img=k;plan.style.backgroundPosition=`${(k%8)/7*100}% ${f.li>1?Math.floor(k/8)/(f.li-1)*100:0}%`}return t}
function dessine(now){const long=vert?H:W,ht=vert?W:H,c=surLigne(place),creux=16,trou=(vert?sh:sw)+2*creux;g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);const e=Math.max(1,pas*.7),mid=vert?0:H/2,mx=vert?W:H;
 for(let i=0;i<B.length;i++){const b=B[i];if(!b)continue;const x=b.x<c?b.x:b.x+trou,u=calme?1:cl(montee*2.2-i/B.length*1.2),k=1-(1-u)**4,d=Math.abs((b.x<c?c-b.x:b.x-c))/pas,res=calme?0:.07*Math.sin(now*2.1-i*.16)*b.v;const h=Math.max(6,(b.v+res)*mx*(vert?.97:1))*k*(d<9?1-.10*Math.cos(d/9*Math.PI/2):1);g.fillStyle=b.c;vert?g.fillRect(0,x,h,e):g.fillRect(x,mid-h/2,e,h)}
 vue.style.transform=vert?`translate3d(0,${(c+creux).toFixed(1)}px,0)`:`translate3d(${(c+creux).toFixed(1)}px,${((H-sh)/2).toFixed(1)}px,0)`;vue.style.opacity=montee>.35?1:0}
function tour(ms){requestAnimationFrame(tour);const now=ms/1000,dt=cl(now-avant,.001,.06);avant=now;if(document.hidden||ouvert||!B.length)return;montee=vers(montee,1.02,1.9,dt);
 // sans personne, la tete avance toute seule et montre les plans
 if(cible!=null){place=vers(place,cible,tenu?22:10,dt);if(!tenu&&(repos+=dt)>1.6)cible=null}else if(!calme){place+=dt/95;if(place>.999)place=0}
 montre(place);dessine(now)}
// ------- survoler ou glisser = parcourir, cliquer = lancer
const lieu=e=>{const r=ligne.getBoundingClientRect(),u=vert?(e.clientY-r.top)/H:(e.clientX-r.left)/W,m=vert?sh/H/2:sw/W/2;return enTemps(cl((u-m)/(1-2*m))*L)};
let x0=0,y0=0,bouge=false,doigt=false;
ligne.addEventListener('pointerdown',e=>{if(e.button)return;x0=e.clientX;y0=e.clientY;bouge=false;doigt=e.pointerType=='touch';tenu=true;try{ligne.setPointerCapture(e.pointerId)}catch(_){}});
ligne.addEventListener('pointermove',e=>{if(e.pointerType=='touch'){if(!tenu)return;if(!bouge&&Math.hypot(e.clientX-x0,e.clientY-y0)>7)bouge=true;if(!bouge)return}cible=lieu(e);repos=0});
const lache=(e,non)=>{if(!tenu)return;tenu=false;repos=0;if(non||(doigt&&bouge))return;const r=vue.getBoundingClientRect(),dans=e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom;if(!dans&&doigt){place=cible=lieu(e)}const t=montre(place);ouvre(film,film.deb+Math.floor(t/3)*3,vue)};
ligne.addEventListener('pointerup',e=>lache(e));ligne.addEventListener('pointercancel',e=>lache(e,true));ligne.addEventListener('pointerleave',()=>{if(!tenu)repos=1});
vue.addEventListener('click',e=>{if(e.detail==0)ouvre(film,film.deb+montre(place),vue)});vue.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();cible=cl((cible??place)+d*6/TOUT,0,.999);repos=-2}});

// ================================================= lancer : les barres remplissent l'ecran, puis s'ouvrent sur le film
const ecran=$('#ecran'),v=$('#ecran video'),barre=$('.barre'),bc=$('.barre canvas'),tete=$('.barre i'),rideau=$('#rideau'),page=$('#page');let ouvert=null,pret='',av1=false,cache=0,dOu=null,encours=0;
if(navigator.mediaCapabilities)navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="av01.0.08M.10"',width:1920,height:1080,bitrate:1800000,framerate:24}}).then(r=>av1=r.supported&&r.smooth&&(r.powerEfficient||innerWidth>900)).catch(()=>{});
function charge(f,t){if(pret!=f.id){pret=f.id;v.src=`${FILMS}${f.id}${av1?'-av1':''}.mp4#t=${t.toFixed(2)}`;v.preload='auto';v.load()}else v.currentTime=t}
v.addEventListener('loadedmetadata',()=>{if(ouvert&&Math.abs(v.currentTime-ouvert.t0)>1)v.currentTime=ouvert.t0});v.addEventListener('error',()=>{if(av1&&ouvert){av1=false;pret='';charge(ouvert.f,ouvert.t0);v.play().catch(()=>{})}});
function rideauJoue(f,ox,milieu){const N=vert?34:Math.min(56,Math.round(innerWidth/26)),X=innerWidth,Y=innerHeight;rideau.textContent='';const A=[];rideau.className='la';const long=vert?Y:X;for(let i=0;i<N;i++){const e=document.createElement('i'),a=Math.floor(i*long/N),z=Math.ceil((i+1)*long/N)+1;e.style.cssText=(vert?`left:0;right:0;top:${a}px;height:${z-a}px;transform-origin:0 50%`:`top:0;bottom:0;left:${a}px;width:${z-a}px;transform-origin:50% ${milieu}px`)+`;background:${f.col(i/N*f.n)}`;rideau.append(e);const d=Math.abs((a+z)/2-ox)/long,S=vert?'scaleX':'scaleY',h=.05+.4*f.vol(i/N*f.n);
  A.push(e.animate([{transform:`${S}(0)`,easing:'cubic-bezier(.3,0,.1,1)'},{transform:`${S}(${h})`,offset:.28,easing:'cubic-bezier(.6,0,.1,1)'},{transform:`${S}(1.02)`}],{duration:470,delay:d*150,fill:'both'}).finished.then(()=>e))}
 return Promise.all(A)}
function sort(es,ox){const long=vert?innerHeight:innerWidth;return Promise.all(es.map((e,i)=>{const d=Math.abs((i+.5)/es.length*long-ox)/long,S=vert?'scaleX':'scaleY';e.style.transformOrigin=vert?(i%2?'0 50%':'100% 50%'):(i%2?'50% 0':'50% 100%');return e.animate([{transform:`${S}(1.02)`},{transform:`${S}(0)`}],{duration:520,delay:d*200,easing:'cubic-bezier(.7,0,.15,1)',fill:'both'}).finished}))}
async function ouvre(f,t,de){if(ouvert||encours)return;encours=1;dOu=de;ouvert={f,t0:t};const r=(de==vue?vue:de).getBoundingClientRect(),q=ligne.getBoundingClientRect(),ox=vert?r.top+r.height/2:r.left+r.width/2;
 v.volume=1;v.muted=false;ecran.className='calme';charge(f,t);v.play().catch(()=>{if(v.paused&&ouvert)ecran.classList.add('pause')});history.pushState({f:f.id},'');$('.nom').textContent=f.nom;
 if(calme){ecran.hidden=false}else{const es=await rideauJoue(f,ox,q.top+q.height/2);ecran.hidden=false;await sort(es,ox);rideau.className='';rideau.textContent=''}
 encours=0;page.inert=true;bande(f);voir();$('.fermer').focus({preventScroll:true});requestAnimationFrame(suit)}
async function ferme(retour){if(!ouvert||encours)return;encours=1;const f=ouvert.f;clearTimeout(cache);if(!retour&&history.state&&history.state.f)history.back();const t=v.currentTime-f.deb;place=cl((f.a+cl(t,0,f.n-1))/TOUT,0,.999);cible=place;repos=0;let n=8;const b=setInterval(()=>{n--;try{v.volume=Math.max(0,n/8)}catch(_){}if(n<=0){clearInterval(b);v.pause()}},45);ecran.classList.add('calme');
 const es=calme?[]:await rideauJoue(f,vert?innerHeight/2:innerWidth/2,innerHeight/2);ecran.hidden=true;page.inert=false;ouvert=null;if(!calme){await sort(es,vert?innerHeight/2:innerWidth/2);rideau.className='';rideau.textContent=''}encours=0;dOu&&dOu.focus({preventScroll:true})}
addEventListener('popstate',()=>ouvert&&ferme(true));$('.fermer').addEventListener('click',()=>ferme());v.addEventListener('ended',()=>ferme());
// ------- pendant le film
function voir(){ecran.classList.remove('calme');clearTimeout(cache);if(!v.paused)cache=setTimeout(()=>ouvert&&!v.paused&&ecran.classList.add('calme'),2400)}
const bascule=()=>{v.paused?v.play().catch(()=>{}):v.pause();voir()};v.addEventListener('play',()=>ecran.classList.remove('pause'));v.addEventListener('pause',()=>ouvert&&!encours&&ecran.classList.add('pause'));v.addEventListener('click',()=>!encours&&bascule());ecran.addEventListener('pointermove',e=>e.pointerType!='touch'&&voir());
let tire=false;const pointe=e=>{const r=barre.getBoundingClientRect(),f=ouvert.f;v.currentTime=f.deb+cl((e.clientX-r.left)/r.width)*(f.n-.5)};barre.addEventListener('pointerdown',e=>{if(!ouvert)return;tire=true;barre.setPointerCapture(e.pointerId);pointe(e);voir()});barre.addEventListener('pointermove',e=>{if(tire){pointe(e);voir()}});for(const n of ['pointerup','pointercancel'])barre.addEventListener(n,()=>tire=false);
addEventListener('keydown',e=>{if(!ouvert)return;if(e.key=='Escape')ferme();else if(e.key==' '&&!e.target.closest('.fermer')){e.preventDefault();bascule()}else if(e.key=='ArrowRight'||e.key=='ArrowLeft'){e.preventDefault();v.currentTime+=e.key=='ArrowRight'?5:-5;voir()}});
let faite=-1;function bande(f){const w=barre.clientWidth,h=barre.clientHeight,q=bc.getContext('2d');bc.width=w*DPR;bc.height=h*DPR;q.scale(DPR,DPR);const s=w/f.n<4?2:1,n=Math.ceil(f.n/s),p=w/n,lu=v.currentTime-f.deb;faite=Math.floor(lu);for(let i=0;i<n;i++){const y=Math.max(3,f.vol(i*s)*h);q.globalAlpha=i*s<=lu?1:.36;q.fillStyle=f.col(i*s);q.fillRect(i*p,(h-y)/2,Math.max(1,p*.66),y)}}
function suit(){if(!ouvert)return;requestAnimationFrame(suit);if(ecran.classList.contains('calme'))return;const f=ouvert.f,t=v.currentTime-f.deb;tete.style.transform=`translate3d(${cl(t/f.n)*barre.clientWidth}px,0,0)`;if(Math.floor(t)!=faite){bande(f);barre.setAttribute('aria-valuemax',f.n);barre.setAttribute('aria-valuenow',Math.round(t));barre.setAttribute('aria-valuetext',Math.round(t)+' secondes')}}
addEventListener('resize',()=>ouvert&&bande(ouvert.f));
requestAnimationFrame(tour);self.__v2={T,ouvre,ferme,v,get ouvert(){return ouvert},get place(){return place},get film(){return film},get barres(){return B.filter(b=>b).length},get pas(){return pas}};
}

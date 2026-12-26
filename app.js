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
 charge(n){return this.cache[n]||(this.cache[n]=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='sons/'+n+'.js?v=202612262134';s.onload=ok;s.onerror=ko;document.head.append(s)}).then(async()=>{const O=self.OfflineAudioContext||self.webkitOfflineAudioContext;const o={};await Promise.all(Object.entries(self.SONS[n]).map(async([k,b])=>{const t=atob(b),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);o[k]=await new Promise((r,x)=>new O(2,48000,48000).decodeAudioData(u.buffer,r,x))}));delete self.SONS[n];return o}))},
 // lance toutes les pistes d'un son au meme instant ; g[nom] = son volume
 joue(b,{depuis=0,boucle=false}={}){const c=this.ctx,t0=c.currentTime+.02,L={},S=[];const o=c.createGain();o.connect(this.bus);for(const k in b){const s=c.createBufferSource(),g=c.createGain();s.buffer=b[k];s.loop=boucle;g.gain.value=0;s.connect(g).connect(o);s.start(t0,depuis);L[k]=g;S.push(s)}
  this.lp.frequency.cancelScheduledValues(t0);this.lp.frequency.setValueAtTime(20000,t0);const lat=c.outputLatency||c.baseLatency||0;
  return {g:L,t:()=>Math.max(depuis,c.currentTime-t0+depuis-lat),vol(k,v,d=.1){const p=L[k].gain,n=c.currentTime;p.cancelScheduledValues(n);p.setValueAtTime(p.value,n);p.linearRampToValueAtTime(v,n+Math.max(.005,d))},
   stop(d=.9,sourd=true){const n=c.currentTime;o.gain.setValueAtTime(o.gain.value,n);o.gain.setTargetAtTime(0,n,d/3.5);if(sourd){const q=Son.lp.frequency;q.cancelScheduledValues(n);q.setValueAtTime(q.value,n);q.exponentialRampToValueAtTime(180,n+d*.8)}for(const s of S)s.stop(n+d*1.6)}}},
 lis(){if(this.an){this.an.getByteFrequencyData(this.f);this.an.getByteTimeDomainData(this.w)}},
 // niveau de la bande i sur n, graves a gauche
 bande(i,n){if(!this.an)return 0;const hz=this.ctx.sampleRate/2048,a=38*Math.pow(9000/38,i/n),b=38*Math.pow(9000/38,(i+1)/n);let m=0,j0=Math.max(1,Math.floor(a/hz)),j1=Math.max(j0+1,Math.ceil(b/hz));for(let j=j0;j<j1;j++)m=Math.max(m,this.f[j]);return cl(Math.pow(m/255*(1+.45*i/n),1.7))},
 force(){if(!this.an)return 0;let s=0;for(let i=0;i<2048;i+=4){const v=(this.w[i]-128)/128;s+=v*v}return cl(Math.sqrt(s/512)*3.2)}};
// ===================================================================== le cyclope : cinq blocs de son en 3D, une timeline, un oeil
const DUR=5.4,NOMS={cri:'Le cri',femme:'La femme',troll:'Le troll',geant:'Le géant',grotte:'La grotte'};
const C1={cri:[.30,1.02,1.12],femme:[1.6,.36,.32],troll:[1.15,.42,1.7],geant:[1.65,.74,.16],grotte:[.40,.66,1.8]},C2={cri:[.02,.21,.26],femme:[.44,.03,.035],troll:[.21,.03,.42],geant:[.48,.15,.016],grotte:[.03,.08,.46]};
const Cy={piste:null,quoi:'',pa:0,fe:.4,rx:0,ry:0,sh:0,sa:0,vu:false,f:0,tr:0,fini:0,n:0};
const sec=$('#monstre'),table=$('.table'),mode=$('#mode'),bEcoute=$('#ecoute'),bFilm=$('#voirfilm'),bVide=$('#vide'),oc=$('#oeil'),vc=$('#verre');
const X=Object.keys(NOMS).map((k,i)=>{const d=self.OPN.BLOCS[k],el=document.createElement('div'),kase=document.createElement('i'),voie=document.createElement('div'),fente=document.createElement('i');el.className='bloc '+k;el.innerHTML=`<button class="corps" aria-label="Écouter ${NOMS[k]}"></button><span class="etq">${NOMS[k]}</span><button class="plus" aria-label="Poser ${NOMS[k]} sur la timeline"></button>`;kase.className='case';$('.etagere').append(kase);voie.className='voie';fente.className='fente';fente.style.left=d.s/DUR*100+'%';fente.style.width=d.l/DUR*100+'%';voie.append(fente);table.append(voie);$('.atelier').append(el);
 return {k,i,...d,el,kase,fente,pose:false,x:0,y:0,w:0,h:0,z:0,rx:0,ry:0,vx:0,vy:0,m:0,lit:.4,ph:0,near:0,tx:0,ty:0,tw:0,th:0,pris:0,neuf:1}});
const taire=()=>{if(Cy.piste){Cy.piste.stop(.5);Cy.piste=null}Cy.quoi='';boutons()};
const poses=()=>X.filter(b=>b.pose);
function boutons(){const n=poses().length;Cy.n=n;bEcoute.hidden=!n;bVide.hidden=!n;bFilm.hidden=n<5;bEcoute.textContent=Cy.quoi=='tout'?'Arrêter':n==5?'Réécouter':'Écouter';
 mode.textContent=n==5?'C’est lui. Le cri du cyclope, au complet.':n?`Encore ${5-n} ${n==4?'bloc':'blocs'}, et il se réveille.`:(matchMedia('(hover:hover)').matches?'Cliquez sur':'Touchez')+' un bloc pour l’entendre seul. Glissez-le sur la timeline.';for(const b of X){b.el.classList.toggle('pose',b.pose);$('.plus',b.el).setAttribute('aria-label',b.pose?`Retirer ${NOMS[b.k]}`:`Poser ${NOMS[b.k]} sur la timeline`)}}
const sorties=()=>{Son.reveil();if(!Son.comp){const c=Son.comp=Son.ctx.createDynamicsCompressor();c.threshold.value=-2;c.knee.value=2;c.ratio.value=16;c.attack.value=.002;c.release.value=.12;Son.lp.disconnect();Son.lp.connect(c);c.connect(Son.an)}};
let tour=0;async function joue(ks,quoi){sorties();const moi=++tour;const B=await Son.charge('monstre').catch(()=>null);if(!B||moi!=tour)return;if(Cy.piste)Cy.piste.stop(.18,false);const o={};for(const k of ks)o[k]=B[k];Cy.piste=Son.joue(o);const n=ks.length;for(const k of ks){const s=X.find(b=>b.k==k).solo;Cy.piste.vol(k,quoi=='tout'?mx(s,1,(n-1)/4)*mx(1,1/Math.sqrt(n),1-(n-1)/4):s,.005)}Cy.quoi=quoi;Cy.fini=0;if(quoi=='tout'){Cy.sh=.1;Cy.sa=n==5?1.6:.35;if(n==5)Cy.fini=1}boutons()}
const seul=b=>{if(Cy.quoi==b.k)return taire();joue([b.k],b.k)};
let pret2=0;function pose(b,oui){if(b.pose==oui)return;b.pose=oui;b.neuf=1;mesure();if(Cy.piste){Cy.piste.stop(.2,false);Cy.piste=null}Cy.quoi='';boutons();clearTimeout(pret2);sorties();if(oui)pret2=setTimeout(()=>joue(poses().map(q=>q.k),'tout'),poses().length==5?430:300)}
bEcoute.addEventListener('click',()=>Cy.quoi=='tout'?taire():joue(poses().map(b=>b.k),'tout'));bVide.addEventListener('click',()=>{taire();X.forEach(b=>{b.pose=false;b.neuf=1});mesure();boutons()});bFilm.addEventListener('click',()=>ouvre(REG.films.findIndex(f=>f.id=='cyclope')));
// ------- toucher = ecouter, glisser = poser
let main=null;for(const b of X){const c=$('.corps',b.el);let x0,y0,ox,oy;
 c.addEventListener('pointerdown',e=>{if(e.button)return;Son.reveil();const s=sec.getBoundingClientRect();x0=e.clientX;y0=e.clientY;ox=e.clientX-s.left-b.x;oy=e.clientY-s.top-b.y;main={b,bouge:false,id:e.pointerId};try{c.setPointerCapture(e.pointerId)}catch(_){}});
 c.addEventListener('pointermove',e=>{if(!main||main.b!=b)return;if(!main.bouge&&Math.hypot(e.clientX-x0,e.clientY-y0)>7){main.bouge=true;b.pris=1;b.el.classList.add('pris');sec.classList.add('glisse')}if(main.bouge){const s=sec.getBoundingClientRect();main.x=e.clientX-s.left-ox*(b.pose?.5:1);main.y=e.clientY-s.top-oy*(b.pose?.5:1);main.cx=e.clientX-s.left;main.cy=e.clientY-s.top}});
 const lache=(e,annule)=>{if(!main||main.b!=b)return;const M=main;main=null;b.pris=0;b.el.classList.remove('pris');sec.classList.remove('glisse');if(annule)return;if(!M.bouge){b.tape=performance.now();seul(b);return}const t=boite(table),dans=M.cy>t.y-34&&M.cy<t.y+t.h+44;if(dans!=b.pose)pose(b,dans)};
 c.addEventListener('pointerup',e=>lache(e));c.addEventListener('pointercancel',e=>lache(e,true));c.addEventListener('click',e=>{if(e.detail==0||performance.now()-(b.tape||0)>900&&!b.pris&&e.pointerType===undefined)seul(b)});
 $('.plus',b.el).addEventListener('click',()=>{sorties();pose(b,!b.pose)})}
// ------- places, en pixels dans la section
let SW=0,SH=0,DC=1400,TB=null,TV=null;const boite=e=>{const a=e.getBoundingClientRect(),s=sec.getBoundingClientRect();return {x:a.left-s.left,y:a.top-s.top,w:a.width,h:a.height}};
function mesure(){SW=sec.clientWidth;SH=sec.clientHeight;DC=Math.max(SW,SH)*1.25;$('.atelier').style.perspective=DC+'px';TB=boite(table);TV=boite($('.voie'));for(const b of X){const r=boite(b.pose?b.fente:b.kase);b.tx=r.x+r.w/2;b.ty=r.y+r.h/2;b.tw=r.w;b.th=r.h;if(!b.w){b.x=b.tx;b.y=b.ty;b.w=b.tw;b.h=b.th}}}
new ResizeObserver(()=>mesure()).observe(sec);

// ===================================================================== dessin
const OEIL=`precision highp float;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){s+=a*vn(p);p=m*p+3.7;a*=.5;}return s;}
varying vec2 v;uniform vec2 uRg;uniform float uT,uIr,uPa,uPu,uLu,uFe,uShA,uSh,uTr;
void main(){if(length(v)>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec2 p=v*.62+vec2(.00037,.00053);float r=length(p)/.30;float cr=fbm(p*8.+4.),cr2=fbm(p*25.+9.);float disc=smoothstep(1.012,.990,r),bord=1.-.55*pow(min(r,1.),5.);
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
const VB=`attribute vec3 a;uniform vec2 uE;uniform vec3 uP;uniform vec2 uD,uR;uniform float uM,uZ,uDc;varying vec2 p;varying float L;
void main(){L=a.z;vec3 q=vec3(a.xy*(uD+2.*uM),-a.z*uZ);p=q.xy;float cy=cos(uR.y),sy=sin(uR.y),cx=cos(uR.x),sx=sin(uR.x);q=vec3(q.x*cy+q.z*sy,q.y,-q.x*sy+q.z*cy);q=vec3(q.x,q.y*cx+q.z*sx,-q.y*sx+q.z*cx);q+=uP;gl_Position=vec4(q.x/uE.x*2.,q.y/uE.y*2.,0.,(uDc-q.z)/uDc);}`;
const FB=`precision highp float;varying vec2 p;varying float L;uniform vec2 uD;uniform sampler2D uS;uniform float uT,uPh,uNear,uLit,uOp,uG,uM,uTop,uGros,uK;uniform vec3 uA,uB;
vec3 lis(float u){float x=clamp(u,0.,1.)*511.,i=floor(x),f=x-i;vec4 a=texture2D(uS,vec2((i+.5)/512.,.5)),b=texture2D(uS,vec2((min(i+1.,511.)+.5)/512.,.5));float g=(a.g*65280.+a.b*255.)/65535.*64.,h=(b.g*65280.+b.b*255.)/65535.*64.;return vec3(mix(a.r,b.r,f),mix(g,h,f),h-g);}
void main(){float u=p.x/uD.x+.5,v=p.y/uD.y,r=min(10.,uD.y*.24);vec2 q=abs(p)-uD*.5+r;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-r,in1=smoothstep(.8,-.8,sd),bd=smoothstep(1.7,.2,abs(sd+1.1));vec3 c=vec3(0.);float al=0.;
 if(uG>.5){c=uB*in1*(.10+.25*uLit)+mix(uA,uB,.35)*bd*(.16+.75*uLit);if(L>.01)c*=0.;}
 else{float near=uNear*exp(-abs(u-uPh)*uD.x/34.),pl=mix(1.,smoothstep(.006,-.006,u-uPh),uNear);
  float ha=uD.y-uTop,yc=-uTop*.5;float I=0.;if(sd<4.){vec3 e=lis(u);float bo=smoothstep(0.,.02,u)*smoothstep(0.,.02,1.-u),am=e.x*.45*ha*bo;for(int k=0;k<5;k++){float K=float(k),a=(K+1.)/5.,ps=e.y*uK-L*.45+.05*K*sin(uT*.6+K*1.7+L*3.),s1=sin(6.2831853*ps),c1=cos(6.2831853*ps),y=yc+am*a*(s1+.24*sin(12.566371*ps+K))/1.12,sl=am*a*6.2831853*(e.z*uK*511./uD.x)*c1,dd=abs(p.y-y)/sqrt(1.+sl*sl)/uGros;I+=(smoothstep(1.7,.25,dd)*1.05+.85/(dd+2.4)*.33)*(.35+.65*a);}I*=.58*(1.-L*.62);I+=smoothstep(am+1.,am*.2,abs(p.y-yc))*.05*step(1.,am);}
  float lu=mix(.42,1.25,pl)*uLit+near*1.5;vec3 co=mix(uB,uA,clamp(I*.6*mix(.6,1.,pl)+near*.4,0.,1.));c+=co*I*lu*in1*1.35;
  if(L<.01){c+=uB*in1*(.16+.20*smoothstep(-.5,.5,v))*(.6+.6*uLit);c+=uA*bd*(.34+.50*smoothstep(-.3,.5,v))*(.55+.6*uLit);c+=uA*in1*.13*exp(-(.5-v)*8.);c+=uA*near*in1*.30;c+=mix(uB,uA,.12)*exp(-max(sd,0.)/(uM*.30))*(1.-in1)*(.30*uLit+.9*near)*smoothstep(uM,uM*.4,sd);al=in1*.62;}
  else c+=uA*bd*(L>.99?.34:.10)*(.5+.6*uLit)+uB*in1*.05;}
 c=(1.-exp(-c*1.35))*uOp;gl_FragColor=vec4(c,al*uOp);}`;
const FT=`precision highp float;varying vec2 p;varying float L;uniform vec2 uD;uniform float uLit,uOp,uM,uReg,uPad;
void main(){vec2 q=abs(p)-uD*.5+12.;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-12.,in1=smoothstep(.8,-.8,sd),bd=smoothstep(1.6,.2,abs(sd+1.));float v=(uD.y*.5-p.y),h=(uD.y-uReg-6.)/5.;vec3 W=vec3(1.,.93,.83);vec3 c=W*bd*(.26+.4*uLit)+W*in1*(.010+.02*uLit);
 float y=(v-uReg)/h;if(v>uReg-1.&&v<uD.y-8.)c+=W*in1*smoothstep(1.,.0,abs(fract(y+.5)-.5)*h)*.12;float lx=uD.x-2.*uPad,x=(p.x+uD.x*.5-uPad)/lx*5.4;float t1=abs(fract(x+.5)-.5)*lx/5.4,t2=abs(fract(x*4.+.5)-.5)*lx/21.6;if(v<uReg&&v>3.)c+=W*in1*(smoothstep(1.,.2,t1)*.55*step(uReg*.25,v)+smoothstep(1.,.2,t2)*.28*step(uReg*.62,v));if(L>.01)c=W*bd*.12;
 c+=W*exp(-max(sd,0.)/12.)*(1.-in1)*.10*uLit;gl_FragColor=vec4((1.-exp(-c*1.3))*uOp,L>.01?0.:in1*.55*uOp);}`;
const FL=`precision highp float;varying vec2 p;varying float L;uniform vec2 uD;uniform float uOp,uM;void main(){if(L>.01)discard;float x=abs(p.x),b=smoothstep(uD.y*.5+uM,uD.y*.5-16.,abs(p.y));vec3 c=vec3(1.,.93,.82)*(smoothstep(1.6,.4,x)*1.6+.55*exp(-x*.16)+.20*exp(-x*.045))*b;gl_FragColor=vec4((1.-exp(-c))*uOp,0.);}`;
const VP=`attribute vec4 a;uniform vec2 uE;uniform float uX,uY0,uY1,uT,uA,uPx,uV;varying float k;varying float h;void main(){float g=fract(uT*(.35+.5*a.x)+a.y);float s=a.z*2.-1.;vec2 q=vec2(uX-uV*g/(.35+.5*a.x)*.55+s*(6.+70.*g*a.w),mix(uY0,uY1,a.w)+g*(26.+60.*a.x)*(a.y-.35));k=uA*pow(1.-g,1.6)*(.4+.6*a.x);h=a.z;gl_Position=vec4(q.x/uE.x*2.,q.y/uE.y*2.,0.,1.);gl_PointSize=uPx*(1.4+3.4*a.x*a.x)*(1.-.4*g);}`;
const FP=`precision mediump float;varying float k;varying float h;uniform vec3 uA;void main(){float d=length(gl_PointCoord-.5)*2.;vec3 c=mix(uA,vec3(1.,.92,.8),.35)*smoothstep(1.,.1,d)*k*1.5;gl_FragColor=vec4(1.-exp(-c),0.);}`;
const prog=(g,v,f,n)=>{const S=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},p=g.createProgram();g.attachShader(p,S(g.VERTEX_SHADER,v));g.attachShader(p,S(g.FRAGMENT_SHADER,f));g.bindAttribLocation(p,0,'a');g.linkProgram(p);const u={};for(const k of n.split(' '))u[k]=g.getUniformLocation(p,k);return {p,u}};
let go=null,O,gv=null,PB,PT,PL,PP,quad,pts,NC=5,NE=170;
function pretGL(){go=oc.getContext('webgl',{antialias:false,alpha:false})||0;if(go){O=prog(go,'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}',OEIL,'uRg uT uIr uPa uPu uLu uFe uShA uSh uTr');const b=go.createBuffer();go.bindBuffer(go.ARRAY_BUFFER,b);go.bufferData(go.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),go.STATIC_DRAW);go.enableVertexAttribArray(0);go.vertexAttribPointer(0,2,go.FLOAT,false,0,0);go.useProgram(O.p)}
 const g=gv=vc.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true})||0;if(!g){sec.classList.add('sansgl');return}PB=prog(g,VB,FB,'uE uP uD uR uM uZ uDc uS uT uPh uNear uLit uOp uG uTop uGros uK uA uB');PT=prog(g,VB,FT,'uE uP uD uR uM uZ uDc uLit uOp uReg uPad');PL=prog(g,VB,FL,'uE uP uD uR uM uZ uDc uOp');PP=prog(g,VP,FP,'uE uX uY0 uY1 uT uA uPx uV uA');PP=prog(g,VP.replace(/uA\b/g,'uAl'),FP,'uE uX uY0 uY1 uT uAl uPx uV uA');
 const V=[];for(let l=NC-1;l>=0;l--){const z=l/(NC-1);for(const [x,y] of [[-.5,-.5],[.5,-.5],[-.5,.5],[-.5,.5],[.5,-.5],[.5,.5]])V.push(x,y,z)}quad=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,quad);g.bufferData(g.ARRAY_BUFFER,new Float32Array(V),g.STATIC_DRAW);const R=[];for(let i=0;i<NE*4;i++)R.push(Math.random());pts=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,pts);g.bufferData(g.ARRAY_BUFFER,new Float32Array(R),g.STATIC_DRAW);g.enableVertexAttribArray(0);
 for(const b of X){const s=atob(b.o),d=new Uint8Array(512*4);for(let i=0;i<512;i++){d[i*4]=s.charCodeAt(i*3);d[i*4+1]=s.charCodeAt(i*3+1);d[i*4+2]=s.charCodeAt(i*3+2);d[i*4+3]=255}b.tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,b.tex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,512,1,0,g.RGBA,g.UNSIGNED_BYTE,d);for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v)}
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}
function forme(P,x,y,z,w,h,rx,ry,marge,ep,plus){const g=gv,u=P.u;g.uniform2f(u.uE,SW,SH);g.uniform3f(u.uP,x-SW/2,SH/2-y,z);g.uniform2f(u.uD,w,h);g.uniform2f(u.uR,rx,ry);g.uniform1f(u.uM,marge);g.uniform1f(u.uZ,ep);g.uniform1f(u.uDc,DC);if(plus)for(const k in plus){const v=plus[k];v.length?g.uniform3fv(u[k],v):g.uniform1f(u[k],v)}g.drawArrays(g.TRIANGLES,0,NC*6)}

function cyclope(now,dt){const t=Cy.piste?Cy.piste.t():0,tout=Cy.quoi=='tout';if(Cy.piste&&t>(tout?6.4:Math.min(6.4,(X.find(b=>b.k==Cy.quoi)||{s:0,l:5}).s+(X.find(b=>b.k==Cy.quoi)||{l:5}).l+.5))){Cy.piste=null;Cy.quoi='';boutons()}
 const n=Cy.n,f=Cy.piste?Son.force():0;Cy.f=vers(Cy.f,f,f>Cy.f?26:3.2,dt);const but=Cy.quoi?(tout?[0,.14,.24,.36,.52,.96][n]:.13)*(.35+.65*cl(Cy.f*1.9)):0;Cy.pa=vers(Cy.pa,but,but>Cy.pa?9:3,dt);Cy.fe=vers(Cy.fe,.34+.08*Math.sin(now*1.3)+(Cy.quoi?1.1*Cy.f:0),6,dt);Cy.sh+=dt*1.05;Cy.sa*=Math.exp(-dt*2.2);Cy.tr=vers(Cy.tr,Cy.quoi=='femme'||Cy.quoi=='troll'?.85:0,5,dt);
 // l'oeil suit le bloc qu'on tient, sinon la souris
 const s=sec.getBoundingClientRect(),o={x:oc.offsetLeft,y:oc.offsetTop,w:oc.clientWidth};let gx,gy;if(main&&main.bouge){gx=main.cx-o.x;gy=main.cy-o.y}else if(sou.la){gx=sou.x-s.left-o.x;gy=sou.y-s.top-o.y}else{gx=Math.sin(now*.35)*200;gy=80+Math.sin(now*.27)*60}Cy.rx=vers(Cy.rx,cl(gx/(o.w*.6),-1,1)*.20,5,dt);Cy.ry=vers(Cy.ry,-cl(gy/(o.w*.6),-1,1)*.15,5,dt);
 if(go){const g=go,c=Math.min(Math.round(o.w*Math.min(DPR,1.25)),innerWidth<820?560:900)*FIN|0;if(oc.width!=c){oc.width=oc.height=c;g.viewport(0,0,c,c)}g.uniform2f(O.u.uRg,Cy.rx,Cy.ry);const V={uT:now%600,uIr:1,uPa:Cy.pa,uPu:.27-.07*Cy.f,uLu:.62+.3*Cy.f,uFe:Cy.fe,uShA:Cy.sa,uSh:Cy.sh,uTr:Cy.tr*Cy.f};for(const k in V)g.uniform1f(O.u[k],V[k]);g.drawArrays(g.TRIANGLES,0,3)}
 // les blocs rejoignent leur place, avec un peu de poids
 const px=sou.la?cl((sou.x-innerWidth/2)/innerWidth*2,-1,1):Math.sin(now*.4)*.5,py=sou.la?cl((sou.y-innerHeight/2)/innerHeight*2,-1,1):Math.sin(now*.31)*.4;
 for(const b of X){const tient=main&&main.b==b&&main.bouge;const tx=tient?main.x:b.tx,ty=tient?main.y:b.ty,q=tient?22:b.pose?13:10;const ox=b.x,oy=b.y;b.x=vers(b.x,tx,q,dt);b.y=vers(b.y,ty,q,dt);b.vx=vers(b.vx,(b.x-ox)/dt,12,dt);b.vy=vers(b.vy,(b.y-oy)/dt,12,dt);const pres=tient&&TB&&main.cy>TB.y-34&&main.cy<TB.y+TB.h+44;const tw=pres?b.fr.w:b.tw,th=pres?b.fr.h*1.25:b.th;b.w=vers(b.w,tw,11,dt);b.h=vers(b.h,th,11,dt);b.m=vers(b.m,b.pose||pres?1:0,12,dt);const act=Cy.piste&&(tout?b.pose:Cy.quoi==b.k);const surv=b.el.matches(':hover')&&sou.la;
  b.z=vers(b.z,tient?70:surv&&!b.pose?26:0,10,dt);const fl=calme||b.pose?0:1;b.rx=vers(b.rx,(tient?cl(b.vy/2600,-.45,.45):0)+(b.pose?0:-.10*py-.05+.035*fl*Math.sin(now*.9+b.i*1.3)),9,dt);b.ry=vers(b.ry,(tient?cl(b.vx/2200,-.6,.6):0)+(b.pose?.0:.34*px+(b.tx-SW/2)/SW*-.46+.05*fl*Math.sin(now*.7+b.i*2.1)),9,dt);
  b.lit=vers(b.lit,act?1.15:tient?1:surv?.85:Cy.piste&&!act?.34:.6,8,dt);b.ph=act?(t-b.s)/b.l:0;b.near=vers(b.near,act&&b.ph>-.02&&b.ph<1.02?1:0,14,dt);b.fy=fl*(tient?0:Math.sin(now*.8+b.i*1.1)*3);
  const st=b.el.style;const W=Math.round(b.w*2)/2,H=Math.round(b.h*2)/2;if(b.sw!=W){b.sw=W;st.width=W+'px'}if(b.shh!=H){b.shh=H;st.height=H+'px'}st.transform=`translate3d(${(b.x-W/2).toFixed(2)}px,${(b.y+b.fy-H/2).toFixed(2)}px,${b.z.toFixed(1)}px) rotateX(${(-b.rx).toFixed(4)}rad) rotateY(${b.ry.toFixed(4)}rad)`;b.el.classList.toggle('plat',b.m>.5)}
 if(gv){const g=gv,d=Math.min(DPR,innerWidth<820?2:1.5)*FIN,cw=Math.round(SW*d),ch=Math.round(SH*d);if(vc.width!=cw||vc.height!=ch){vc.width=cw;vc.height=ch}g.viewport(0,0,cw,ch);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.bindBuffer(g.ARRAY_BUFFER,quad);g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);
  const vise=main&&main.bouge?1:0;Cy.li=vers(Cy.li||0,vise,8,dt);g.useProgram(PT.p);forme(PT,TB.x+TB.w/2,TB.y+TB.h/2,0,TB.w,TB.h,0,0,18,10,{uLit:Cy.li,uOp:1,uReg:REGLE,uPad:TV.x-TB.x});
  g.useProgram(PB.p);g.uniform1f(PB.u.uT,now%600);for(const b of X){if(b.pose&&b.m>.9)continue;const r=b.fr;forme(PB,r.x+r.w/2,r.y+r.h/2,0,r.w,r.h,0,0,4,0,{uG:1,uA:C1[b.k],uB:C2[b.k],uLit:main&&main.b==b&&main.bouge?.75+.25*Math.sin(now*7):.12,uOp:1})}
  for(const b of [...X].sort((a,c)=>a.z-c.z)){g.bindTexture(g.TEXTURE_2D,b.tex);forme(PB,b.x,b.y+b.fy,b.z,b.w,b.h,b.rx,b.ry,b.pose?14:26,mx(24,6,b.m),{uG:0,uA:C1[b.k],uB:C2[b.k],uLit:b.lit,uOp:1,uPh:b.ph,uNear:b.near,uTop:mx(ETQ,0,b.m),uK:mx(1,SW<700?1.3:2.3,b.m),uGros:SW<700?.82:1})}
  // tete de lecture et braises
  if(Cy.piste){const b=X.find(q=>q.k==Cy.quoi),x=tout?TV.x+t/DUR*TV.w:b.x-b.w/2+cl(b.ph)*b.w,y=tout?TB.y+TB.h/2:b.y+b.fy,h=tout?TB.h+26:b.h+22,op=tout?cl((DUR+.05-t)*8):b.near;if(op>.01){g.useProgram(PL.p);forme(PL,x,y,tout?6:b.z+6,60,h,0,0,30,0,{uOp:op});g.useProgram(PP.p);g.bindBuffer(g.ARRAY_BUFFER,pts);g.vertexAttribPointer(0,4,g.FLOAT,false,0,0);const u=PP.u;g.uniform2f(u.uE,SW,SH);g.uniform1f(u.uX,x-SW/2);g.uniform1f(u.uY0,SH/2-y-h/2);g.uniform1f(u.uY1,SH/2-y+h/2);g.uniform1f(u.uT,now%600);g.uniform1f(u.uAl,op*cl(Cy.f*2.6+.12));g.uniform1f(u.uPx,d);g.uniform1f(u.uV,tout?TV.w/DUR:b.w/b.l);g.uniform3fv(u.uA,tout?[1.4,.8,.35]:C1[b.k]);g.drawArrays(g.POINTS,0,calme?0:tout?NE:80)}}}}
var FIN=1;let REGLE=16,ETQ=26;{const m0=mesure;mesure=function(){REGLE=parseFloat(getComputedStyle(table).paddingTop)||16;ETQ=parseFloat(getComputedStyle(sec).getPropertyValue('--etq'))||26;for(const b of X)b.fr=boite(b.fente);m0()}}
let av=0,lent=.016,bas=0;const tourne=ms=>{if(!Cy.vu)return;requestAnimationFrame(tourne);const now=ms/1000,dt=cl(now-av,.001,.05);av=now;if(document.hidden||ouvert)return;Son.lis();cyclope(now,dt);if(dt<.049){lent=lent*.96+dt*.04;if(lent>.0235&&FIN>.5&&++bas>50){FIN*=.8;bas=0;lent=.017}}};document.addEventListener('visibilitychange',()=>document.hidden&&taire());
new IntersectionObserver(e=>{const a=Cy.vu;Cy.vu=e[0].isIntersecting;if(Cy.vu){Son.charge('monstre').catch(()=>{});if(go===null)pretGL();mesure();if(!a)requestAnimationFrame(tourne)}else if(Cy.piste)taire()}).observe(sec);
boutons();

// ===================================================================== « A vous », ecrit par la lumiere
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){$('#contact').classList.add('ecrit');o.disconnect()}},{threshold:.35}).observe($('.avous'));

self.__opn={ouvre,ferme,film,Cy,Son,lignes,get ouvert(){return ouvert}};
}

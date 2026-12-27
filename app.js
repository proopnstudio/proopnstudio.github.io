'use strict';site:{
// affiche dans la page de quelqu'un d'autre : rien ne se charge
if(self!==top)break site;
const $=s=>document.querySelector(s),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,corps=document.body.classList,F='media/films/';
const T=[['oppenheimer','Oppenheimer',7.15],['odyssey','The Odyssey',6.95],['creator','The Creator',5.9],['etoile','L’étoile respire',0],['cyclope','Le cri du cyclope',0],['showreel','Showreel 2026',0]].map(([id,nom,deb],i)=>({id,nom,deb,i}));
const film=$('#film'),son=$('#son'),liste=$('#liste'),V=[...document.querySelectorAll('#film video')];const mot=$('#son .mot'),motC=$('#curseur .mot'),curseur=$('#curseur'),barres=[...document.querySelectorAll('#son .barres i')],traits=[...document.querySelectorAll('#curseur .barres i')],vp=$('#vp'),vue=oui=>{corps.toggle('viewport',oui);vp.textContent=oui?'Voir le rendu':'Voir le viewport';vp.setAttribute('aria-pressed',String(oui))};
const N=T.length,VOL=self.VOLUMES||{},iphone=!film.requestFullscreen;let a=0,ici=T[0],bruit=false,av1=false,av1double=false,attend=null,veille=0;
for(const f of T){const b=document.createElement('button');b.innerHTML='<i></i><span></span>';b.lastChild.textContent=f.nom;f.b=b;f.trait=b.firstChild;liste.append(b)}

// ------- charger un film dans un des deux lecteurs
const src=(f,t=f.deb,neuf=f.id=='showreel'?av1double:av1)=>`${F}${f.id=='showreel'?'showreel-double':f.id}${neuf?'-av1':''}.mp4${t?'#t='+t:''}`;
function mets(v,f,t=f.deb){if(v.f==f&&v.src)return;v.f=f;v.t=t;v.recu=false;v.poster=t==f.deb?`media/affiches/${f.id}.webp`:'affiche.webp';v.src=src(f,t);v.classList.toggle('double',f.id=='showreel');v.load()}
const joue=v=>document.hidden?Promise.resolve():v.play();
for(const v of V){v.addEventListener('progress',()=>v.recu=true);v.addEventListener('loadedmetadata',()=>{if(v.t&&v.currentTime<v.t-.3)v.currentTime=v.t});
 v.addEventListener('ended',()=>{if(v!=V[a]||attend)return;if(++enchaines<N)coupe(T[(ici.i+1)%N]);else dort=true});
 v.addEventListener('error',()=>{const f=v.f;if(!f||!v.currentSrc.includes('-av1'))return;av1=av1double=false;v.f=null;mets(v,f,v.t);if(v==V[a]||attend==f)joue(v).catch(()=>{})})}
// personne n'a touche a rien pendant que les six films passaient : on s'arrete la, le premier geste fait repartir
let enchaines=0,dort=false;
// l'hebergeur endort les videos que personne n'a regardees depuis dix minutes (1 a 8 s d'attente) : deux octets suffisent a les reveiller.
// Une fois a l'arrivee, puis seulement si quelqu'un revient bouger apres neuf minutes
let reveil=0;const reveille=()=>{reveil=performance.now();for(const f of T)if(f!=ici)fetch(src(f,0),{headers:{Range:'bytes=0-1'},cache:'no-store'}).catch(()=>{})};
// un film demande qui ne recoit rien : on prend sa copie dans l'autre format. Trois essais, de plus en plus espaces, jamais dans un onglet cache
const PATIENCE=[2200,5000,10000];let garde=0;
function surveille(n,f,k=0){clearTimeout(garde);if(k>=PATIENCE.length)return;garde=setTimeout(()=>{if(document.hidden||n.f!=f||(attend!=f&&ici!=f)||n.readyState)return;if(!n.recu){n.recu=false;n.src=src(f,n.t,n.src.includes('-av1')?false:true);n.load();joue(n).catch(()=>{})}surveille(n,f,k+1)},PATIENCE[k])}
const relance=()=>{const n=attend?V[1-a]:V[a];if(!n.readyState&&n.f)surveille(n,n.f)};addEventListener('online',relance);
// un seul film a la fois : chaque demande porte un numero, tout ce qui reste d'une demande precedente est annule
let demande=0,tCoupe=0,tSuite=0,oreille=null;
function annule(){demande++;clearTimeout(tCoupe);clearTimeout(tSuite);clearTimeout(garde);if(oreille)oreille();oreille=null}
const muets=()=>V.forEach((v,i)=>v.muted=!bruit||(i!=a&&!attend));
function guette(n,f,id,va){const part=()=>{if(id!=demande)return;oreille();oreille=null;if(va)va();f.b.classList.remove('vient');if(document.hidden)n.pause();tSuite=setTimeout(()=>{if(id==demande&&!attend)mets(V[1-a],T[(ici.i+1)%N])},1500)};
 oreille=()=>n.removeEventListener('playing',part);n.addEventListener('playing',part);surveille(n,f);
 joue(n).catch(e=>{if(id!=demande||!e||e.name!='NotAllowedError')return;bruit=false;n.muted=true;etat();n.play().catch(()=>{})})}
const marque=f=>{T.forEach(q=>{q.b.classList.toggle('vient',q==f&&q!=ici);q.b.classList.toggle('la',q==f)});if(f.b.matches(':hover'))corps.remove('surblanc')};
// changer de film : un cut, franc, des que le suivant est pret ; s'il tarde, on coupe quand meme sur sa premiere image
function coupe(f){if(f==attend||(f==ici&&!attend))return;annule();const id=demande,n=V[1-a];
 // on revient au film qui joue encore : l'autre est abandonne
 if(f==ici){attend=null;n.pause();muets();marque(f);etat();const v=V[a];if(v.readyState<3||v.paused){if(v.readyState<3)f.b.classList.add('vient');guette(v,f,id)}return}
 attend=f;mets(n,f);if(Math.abs(n.currentTime-f.deb)>.4&&n.readyState)n.currentTime=f.deb;n.muted=!bruit;n.volume=1;marque(f);if(corps.contains('sonne'))$('.avec').textContent=f.nom;
 const va=()=>{if(id!=demande||attend!=f)return;clearTimeout(tCoupe);const o=V[a];o.pause();ici.trait.style.transform='';attend=null;ici=f;a=1-a;muets();o.classList.remove('la');n.classList.add('la');n.preload='auto';o.preload='metadata';etat()};
 tCoupe=setTimeout(va,450);guette(n,f,id,va)}
const suivant=d=>coupe(T[((attend||ici).i+d+N)%N]);
let largeur=0;function etat(){largeur=0;corps.toggle('sansplein',iphone&&ici.id=='showreel');corps.toggle('sonne',bruit);corps.toggle('muet',!bruit);$('.avec').textContent=(attend||ici).nom;mot.textContent=bruit?'Couper le son':'Mettre le son';motC.textContent=mot.textContent;corps.toggle('showreel',ici.id=='showreel');if(ici.id!='showreel')vue(false);T.forEach(q=>{q.b.classList.toggle('la',q==(attend||ici));q.b.setAttribute('aria-pressed',String(q==ici))})}

// ------- le seul geste : le son, et la couleur avec
// Safari ne laisse un lecteur jouer avec le son que s'il a deja joue pendant un geste : on profite de chaque geste pour le faire
function benis(){if(self.chrome||!('webkitEnterFullscreen' in V[0]))return;V.forEach((v,i)=>{if(v.beni||!v.src)return;v.beni=true;if(i==a||attend)v.play().catch(()=>{});else{v.muted=true;v.play().then(()=>{if(v!=V[a]&&!attend)v.pause()}).catch(()=>{})}})}
let passe=0;function bascule(x){bruit=!bruit;const v=V[a];film.style.setProperty('--x',(x==null?50:x)+'%');void film.offsetWidth;muets();v.volume=1;if(v.paused&&!attend)joue(v).catch(()=>{});benis();
 corps.add('passe');clearTimeout(passe);passe=setTimeout(()=>corps.remove('passe'),760);etat();bouge()}
const pc=e=>{const r=film.getBoundingClientRect();return cl((e.clientX-r.left)/r.width)*100};
let gx=0,gy=0;film.addEventListener('pointerdown',e=>{if(e.isPrimary){gx=e.clientX;gy=e.clientY}});
film.addEventListener('click',e=>{if(Math.abs(e.clientX-gx)>45)return;bascule(pc(e))});
// au doigt, glisser sur le cote change de film ; a deux doigts, c'est un zoom, on ne touche a rien
let zoom=false;film.addEventListener('touchstart',e=>{zoom=e.touches.length>1||(zoom&&e.touches.length>0)},{passive:true});
film.addEventListener('touchend',e=>{if(zoom){if(!e.touches.length)zoom=false;return}const t=e.changedTouches[0],dx=t.clientX-gx,dy=t.clientY-gy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){e.preventDefault();suivant(dx<0?1:-1);benis();bouge()}});
son.addEventListener('click',()=>bascule());
// le showreel : rendu ou viewport, meme image, meme instant
vp.addEventListener('click',()=>{vue(!corps.contains('viewport'));bouge()});
$('#plein').addEventListener('click',()=>{if(document.fullscreenElement)return document.exitFullscreen();const v=V[a];if(film.requestFullscreen)film.requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()});
// sur la liste : changer de film, ou se deplacer dans celui qui joue
let coupeA=0;const surTrait=(f,e)=>f==ici&&e.detail!==0&&e.clientY-f.b.getBoundingClientRect().top<15;
for(const f of T)f.b.addEventListener('click',e=>{const r=f.b.getBoundingClientRect(),v=V[a],x=(r.left+r.width/2)/innerWidth*100;if(f==ici&&!attend){if(performance.now()-coupeA<500)return;if(surTrait(f,e)&&v.duration)v.currentTime=f.deb+cl((e.clientX-r.left)/r.width)*(v.duration-f.deb-.3);else{v.currentTime=f.deb;if(v.paused)joue(v).catch(()=>{})}if(!bruit)bascule(x);return}
 coupeA=performance.now();if(!bruit){bruit=true;film.style.setProperty('--x',x+'%');corps.add('passe');clearTimeout(passe);passe=setTimeout(()=>corps.remove('passe'),900)}if(f==attend||f==ici)muets();coupe(f);benis();bouge()});
// la souris s'arrete sur un titre : on prepare le film ; elle ne fait que passer : rien
let survol=0;for(const f of T){f.b.addEventListener('pointerenter',e=>{clearTimeout(survol);if(e.pointerType!='touch')survol=setTimeout(()=>{if(f!=ici&&!attend)mets(V[1-a],f)},250)});f.b.addEventListener('pointerleave',()=>clearTimeout(survol))}
addEventListener('keydown',e=>{bouge();if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const k=e.key,sur=q=>e.target.closest&&e.target.closest(q);if(sur('a'))return;if(k==' '&&!sur('button')){e.preventDefault();bascule()}else if((k=='v'||k=='V')&&ici.id=='showreel'&&!attend)vp.click();else if(k=='ArrowRight'||k=='ArrowLeft'){suivant(k=='ArrowRight'?1:-1);benis()}});
// tout s'efface quand on regarde
function bouge(){enchaines=0;if(dort){dort=false;suivant(1)}if(reveil&&performance.now()-reveil>54e4)reveille();corps.remove('repos');clearTimeout(veille);veille=setTimeout(()=>corps.add('repos'),2300)}
document.documentElement.addEventListener('pointerleave',()=>corps.add('dehors'));
// au doigt seulement : interface effacee, un toucher la fait revenir sans rien lancer. A la souris, un clic marche toujours
let cachee=false;addEventListener('pointerdown',e=>{cachee=e.pointerType=='touch'&&['repos','sonne','large'].every(c=>corps.contains(c))},true);
addEventListener('click',e=>{if(cachee&&e.detail&&e.target.closest('header,#liste,#vp,#son')){e.preventDefault();e.stopPropagation();bouge()}cachee=false},true);
let forme=0,gx2=0,gy2=0,sx=innerWidth/2,sy=innerHeight*.42,mx=sx,my=sy;addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;mx=e.clientX;my=e.clientY;const u=e.target.closest&&e.target.closest('header,#liste,footer,#vp');corps.add('souris');corps.remove('dehors');forme=u?(e.target.closest('#liste button')==ici.b&&surTrait(ici,{detail:1,clientY:my})?2:e.target.closest('#liste button,a,#vp')?1:0):0;corps.toggle('surui',!!u);corps.toggle('surclic',forme==1);corps.toggle('surblanc',forme==1&&!!e.target.closest('#liste button:not(.la),.contact'));corps.toggle('surtrait',forme==2);bouge()},{passive:true});
function place(){const h=innerHeight>innerWidth*1.02;corps.toggle('haut',h);corps.toggle('large',!h)}
addEventListener('resize',()=>{largeur=0;place()});place();document.fonts.ready.then(()=>largeur=0);
// ------- la lumiere d'ambiance des videos verticales : l'image, tres floue, rayonne derriere elle-meme jusqu'aux bords de la page et respire avec le son
const lueur=$('#lueur'),toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{alpha:false});x.imageSmoothingQuality='high';return x};
const L0=toile(64,36),L1=toile(16,9),L2=toile(32,18),L3=toile(64,36),L4=toile(64,36),LM=$('#lueur canvas').getContext('2d',{alpha:false}),pose=(x,c,dx=0,dy=0,k=1,m=0)=>{x.globalAlpha=k;x.drawImage(c.canvas,dx-m,dy-m,x.canvas.width+2*m,x.canvas.height+2*m)};LM.imageSmoothingQuality='high';
// de la pleine lumiere au ras de l'image vers la penombre au bord de la page
const chute=LM.createLinearGradient(0,0,160,0);for(const [p,k] of [[0,.45],[.2,.26],[.36,.05],[.5,0],[.64,.05],[.8,.26],[1,.45]])chute.addColorStop(p,`rgba(0,0,0,${k})`);
let bord=.35,force=0,vu=-1;new ResizeObserver(()=>{const w=film.clientWidth;bord=(w-film.clientHeight*9/16)/2/w}).observe(film);
function eclaire(v){const debout=v.videoHeight>v.videoWidth&&!v.classList.contains('double')&&bord>.03;force+=((debout?1:0)-force)*.07;if(force<.012){if(vu!=-1){vu=-1;lueur.style.visibility='hidden';lueur.style.opacity=0}return}
 if(debout&&v.readyState>1&&v.currentTime!=vu){const neuf=vu==-1;vu=v.currentTime;L0.drawImage(v,0,0,64,36);pose(L1,L0);if(neuf){L2.fillRect(0,0,32,18);lueur.style.visibility='visible'}}
 pose(L2,L1,0,0,.16);pose(L3,L2);
 // deux passages de flou, a peu de frais : la meme image posee quatre fois, decalee, et debordant assez pour couvrir les bords
 for(const r of [2.5,1.5]){pose(L4,L3,-r,-r,1,r);pose(L4,L3,r,-r,.5,r);pose(L4,L3,-r,r,.333,r);pose(L4,L3,r,r,.25,r);pose(L3,L4)}
 pose(LM,L3);LM.fillStyle=chute;LM.fillRect(0,0,160,90);lueur.style.opacity=(force*(.74+.26*niveau)).toFixed(3)}
const rythme=[7.1,10.3,8.2,12.7,9.4],LECTURE=[1,.77,.54,.31,.1],hc=[.085,.085,.085,.085,.085];let niveau=0;
function tour(ms){requestAnimationFrame(tour);const v=V[a],dessus=corps.contains('surui');if(!largeur&&!dessus&&corps.contains('large'))largeur=curseur.offsetWidth;{const q=VOL[ici.id]||'',k=Math.floor(v.currentTime-ici.deb),n=bruit&&!v.paused?((q.charCodeAt(cl(k,0,q.length-1))||48)-48)/60:0;niveau+=(n-niveau)*.14;const R=rythme.map((r,i)=>.085+niveau*.9*(.25+.75*Math.abs(Math.sin(ms/1000*r+i*1.7))));barres.forEach((b,i)=>b.style.transform=`scaleY(${R[i].toFixed(3)})`);// curseur : le son en temps normal, un triangle de lecture sur ce qui se clique, un trait sur la ligne d'avancement
 traits.forEach((b,i)=>{const c=forme==1?LECTURE[i]*.72:forme==2?(i==2?.9:0):R[i];hc[i]+=(c-hc[i])*.3;b.style.transform=`scaleY(${hc[i].toFixed(3)})`})}eclaire(v);if(v.duration)ici.trait.style.transform=`scaleX(${cl((v.currentTime-ici.deb)/(v.duration-ici.deb)).toFixed(4)})`;if(corps.contains('large')){sx+=(mx-sx)*.24;sy+=(my-sy)*.24;const g=!dessus&&sx>innerWidth-190,w=largeur,dx=forme==1?13:0,dy=forme==1?14:0;gx2+=(dx-gx2)*.3;gy2+=(dy-gy2)*.3;curseur.classList.toggle('agauche',g);curseur.style.transform=`translate3d(${((g?sx-w+15:sx-15)+gx2).toFixed(1)}px,${(sy-18+gy2).toFixed(1)}px,0)`;}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){V.forEach(v=>v.pause());return}if(!dort)V[a].play().catch(()=>{});if(attend)V[1-a].play().catch(()=>{});relance()});
// a l'arrivee, le premier film part de l'image d'attente (affiche.webp = 9,6 s) : pas de saut quand il se met a bouger
const go=()=>{mets(V[0],T[0],9.6);reveille();setTimeout(()=>T.forEach(f=>new Image().src=`media/affiches/${f.id}.webp`),900);joue(V[0]).catch(()=>{});surveille(V[0],T[0]);setTimeout(()=>{if(!attend&&!V[1-a].src)mets(V[1-a],T[1])},3000);etat();requestAnimationFrame(tour)};
// AV1 : plus leger et plus net, si l'appareil le lit sans effort ; le showreel est deux fois plus haut, il est verifie a part
const mc=navigator.mediaCapabilities,peut=(h,debit)=>mc.decodingInfo({type:'file',video:{contentType:`video/mp4; codecs="av01.0.${h>1200?12:'08'}M.10"`,width:1920,height:h,bitrate:debit,framerate:24}}).then(r=>r.supported&&r.smooth&&(r.powerEfficient||(innerWidth>900&&navigator.hardwareConcurrency>=8))).catch(()=>false);
if(mc)Promise.all([peut(1080,1100000),peut(2160,2700000)]).then(([x,y])=>{av1=x;av1double=x&&y}).finally(go);else go();
// ------- l'entree : une seule fois par visite, jamais plus de deux secondes et demie d'attente
function entree(){const e=$('#entree');if(!e||document.documentElement.className!='js'){e&&e.remove();return}
 const W=innerWidth,H=innerHeight,P=[...e.querySelectorAll('b')],L=[...e.querySelectorAll('i')],X=L.map((_,k)=>(k+.5)/5*W),B=[0,...X,W];P.forEach((p,j)=>{p.style.left=Math.floor(B[j])+'px';p.style.width=Math.ceil(B[j+1]-Math.floor(B[j]))+1+'px';p.style.transformOrigin=(j==0?0:j==5?100:50)+'% 50%'});
 const pas=W<700?13:16,haut=W<700?62:84,x=k=>W/2+(k-2)*pas,t0=performance.now();let polices=false,vite=false,fini=false,h=[];document.fonts.ready.then(()=>polices=true);e.addEventListener('pointerdown',()=>vite=true);
 const bat=ms=>{if(fini)return;const t=(ms-t0)/1000,pret=V[a].readyState>=3&&polices,u=cl((t-.08)/.6),k=u*u*(3-2*u);h=L.map((l,i)=>{const v=5+(haut-5)*k*(.22+.78*Math.abs(Math.sin(t*rythme[i]*.62+i*1.7)));l.style.opacity=1;l.style.transform=`translate3d(${x(i)}px,0,0) scaleY(${v/H})`;return v});if((pret&&t>.8)||t>1.1||(vite&&t>.2)){fini=true;ouvre()}else requestAnimationFrame(bat)};
 const ouvre=async()=>{const net='cubic-bezier(.75,0,.1,1)',doux=matchMedia('(prefers-reduced-motion:reduce)').matches;try{sessionStorage.vu=1}catch(_){}if(doux){e.remove();return}
  await Promise.all(L.map((l,i)=>l.animate([{transform:`translate3d(${x(i)}px,0,0) scaleY(${h[i]/H})`},{transform:`translate3d(${X[i]}px,0,0) scaleY(1)`}],{duration:430,delay:Math.abs(i-2)*28,easing:net,fill:'both'}).finished));
  L.forEach(l=>l.animate([{opacity:1},{opacity:0}],{duration:240,delay:120,fill:'both'}));await Promise.all(P.map((p,j)=>p.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:560,delay:j==0||j==5?40:0,easing:net,fill:'both'}).finished));e.remove();const q=corps.contains('souris')&&document.elementFromPoint(mx,my);if(q)q.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:mx,clientY:my,pointerType:'mouse'}))};
 requestAnimationFrame(bat)}
entree();
// pour les essais, seulement sur mon ordinateur
if(location.hostname=='localhost')self.__v3={T,V,coupe,bascule,get ici(){return ici},get attend(){return attend},get bruit(){return bruit},get v(){return V[a]}};
}

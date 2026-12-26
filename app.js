'use strict';{
const $=s=>document.querySelector(s),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,corps=document.body.classList,F='media/films/';
const T=[['oppenheimer','Oppenheimer',7.15],['odyssey','The Odyssey',6.95],['creator','The Creator',5.9],['etoile','L’étoile respire',0],['cyclope','Le cri du cyclope',0],['showreel','Showreel 2026',0]].map(([id,nom,deb],i)=>({id,nom,deb,i}));
const film=$('#film'),son=$('#son'),liste=$('#liste'),V=[...document.querySelectorAll('#film video')];const mot=$('#son .mot'),motC=$('#curseur .mot'),curseur=$('#curseur'),barres=[...document.querySelectorAll('#son .barres i')],traits=[...document.querySelectorAll('#curseur .barres i')],vp=$('#vp'),vue=oui=>{corps.toggle('viewport',oui);vp.textContent=oui?'Voir le rendu':'Voir le viewport';vp.setAttribute('aria-pressed',String(oui))};
let a=0,ici=T[0],bruit=false,av1=false,beni=false,attend=null,veille=0;
for(const f of T){const b=document.createElement('button');b.innerHTML='<i></i><span></span>';b.lastChild.textContent=f.nom;f.b=b;f.trait=b.firstChild;liste.append(b)}

// ------- charger un film dans un des deux lecteurs
const src=(f,t=f.deb,neuf=av1)=>`${F}${f.id=='showreel'?'showreel-double':f.id}${neuf?'-av1':''}.mp4${t?'#t='+t:''}`;
function mets(v,f,t){if(v.f==f&&v.src)return;v.f=f;v.poster=t?'affiche.webp':`media/affiches/${f.id}.webp`;v.src=src(f,t);v.classList.toggle('double',f.id=='showreel');v.load()}
for(const v of V){v.addEventListener('loadedmetadata',()=>{if(v.f&&v.f.deb&&v.currentTime<v.f.deb-.3)v.currentTime=v.f.deb});v.addEventListener('ended',()=>{if(v==V[a])coupe(T[(ici.i+1)%6])});v.addEventListener('error',()=>{if(av1&&v.f){av1=false;const f=v.f;v.f=null;mets(v,f);if(v==V[a]||attend==f)v.play().catch(()=>{})}})}
// l'hebergeur endort les videos que personne n'a regardees depuis dix minutes (1 a 8 s d'attente) : deux octets suffisent a les reveiller
const reveille=()=>{if(!document.hidden)for(const f of T)fetch(src(f,0),{headers:{Range:'bytes=0-1'},cache:'no-store'}).catch(()=>{})};
// un film demande qui ne recoit rien : on prend sa copie dans l'autre format, puis on alterne jusqu'a ce que ca parte
let garde=0;function surveille(n,f,k){clearTimeout(garde);garde=setTimeout(()=>{if(n.f!=f||(attend!=f&&ici!=f)||n.readyState)return;n.src=src(f,f.deb,k%2?av1:!av1);n.load();n.play().catch(()=>{});surveille(n,f,k+1)},k?5000:2200)}
// changer de film : un cut, franc, des que le suivant est pret ; s'il tarde, on coupe quand meme sur sa premiere image
function coupe(f){if(f==ici&&!attend)return;const n=V[1-a];attend=f;mets(n,f);if(Math.abs(n.currentTime-f.deb)>.4&&n.readyState)n.currentTime=f.deb;n.muted=!bruit;n.volume=1;T.forEach(q=>{q.b.classList.toggle('vient',q==f);q.b.classList.toggle('la',q==f)});if(f.b.matches(':hover'))corps.remove('surblanc');if(corps.contains('sonne'))$('.avec').textContent=f.nom;
 const va=()=>{if(attend!=f)return;attend=null;const o=V[a];o.classList.remove('la');n.classList.add('la');o.pause();o.muted=true;a=1-a;ici.trait.style.transform='';ici=f;etat()};
 const part=()=>{n.removeEventListener('playing',part);if(n.f!=f)return;va();if(ici!=f)return;f.b.classList.remove('vient');setTimeout(()=>{if(!attend&&ici==f&&V[1-a].f!=T[(ici.i+1)%6])mets(V[1-a],T[(ici.i+1)%6])},1500)};
 n.addEventListener('playing',part);setTimeout(va,450);surveille(n,f,0);n.play().catch(e=>{if(n.f!=f||!e||e.name!='NotAllowedError')return;n.muted=true;if(bruit){bruit=false;etat()}n.play().catch(()=>{})})}
function etat(){corps.toggle('sonne',bruit);corps.toggle('muet',!bruit);$('.avec').textContent=ici.nom;mot.textContent=bruit?'Couper le son':'Mettre le son';motC.textContent=mot.textContent;corps.toggle('showreel',ici.id=='showreel');if(ici.id!='showreel')vue(false);T.forEach(q=>{q.b.classList.toggle('la',q==ici);q.b.setAttribute('aria-pressed',String(q==ici))})}

// ------- le seul geste : le son, et la couleur avec
let passe=0;function bascule(x){bruit=!bruit;const v=V[a];film.style.setProperty('--x',(x==null?50:x)+'%');void film.offsetWidth;v.muted=!bruit;v.volume=1;if(v.paused)v.play().catch(()=>{});
 if(bruit&&!beni&&!self.chrome&&'webkitEnterFullscreen' in v){beni=true;const n=V[1-a];if(n.src){n.muted=true;const p=n.play();if(p)p.then(()=>{if(n!=V[a]&&!attend)n.pause()}).catch(()=>{})}}
 corps.add('passe');clearTimeout(passe);passe=setTimeout(()=>corps.remove('passe'),760);etat();bouge()}
const pc=e=>{const r=film.getBoundingClientRect();return cl((e.clientX-r.left)/r.width)*100};
let gx=0,gy=0,gt=0;film.addEventListener('pointerdown',e=>{gx=e.clientX;gy=e.clientY;gt=performance.now()});
film.addEventListener('click',e=>{const dx=e.clientX-gx;if(Math.abs(dx)>45)return;bascule(pc(e))});
// au doigt, glisser sur le cote change de film
film.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-gx,dy=t.clientY-gy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){e.preventDefault();coupe(T[(ici.i+(dx<0?1:5))%6])}});
son.addEventListener('click',()=>bascule());
// le showreel : rendu ou viewport, meme image, meme instant
vp.addEventListener('click',()=>{vue(!corps.contains('viewport'));bouge()});
$('#plein').addEventListener('click',()=>{if(document.fullscreenElement)return document.exitFullscreen();const v=V[a];if(film.requestFullscreen)film.requestFullscreen().catch(()=>{});else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen()});
// sur la liste : changer de film, ou se deplacer dans celui qui joue
let coupeA=0;const surTrait=(f,e)=>f==ici&&e.detail!==0&&e.clientY-f.b.getBoundingClientRect().top<15;
for(const f of T)f.b.addEventListener('click',e=>{const r=f.b.getBoundingClientRect(),v=V[a],x=(r.left+r.width/2)/innerWidth*100;if(f==ici&&!attend){if(performance.now()-coupeA<500)return;if(surTrait(f,e)&&v.duration)v.currentTime=f.deb+cl((e.clientX-r.left)/r.width)*(v.duration-f.deb-.3);else{v.currentTime=f.deb;if(v.paused)v.play().catch(()=>{})}if(!bruit)bascule(x);return}
 coupeA=performance.now();if(!bruit){bruit=true;film.style.setProperty('--x',x+'%');corps.add('passe');clearTimeout(passe);passe=setTimeout(()=>corps.remove('passe'),900)}coupe(f);bouge()});
for(const f of T)f.b.addEventListener('pointerenter',e=>{if(e.pointerType!='touch'&&f!=ici&&!attend)mets(V[1-a],f)});
addEventListener('keydown',e=>{if(e.target.closest('a'))return;if(e.key==' '&&!e.target.closest('button')){e.preventDefault();bascule()}else if((e.key=='v'||e.key=='V')&&ici.id=='showreel')vp.click();else if(e.key=='ArrowRight')coupe(T[(ici.i+1)%6]);else if(e.key=='ArrowLeft')coupe(T[(ici.i+5)%6]);bouge()});
// tout s'efface quand on regarde
function bouge(){corps.remove('repos');clearTimeout(veille);veille=setTimeout(()=>corps.add('repos'),2300)}
document.documentElement.addEventListener('pointerleave',()=>corps.add('dehors'));
// au doigt seulement : interface effacee, un toucher la fait revenir sans rien lancer. A la souris, un clic marche toujours
let cachee=false;addEventListener('pointerdown',e=>{cachee=e.pointerType=='touch'&&['repos','sonne','large'].every(c=>corps.contains(c))},true);
addEventListener('click',e=>{if(cachee&&e.detail&&e.target.closest('header,#liste,#vp')){e.preventDefault();e.stopPropagation();bouge()}cachee=false},true);
let forme=0,gx2=0,gy2=0,sx=innerWidth/2,sy=innerHeight*.42,mx=sx,my=sy;addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;mx=e.clientX;my=e.clientY;const u=e.target.closest&&e.target.closest('header,#liste,footer,#vp');corps.add('souris');corps.remove('dehors');forme=u?(e.target.closest('#liste button')==ici.b&&surTrait(ici,{detail:1,clientY:my})?2:e.target.closest('#liste button,a,#vp')?1:0):0;corps.toggle('surui',!!u);corps.toggle('surclic',forme==1);corps.toggle('surblanc',forme==1&&!!e.target.closest('#liste button:not(.la),.contact'));corps.toggle('surtrait',forme==2);bouge()},{passive:true});
function place(){const h=innerHeight>innerWidth*1.02;corps.toggle('haut',h);corps.toggle('large',!h)}
addEventListener('resize',place);place();
const rythme=[7.1,10.3,8.2,12.7,9.4],LECTURE=[1,.77,.54,.31,.1],hc=[.085,.085,.085,.085,.085];let niveau=0;
function tour(ms){requestAnimationFrame(tour);const v=V[a];{const q=VOLUMES[ici.id]||'',k=Math.floor(v.currentTime-ici.deb),n=bruit&&!v.paused?((q.charCodeAt(cl(k,0,q.length-1))||48)-48)/60:0;niveau+=(n-niveau)*.14;const R=rythme.map((r,i)=>.085+niveau*.9*(.25+.75*Math.abs(Math.sin(ms/1000*r+i*1.7))));barres.forEach((b,i)=>b.style.transform=`scaleY(${R[i].toFixed(3)})`);// curseur : le son en temps normal, un triangle de lecture sur ce qui se clique, un trait sur la ligne d'avancement
 traits.forEach((b,i)=>{const c=forme==1?LECTURE[i]*.72:forme==2?(i==2?.9:0):R[i];hc[i]+=(c-hc[i])*.3;b.style.transform=`scaleY(${hc[i].toFixed(3)})`})}if(v.duration)ici.trait.style.transform=`scaleX(${cl((v.currentTime-ici.deb)/(v.duration-ici.deb)).toFixed(4)})`;if(corps.contains('large')){sx+=(mx-sx)*.24;sy+=(my-sy)*.24;const g=!corps.contains('surui')&&sx>innerWidth-190,w=curseur.offsetWidth,dx=forme==1?13:0,dy=forme==1?14:0;gx2+=(dx-gx2)*.3;gy2+=(dy-gy2)*.3;curseur.classList.toggle('agauche',g);curseur.style.transform=`translate3d(${((g?sx-w+15:sx-15)+gx2).toFixed(1)}px,${(sy-18+gy2).toFixed(1)}px,0)`;}}
document.addEventListener('visibilitychange',()=>{const v=V[a];if(document.hidden)v.pause();else v.play().catch(()=>{})});
if(!film.requestFullscreen)addEventListener('click',()=>corps.toggle('sansplein',ici.id=='showreel'));
// a l'arrivee, le premier film part de l'image d'attente (affiche.webp = 9,6 s) : pas de saut quand il se met a bouger
const go=()=>{mets(V[0],T[0],9.6);reveille();setInterval(reveille,54e4);setTimeout(()=>T.forEach(f=>new Image().src=`media/affiches/${f.id}.webp`),900);V[0].play().catch(()=>{});surveille(V[0],T[0],0);setTimeout(()=>{if(!attend&&!V[1-a].src)mets(V[1-a],T[1])},3000);etat();requestAnimationFrame(tour)};
const mc=navigator.mediaCapabilities;if(mc)mc.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="av01.0.08M.10"',width:1920,height:1080,bitrate:1800000,framerate:24}}).then(r=>{av1=r.supported&&r.smooth&&(r.powerEfficient||innerWidth>900)}).catch(()=>{}).then(go);else go();
// ------- l'entree : une seule fois par visite, jamais plus de deux secondes et demie d'attente
function entree(){const e=$('#entree');if(!e||document.documentElement.className=='deja'){e&&e.remove();return}
 const W=innerWidth,H=innerHeight,P=[...e.querySelectorAll('b')],L=[...e.querySelectorAll('i')],X=L.map((_,k)=>(k+.5)/5*W),B=[0,...X,W];P.forEach((p,j)=>{p.style.left=Math.floor(B[j])+'px';p.style.width=Math.ceil(B[j+1]-Math.floor(B[j]))+1+'px';p.style.transformOrigin=(j==0?0:j==5?100:50)+'% 50%'});
 const pas=W<700?13:16,haut=W<700?62:84,x=k=>W/2+(k-2)*pas,t0=performance.now();let polices=false,vite=false,fini=false,h=[];document.fonts.ready.then(()=>polices=true);e.addEventListener('pointerdown',()=>vite=true);
 const bat=ms=>{if(fini)return;const t=(ms-t0)/1000,pret=V[a].readyState>=3&&polices,u=cl((t-.08)/.6),k=u*u*(3-2*u);h=L.map((l,i)=>{const v=5+(haut-5)*k*(.22+.78*Math.abs(Math.sin(t*rythme[i]*.62+i*1.7)));l.style.opacity=1;l.style.transform=`translate3d(${x(i)}px,0,0) scaleY(${v/H})`;return v});if((pret&&t>.8)||t>1.1||(vite&&t>.2)){fini=true;ouvre()}else requestAnimationFrame(bat)};
 const ouvre=async()=>{const net='cubic-bezier(.75,0,.1,1)',doux=matchMedia('(prefers-reduced-motion:reduce)').matches;try{sessionStorage.vu=1}catch(_){}if(doux){e.remove();return}
  await Promise.all(L.map((l,i)=>l.animate([{transform:`translate3d(${x(i)}px,0,0) scaleY(${h[i]/H})`},{transform:`translate3d(${X[i]}px,0,0) scaleY(1)`}],{duration:430,delay:Math.abs(i-2)*28,easing:net,fill:'both'}).finished));
  L.forEach(l=>l.animate([{opacity:1},{opacity:0}],{duration:240,delay:120,fill:'both'}));await Promise.all(P.map((p,j)=>p.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:560,delay:j==0||j==5?40:0,easing:net,fill:'both'}).finished));e.remove();const q=corps.contains('souris')&&document.elementFromPoint(mx,my);if(q)q.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:mx,clientY:my,pointerType:'mouse'}))};
 requestAnimationFrame(bat)}
entree();
self.__v3={T,V,coupe,bascule,get ici(){return ici},get bruit(){return bruit},get v(){return V[a]}};
}

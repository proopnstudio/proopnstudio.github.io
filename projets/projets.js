'use strict';site:{
// affiche dans la page de quelqu'un d'autre : rien ne se charge
if(self!==top)break site;
const $=s=>document.querySelector(s),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,corps=document.body.classList,html=document.documentElement,doux=matchMedia('(prefers-reduced-motion:reduce)').matches,net='cubic-bezier(.75,0,.1,1)';
const T=[...document.querySelectorAll('.tuile')].map(a=>({a,id:a.dataset.id,mini:a.querySelector('.mini'),img:a.querySelector('img'),trait:a.querySelector('.mini i'),debout:a.classList.contains('debout'),nom:a.querySelector('b').textContent,t:0}));
const scene=$('#scene'),place=$('#place'),lecteur=$('#lecteur'),affiche=$('#lecteur>img'),ecran=$('#ecran'),temps=$('#temps'),barre=$('#temps i'),heure=$('#heure'),volume=$('#volume'),jouer=$('#jouer'),sortir=$('#sortir'),curseur=$('#curseur');
let vif=null,grand=false;// la video en cours, et si elle est en grand

// ------- le lecteur YouTube. On lui parle par messages : aucun script venu d'ailleurs ne s'execute dans cette page.
// D'abord l'adresse sans cookies ; si YouTube refuse de jouer la, l'adresse normale, ou le compte du visiteur est reconnu
const HOTES=['https://www.youtube-nocookie.com','https://www.youtube.com'];
let hote=0,cadre=null,pret=false,attente=[],appel=0;
const E={etat:-1,t:0,recu:0,duree:0,muet:true,id:''};// ce que le lecteur nous dit
const dis=(func,...args)=>{if(pret)cadre.contentWindow.postMessage(JSON.stringify({event:'command',func,args,id:1,channel:'widget'}),HOTES[hote]);else attente.push([func,args])};
function installe(id,t=0){clearInterval(appel);pret=false;attente=[];if(cadre)cadre.remove();Object.assign(E,{etat:-1,t:0,recu:0,duree:0,muet:true,id:''});
 const f=cadre=document.createElement('iframe'),q=new URLSearchParams({enablejsapi:1,controls:0,disablekb:1,fs:0,iv_load_policy:3,playsinline:1,rel:0,mute:1,hl:'fr',start:Math.floor(t),origin:location.origin});
 f.title='Vidéo YouTube';f.tabIndex=-1;f.allow='autoplay; encrypted-media';f.referrerPolicy='strict-origin-when-cross-origin';f.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');f.src=`${HOTES[hote]}/embed/${id}?${q}`;
 ecran.append(f);appel=setInterval(()=>f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),HOTES[hote]),150)}
addEventListener('message',e=>{if(!cadre||e.source!==cadre.contentWindow||e.origin!==HOTES[hote]||typeof e.data!='string')return;let d;try{d=JSON.parse(e.data)}catch(_){return}if(!d||typeof d!='object')return;
 if((d.event=='onReady'||d.event=='initialDelivery')&&!pret){pret=true;clearInterval(appel);const a=attente;attente=[];a.forEach(([f,x])=>dis(f,...x))}
 if(d.event=='onAutoplayBlocked'&&vif)sansSon();
 const i=d.info;if(!i||typeof i!='object')return;const n=x=>typeof x=='number'&&isFinite(x);
 if(i.videoData&&typeof i.videoData.video_id=='string')E.id=i.videoData.video_id;if(n(i.duration))E.duree=i.duration;if(n(i.currentTime)){E.t=i.currentTime;E.recu=performance.now()}if(typeof i.muted=='boolean')E.muet=i.muted;if(n(i.playerState))E.etat=i.playerState;suit()});
const maintenant=()=>{const t=E.t+(E.etat==1?cl((performance.now()-E.recu)/1000,0,1.2):0);return E.duree?Math.min(t,E.duree):t},aNous=()=>vif&&E.id==vif.id;

// ------- le son : present des le survol, sauf si le visiteur l'a coupe ou si son navigateur attend un premier clic
let coupe=false,permis=false,rampe=0,niveau=100,vol=0;try{coupe=sessionStorage.coupe=='1';niveau=+(sessionStorage.niveau||100)}catch(e){}
let sonde=null;try{sonde=new AudioContext;const vu=()=>{if(sonde&&sonde.state=='running'){permis=true;sonde.close();sonde=null;libre()}};sonde.onstatechange=vu;vu()}catch(e){}
const libre=()=>{if(vif&&!coupe&&muetVoulu)regle();dit()};
let tSon=0,muetVoulu=true;// ce qu'on a demande au lecteur
function monte(but,ms=380){clearInterval(rampe);const de=vol,t0=performance.now();rampe=setInterval(()=>{const k=cl((performance.now()-t0)/ms);vol=de+(but-de)*k;dis('setVolume',Math.round(vol));if(k==1)clearInterval(rampe)},40)}
function regle(){const oui=!coupe&&permis&&(grand||souris);if(oui){if(muetVoulu){vol=0;dis('setVolume',0);dis('unMute');muetVoulu=false;tSon=performance.now()}if(corps.contains('joue'))monte(grand?niveau:niveau*.6)}else{muetVoulu=true;clearInterval(rampe);dis('mute')}dit()}
function sansSon(){muetVoulu=true;dis('mute');dis('playVideo');dit()}
function dit(){const s=coupe||!permis,m=grand?muetVoulu:s;$('#son .mot').textContent=s?'Mettre le son':'Couper le son';$('#muet .mot').textContent=m?'Mettre le son':'Couper le son';$('#muet').setAttribute('aria-label',m?'Mettre le son':'Couper le son');corps.toggle('silence',m);volume.firstChild.style.transform=`scaleX(${m?0:niveau/100})`;volume.setAttribute('aria-valuenow',m?0:niveau)}
function bascule(){coupe=grand?!muetVoulu:!(coupe||!permis);permis=true;try{sessionStorage.coupe=coupe?1:0}catch(e){}regle()}
const geste=()=>{if(permis)return;permis=true;if(sonde){sonde.close();sonde=null}libre()};addEventListener('pointerdown',geste,true);addEventListener('keydown',geste,true);

// ------- lancer une video
let demande=0,essai=0,veutJouer=false,refus=false;// refus : YouTube ne veut rien lancer chez ce visiteur
function lance(v){demande++;clearTimeout(essai);corps.remove('joue','bloque');E.etat=-1;E.id='';E.t=v.t;E.duree=0;veutJouer=true;if(v.t&&v.d&&v.t>v.d-4)v.t=0;
 muetVoulu=true;if(!cadre)installe(v.id,v.t);dis('mute');dis('loadVideoById',v.id,v.t);regle();surveille(demande,0)}
// si rien ne vient : d'abord sans le son (certains navigateurs l'exigent), puis par l'autre adresse, puis on le dit
function surveille(n,k){clearTimeout(essai);essai=setTimeout(()=>{if(n!=demande||!vif||!veutJouer||document.hidden)return;if(E.etat==1&&aNous())return;if(E.etat==3&&k<3)return surveille(n,k+1);
 if(!muetVoulu&&E.etat!=3){sansSon();return surveille(n,3)}
 if(!hote){hote=1;installe(vif.id,vif.t);muetVoulu=true;dis('mute');dis('loadVideoById',vif.id,vif.t);regle();return surveille(n,0)}
 refus=true;if(grand)corps.add('bloque');etat()},k==3?1200:2400)}
function suit(){if(!vif||!aNous())return;if(E.duree)vif.d=E.duree;if(E.etat==1){refus=false;vif.t=E.t;corps.remove('bloque');if(veutJouer&&!corps.contains('joue')){corps.add('joue');if(!muetVoulu){tSon=performance.now();monte(grand?niveau:niveau*.6)}}}
 if(E.etat==0&&veutJouer){vif.t=0;if(grand){veutJouer=false;corps.remove('joue')}else dis('seekTo',0,true)}
 // le navigateur a arrete la video parce qu'on a mis le son trop tot : on la relance sans
 if(E.etat==2&&veutJouer&&!muetVoulu&&performance.now()-tSon<2500)sansSon();etat()}
function etat(){const m=veutJouer&&E.etat!=0;corps.toggle('marche',m);jouer.setAttribute('aria-label',m?'Pause':'Lecture');const cherche=veutJouer&&!(E.etat==1&&aNous())&&!corps.contains('bloque')&&!refus;corps.toggle('vient',cherche&&grand);if(vif)vif.a.classList.toggle('vient',cherche&&!grand)}

// ------- au survol : la video se lance dans la vignette
let souris=false,tVif=0;
function pose(r,fixe){lecteur.style.left=r.left+(fixe?0:scrollX)+'px';lecteur.style.top=r.top+(fixe?0:scrollY)+'px';lecteur.style.width=r.width+'px';lecteur.style.height=r.height+'px'}
function choisis(v){clearTimeout(tVif);if(grand||vif==v)return;oublie();vif=v;v.a.classList.add('vif');corps.add('choisi');affiche.src=v.img.currentSrc||v.img.src;pose(v.mini.getBoundingClientRect());lecteur.classList.add('la');lance(v);etat()}
function oublie(){clearTimeout(tVif);if(!vif||grand)return;demande++;vif.a.classList.remove('vif','vient');vif.trait.style.transform='';vif=null;veutJouer=false;corps.remove('choisi','joue');lecteur.classList.remove('la');const n=demande;monte(0,180);setTimeout(()=>{if(n==demande&&!vif){dis('pauseVideo');dis('mute');muetVoulu=true}},200)}
for(const v of T){v.a.addEventListener('pointerenter',e=>{if(e.pointerType=='touch')return;clearTimeout(tVif);tVif=setTimeout(()=>choisis(v),70)});v.a.addEventListener('pointerleave',e=>{if(e.pointerType=='touch')return;clearTimeout(tVif);tVif=setTimeout(oublie,60)});
 v.a.addEventListener('click',e=>{if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();ouvre(v)})}
// au doigt, pas de survol : quand on s'arrete de faire defiler, la video au milieu de l'ecran se lance, sans le son
const econome=navigator.connection&&navigator.connection.saveData;let tDefile=0;
function milieu(){if(souris||grand||doux||econome||document.hidden||!matchMedia('(hover:none)').matches)return;const H=innerHeight,W=innerWidth;let m=null,d=1e9;for(const v of T){const r=v.mini.getBoundingClientRect(),vu=Math.min(H,r.bottom)-Math.max(0,r.top);if(vu<r.height*.75)continue;const k=Math.abs((r.top+r.bottom)/2-H*.45)+Math.abs((r.left+r.right)/2-W*.25)*.2;if(k<d){d=k;m=v}}if(m)choisis(m);else oublie()}
addEventListener('scroll',()=>{if(souris||grand)return;clearTimeout(tDefile);tDefile=setTimeout(milieu,320)},{passive:true});

// ------- en grand : 70 % de la page
const cible=()=>{const r=place.getBoundingClientRect();if(!vif||corps.contains('plein'))return r;const q=vif.debout?9/16:16/9,w=Math.min(r.width,r.height*q),h=w/q;return{left:r.left+(r.width-w)/2,top:r.top+(r.height-h)/2,width:w,height:h}};
const vole=(de,vers,ms)=>lecteur.animate([{transform:`translate(${de.left-vers.left}px,${de.top-vers.top}px) scale(${de.width/vers.width},${de.height/vers.height})`},{transform:'none'}],{duration:doux?1:ms,easing:net});
function ouvre(v){if(grand)return;clearTimeout(tVif);const neuf=vif!=v;if(neuf){oublie();vif=v;affiche.src=v.img.currentSrc||v.img.src}
 const de=v.mini.getBoundingClientRect();grand=true;v.a.classList.remove('vif','vient');v.trait.style.transform='';$('#titre').textContent=v.nom;$('.lueur img').src=affiche.src;$('#ailleurs').href='https://www.youtube.com/watch?v='+v.id;
 corps.toggle('vertical',v.debout);corps.add('ouvert');html.classList.add('ouvert');scene.inert=false;document.querySelectorAll('header,main').forEach(x=>x.inert=true);
 lecteur.classList.add('la','grand');const vers=cible();pose(vers,true);vole(de,vers,560);if(neuf||refus)lance(v);else{regle();if(!corps.contains('joue'))surveille(demande,0)}if(refus)corps.add('bloque');etat();jouer.focus({preventScroll:true});try{history.pushState({v:v.id},'')}catch(e){}bouge()}
function ferme(){if(!grand)return;quitte();const v=vif,de=lecteur.getBoundingClientRect();demande++;clearTimeout(essai);veutJouer=false;monte(0,260);corps.remove('ouvert','joue','bloque','vient','marche','choisi');html.classList.remove('ouvert');scene.inert=true;
 const r=v.mini.getBoundingClientRect();lecteur.classList.remove('grand');pose(r);const n=demande;// la page ne redevient cliquable qu'une fois la video rentree dans sa vignette : un double-clic sur Fermer ne touche rien derriere
 const fin=()=>{document.querySelectorAll('header,main').forEach(x=>x.inert=false);v.a.focus({preventScroll:true});if(n!=demande)return;grand=false;vif=null;lecteur.classList.remove('la');dis('pauseVideo');dis('mute');muetVoulu=true;dit();if(souris&&document.elementFromPoint(mx,my)?.closest?.('.tuile')==v.a)return;milieu()};vole(de,r,420).finished.then(fin,fin)}
// le bouton retour du telephone ferme la video au lieu de quitter la page
let recul=false;const recule=()=>{if(recul||!grand)return;if(history.state&&history.state.v){recul=true;history.back()}else ferme()};addEventListener('popstate',()=>{recul=false;ferme()});
$('#fermer').addEventListener('click',recule);scene.addEventListener('click',e=>{if(e.target==scene&&!corps.contains('plein'))recule()});
addEventListener('resize',()=>{if(grand)pose(cible(),true);else if(vif)pose(vif.mini.getBoundingClientRect())});

// ------- les commandes
function pause(){if(!vif)return;if(corps.contains('bloque'))return;if(veutJouer&&E.etat!=0){veutJouer=false;dis('pauseVideo')}else{veutJouer=true;if(E.etat==0)dis('seekTo',0,true);dis('playVideo');surveille(demande,0)}etat();bouge()}
function va(t,fin=true){if(!E.duree)return;t=cl(t,0,E.duree-.5);E.t=t;E.recu=performance.now();vif.t=t;dis('seekTo',t,fin);if(fin&&E.etat==0){veutJouer=true;dis('playVideo')}bouge()}
jouer.addEventListener('click',pause);$('#muet').addEventListener('click',()=>{bascule();bouge()});$('#son').addEventListener('click',bascule);
let bougeEcran=false;place.addEventListener('pointerdown',e=>{bougeEcran=e.pointerType=='touch'&&corps.contains('plein')&&corps.contains('repos')},true);place.addEventListener('click',()=>{if(bougeEcran){bougeEcran=false;bouge();return}pause()});
const glisse=(el,f)=>{let tenu=false;const k=e=>{const r=el.getBoundingClientRect();return cl((e.clientX-r.left)/r.width)};el.addEventListener('pointerdown',e=>{if(e.button)return;tenu=true;el.setPointerCapture(e.pointerId);f(k(e),false)});el.addEventListener('pointermove',e=>{if(tenu)f(k(e),false)});const fin=e=>{if(tenu){tenu=false;f(k(e),true)}};el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin)};
glisse(temps,(k,fin)=>va(k*E.duree,fin));
function auVolume(n){niveau=Math.round(cl(n,0,100));coupe=niveau==0;if(coupe)niveau=0;permis=true;try{sessionStorage.niveau=niveau||100;sessionStorage.coupe=coupe?1:0}catch(e){}if(coupe){regle();niveau=100;return}if(muetVoulu){muetVoulu=false;tSon=performance.now();dis('unMute')}clearInterval(rampe);vol=niveau;dis('setVolume',niveau);dit()}
glisse(volume,k=>auVolume(k*100));
// plein ecran : celui du navigateur quand il existe, sinon (iPhone) la video remplit la page. Dans les deux cas, un bouton pour sortir
const salle=$('#salle');function plein(){corps.add('plein');if(salle.requestFullscreen)salle.requestFullscreen({navigationUI:'hide'}).then(()=>{if(!vif?.debout&&!souris)screen.orientation?.lock?.('landscape').catch(()=>{})}).catch(()=>{});pose(cible(),true);sortir.focus({preventScroll:true});bouge()}
function quitte(){if(!corps.contains('plein'))return;corps.remove('plein','repos');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});if(grand)pose(cible(),true)}
$('#plein').addEventListener('click',plein);sortir.addEventListener('click',()=>{quitte();$('#plein').focus({preventScroll:true})});document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)quitte();else if(grand)pose(cible(),true)});
let veille=0;function bouge(){corps.remove('repos');clearTimeout(veille);veille=setTimeout(()=>{if(veutJouer&&grand)corps.add('repos')},2500)}
addEventListener('keydown',e=>{if(!grand||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,sur=e.target.closest&&e.target.closest('button,a');bouge();
 if(k=='Escape'){e.preventDefault();corps.contains('plein')?quitte():recule()}else if(k==' '||k=='k'){if(k==' '&&sur)return;e.preventDefault();pause()}else if(k=='ArrowRight'||k=='ArrowLeft'){e.preventDefault();if(e.target==volume)auVolume(niveau+(k=='ArrowRight'?10:-10));else va(maintenant()+(k=='ArrowRight'?5:-5))}else if(k=='ArrowUp'||k=='ArrowDown'){e.preventDefault();auVolume((muetVoulu?0:niveau)+(k=='ArrowUp'?10:-10))}else if(k=='m')bascule();else if(k=='f')corps.contains('plein')?quitte():plein()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(vif&&!grand)oublie();else if(grand&&veutJouer)dis('pauseVideo')}else if(grand&&veutJouer)dis('playVideo')});
addEventListener('depart',oublie);

// ------- a chaque image : les traits, l'heure, les barres et le curseur
const rythme=[7.1,10.3,8.2,12.7,9.4],B=['#son','#muet','#curseur'].map(s=>[...document.querySelectorAll(s+' .barres i')]),PAUSE=[0,.62,0,.62,0],hc=[.1,.1,.1,.1,.1];
const dd=n=>String(n).padStart(2,'0'),lis=s=>{s=Math.floor(s||0);const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+':'+dd(m):m)+':'+dd(s%60)};
let compte=0,dessus=0,mx=innerWidth/2,my=innerHeight/2,sx=mx,sy=my,gx=0,gy=0,forme=0,son=0,ecrit='';
function tour(ms){requestAnimationFrame(tour);const t=maintenant(),k=E.duree&&aNous()?t/E.duree:0;
 // la vignette a bouge dans la page (texte ou image arrives apres coup) : le lecteur la suit
 if(vif&&!grand){const a=vif.mini.getBoundingClientRect(),b=lecteur.getBoundingClientRect();if(Math.abs(a.top-b.top)+Math.abs(a.left-b.left)+Math.abs(a.width-b.width)>1)pose(a)}
 if(vif&&E.etat==1&&aNous()&&!grand)vif.trait.style.transform=`scaleX(${k.toFixed(4)})`;
 if(grand){if(!corps.contains('vient'))barre.style.transform=`scaleX(${k.toFixed(4)})`;const h=lis(aNous()?t:vif.t)+(E.duree&&aNous()?' / '+lis(E.duree):'');if(h!=ecrit){heure.textContent=ecrit=h;temps.setAttribute('aria-valuemax',Math.round(E.duree));temps.setAttribute('aria-valuenow',Math.round(t));temps.setAttribute('aria-valuetext',h)}}
 son+=((vif&&E.etat==1&&!muetVoulu&&corps.contains('joue')?(grand?niveau/100:.75):0)-son)*.12;
 const R=rythme.map((r,i)=>.1+son*.9*(.25+.75*Math.abs(Math.sin(ms/1000*r+i*1.7))));B[0].forEach((b,i)=>b.style.transform=`scaleY(${R[i].toFixed(3)})`);B[1].forEach((b,i)=>b.style.transform=`scaleY(${R[i].toFixed(3)})`);
 if(souris){if(++compte%12==0)regarde(document.elementFromPoint(mx,my));forme=dessus==2&&veutJouer&&E.etat!=0?2:dessus?1:0;corps.toggle('surclic',forme==1);B[2].forEach((b,i)=>{hc[i]+=((forme==2?PAUSE[i]:R[i])-hc[i])*.3;b.style.transform=`scaleY(${hc[i].toFixed(3)})`});sx+=(mx-sx)*.3;sy+=(my-sy)*.3;const d=forme==1?13:0;gx+=(d-gx)*.3;gy+=(d-gy)*.3;curseur.style.transform=`translate3d(${(sx-9+gx).toFixed(1)}px,${(sy-18+gy).toFixed(1)}px,0)`}}
addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;mx=e.clientX;my=e.clientY;if(!souris){souris=true;sx=mx;sy=my;corps.add('souris');dit()}corps.remove('dehors');regarde(e.target);bouge()},{passive:true});
// ce qu'il y a sous le curseur ; relu de temps en temps, la page peut bouger sans la souris
function regarde(x){const q=s=>x&&x.closest&&x.closest(s);dessus=q('#place')?2:q('button,a,#temps,#volume')?1:0;corps.toggle('surblanc',!!q('.cadre,#sortir'))}
html.addEventListener('pointerleave',()=>corps.add('dehors'));
dit();requestAnimationFrame(tour);
PASSAGE.entree(()=>T.slice(0,3).every(v=>v.img.complete),()=>{const q=souris&&document.elementFromPoint(mx,my)?.closest?.('.tuile');if(q&&!vif)choisis(T.find(v=>v.a==q))});
// le lecteur se prepare une fois la page en place : le premier survol n'attend pas
const prepare=()=>{if(!cadre)installe(T[0].id)};if(document.readyState=='complete')setTimeout(prepare,700);else addEventListener('load',()=>setTimeout(prepare,700));
if(location.hostname=='localhost')self.__p={T,E,ouvre,choisis,get vif(){return vif},get grand(){return grand},get muet(){return muetVoulu},get hote(){return hote},get veut(){return veutJouer}};
}

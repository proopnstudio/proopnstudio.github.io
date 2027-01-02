'use strict';
// la transition du site : cinq barres sur fond noir, qui s'ouvrent sur la page. En sortant, le meme geste a l'envers.
self.PASSAGE=(()=>{
const R=document.documentElement,net='cubic-bezier(.75,0,.1,1)',rythme=[7.1,10.3,8.2,12.7,9.4],cl=x=>x<0?0:x>1?1:x,doux=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const garde=(k,v)=>{try{if(v===undefined){const x=sessionStorage[k];sessionStorage.removeItem(k);return x}sessionStorage[k]=v}catch(_){}};
// place les six panneaux et les cinq lignes selon la taille de l'ecran
function mesure(e){const W=innerWidth,H=innerHeight,P=[...e.querySelectorAll('b')],L=[...e.querySelectorAll('i')],X=L.map((_,k)=>(k+.5)/5*W),B=[0,...X,W],pas=W<700?13:16;
 P.forEach((p,j)=>{p.style.left=Math.floor(B[j])+'px';p.style.width=Math.ceil(B[j+1]-Math.floor(B[j]))+1+'px';p.style.transformOrigin=(j==0?0:j==5?100:50)+'% 50%'});
 return{H,P,L,haut:W<700?62:84,petit:(i,v)=>`translate3d(${W/2+(i-2)*pas}px,0,0) scaleY(${v/H})`,grand:i=>`translate3d(${X[i]}px,0,0) scaleY(1)`}}
async function ouvre(e,m,h){if(doux()){e.remove();return}
 await Promise.all(m.L.map((l,i)=>l.animate([{transform:m.petit(i,h[i])},{transform:m.grand(i)}],{duration:430,delay:Math.abs(i-2)*28,easing:net,fill:'both'}).finished));
 m.L.forEach(l=>l.animate([{opacity:1},{opacity:0}],{duration:240,delay:120,fill:'both'}));
 await Promise.all(m.P.map((p,j)=>p.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:560,delay:j==0||j==5?40:0,easing:net,fill:'both'}).finished));e.remove()}
// a l'arrivee : une fois par visite, et a chaque passage entre l'accueil et les projets. Jamais plus d'une seconde d'attente
function entree(pret,fin){const e=document.getElementById('entree'),passage=garde('passage');if(!e||R.className!='js'){if(e)e.remove();return}
 const m=mesure(e),t0=performance.now(),mini=passage?.4:.8;let polices=false,vite=false;document.fonts.ready.then(()=>polices=true);e.addEventListener('pointerdown',()=>vite=true);
 const bat=ms=>{const t=(ms-t0)/1000,u=cl((t-.08)/.6),k=u*u*(3-2*u),h=m.L.map((l,i)=>{const v=5+(m.haut-5)*k*(.22+.78*Math.abs(Math.sin(t*rythme[i]*.62+i*1.7)));l.style.opacity=1;l.style.transform=m.petit(i,v);return v});
  if((pret()&&polices&&t>mini)||t>1.1||(vite&&t>.2)){garde('vu',1);ouvre(e,m,h).then(fin)}else requestAnimationFrame(bat)};
 requestAnimationFrame(bat)}
let parti=null;
async function sortie(url){if(parti)return;garde('passage',1);dispatchEvent(new Event('depart'));if(doux()){location.href=url;return}
 fetch(url).catch(()=>{});R.className='js';const e=parti=document.createElement('div');e.id='entree';e.setAttribute('aria-hidden','true');for(const t of 'bbbbbbiiiii')e.append(document.createElement(t));
 const m=mesure(e);m.P.forEach(p=>p.style.transform='scaleX(0)');document.body.append(e);setTimeout(()=>{if(parti==e){e.remove();parti=null}},6500);
 m.L.forEach((l,i)=>l.animate([{opacity:0,transform:m.grand(i)},{opacity:1,transform:m.grand(i)}],{duration:200,fill:'both'}));
 await Promise.all(m.P.map(p=>p.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:500,easing:net,fill:'both'}).finished));
 await Promise.all(m.L.map((l,i)=>l.animate([{opacity:1,transform:m.grand(i)},{opacity:1,transform:m.petit(i,5)}],{duration:400,delay:(2-Math.abs(i-2))*28,easing:net,fill:'both'}).finished));
 location.href=url}
// bouton retour du navigateur : la page ressort de sa memoire telle quelle, on la rouvre
addEventListener('pageshow',ev=>{if(!ev.persisted||!parti)return;const e=parti;parti=null;garde('passage');dispatchEvent(new Event('revenu'));ouvre(e,mesure(e),[5,5,5,5,5])});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[data-passage]');if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();sortie(a.href)});
return{entree,sortie}})();

const sites=[
  {name:"Mazda MX5",plate:"MAZDA MX5",owner:"@gramabence",desc:"Autós projekt, külön weboldalon.",url:"https://gramabence.github.io/Kocsim/",tags:["Mazda MX-5","GitHub Pages"]},
  {name:"Porsche 911 GT3 RS",plate:"911 GT3RS",owner:"@kovacseduard",desc:"A Porsche 911 GT3 RS bemutatója.",url:"https://kovacseduard.github.io/porsche911GT3RS/",tags:["Porsche","GitHub Pages"]},
  {name:"G63",plate:"G63",owner:"@bbjazmin",desc:"Autós projekt, külön weboldalon.",url:"https://bbjazmin.github.io/bbj_G63/",tags:["G63","GitHub Pages"]},
  {name:"Mercedes-AMG GT",plate:"AMG GT",owner:"@milanminyonka",desc:"Autós projekt, külön weboldalon.",url:"https://milanminyonka.github.io/kocsi/",tags:["Mercedes-AMG GT","GitHub Pages"]}
];
const $=s=>document.querySelector(s);
const grid=$("#grid"),needle=$("#needle"),kmh=$("#kmh"),car=$("#car");
const state={q:"",f:"all"};
let revving=false,scrollP=0;

(function build(){
  const sp=$("#speed");
  for(let i=0;i<16;i++){
    const l=document.createElement("i");
    l.style.top=(4+Math.random()*58)+"%";
    l.style.width=(80+Math.random()*220)+"px";
    l.style.animationDuration=(0.7+Math.random()*1.6)+"s";
    l.style.animationDelay=(-Math.random()*2)+"s";
    sp.appendChild(l);
  }
  const t=$("#ticks");
  const pol=(r,a)=>[r*Math.sin(a*Math.PI/180),-r*Math.cos(a*Math.PI/180)];
  let h="";
  for(let i=0;i<=8;i++){
    const a=-120+i*30,[x1,y1]=pol(92,a),[x2,y2]=pol(103,a),[tx,ty]=pol(76,a);
    h+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i>=6?"#ff3b47":"#d8deea"}" stroke-width="3"/>`;
    h+=`<text x="${tx}" y="${ty+4}" text-anchor="middle" fill="#d8deea" font-family="Racing Sans One" font-size="13">${i}</text>`;
  }
  for(let a=-120;a<=120;a+=6){
    if(a%30===0)continue;
    const [x1,y1]=pol(97,a),[x2,y2]=pol(103,a);
    h+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7d889f" stroke-width="1.5"/>`;
  }
  const [rx1,ry1]=pol(98,60),[rx2,ry2]=pol(98,120);
  h+=`<path d="M${rx1} ${ry1} A98 98 0 0 1 ${rx2} ${ry2}" fill="none" stroke="#ff3b47" stroke-width="4" opacity=".8"/>`;
  t.innerHTML=h;
  const names=["KOCSIM","PORSCHE 911 GT3 RS","GARÁZS","ZÖLD HULLÁM","FORDULATSZÁM","PÁLYA"];
  const row=names.map(n=>`<span>${n}</span><span>&#9873;</span>`).join("");
  $("#tick").innerHTML=row+row+row+row;
})();

function setNeedle(p){
  p=Math.max(0,Math.min(1,p));
  needle.style.transform=`rotate(${-120+240*p}deg)`;
  kmh.textContent=Math.round(p*320);
}
function base(){return .1+scrollP*.75}
setInterval(()=>{if(!revving)setNeedle(base()+(Math.random()-.5)*.035)},150);
setNeedle(.1);

function rev(after){
  if(revving)return;
  revving=true;
  car.classList.add("rev");
  setNeedle(1);
  setTimeout(()=>{setNeedle(base());car.classList.remove("rev")},950);
  setTimeout(()=>{revving=false;if(after)after()},1250);
}

function toast(msg){
  const t=$("#toast");
  t.textContent=msg;
  t.classList.add("show");
  clearTimeout(toast.id);
  toast.id=setTimeout(()=>t.classList.remove("show"),2200);
}

function render(){
  const q=state.q.trim().toLowerCase();
  const list=sites.map((s,i)=>({s,i})).filter(({s})=>{
    const okF=state.f==="all"||(state.f==="live"&&s.url)||(state.f==="soon"&&!s.url);
    const hay=(s.name+" "+s.owner+" "+s.tags.join(" ")+" "+s.plate).toLowerCase();
    return okF&&hay.includes(q);
  });
  if(!list.length){
    grid.innerHTML=`<div class="empty"><p>Nincs ilyen parkolóhely.</p><button class="btn alt" id="clear" type="button">Szűrők törlése</button></div>`;
    return;
  }
  grid.innerHTML=list.map(({s,i},n)=>{
    const tags=s.tags.map(t=>`<li>${t}</li>`).join("");
    const plate=`<div class="plate"><i>H</i><b>${s.plate}</b></div>`;
    const delay=`style="animation-delay:${n*130}ms"`;
    if(s.url){
      return `<article class="bay live" ${delay}>${plate}<h3>${s.name}</h3><p>${s.desc} ${s.owner}</p><ul class="tags">${tags}</ul><div class="acts"><a class="go" href="${s.url}" target="_blank" rel="noopener">Megnyitás</a><button class="more" data-i="${i}" type="button">Részletek</button></div></article>`;
    }
    return `<article class="bay soon" ${delay}>${plate}<h3>${s.name}</h3><p>${s.desc}</p><ul class="tags">${tags}</ul><span class="wait">Hamarosan elérhető</span></article>`;
  }).join("");
}

grid.addEventListener("click",e=>{
  const more=e.target.closest(".more");
  if(more){openModal(+more.dataset.i);return;}
  const soon=e.target.closest(".bay.soon");
  if(soon){
    soon.classList.remove("nope");
    void soon.offsetWidth;
    soon.classList.add("nope");
    toast("Ez az oldal még készül.");
  }
});

grid.addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse")return;
  const b=e.target.closest(".bay.live");
  if(!b)return;
  const r=b.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  b.style.setProperty("--ry",(x*10)+"deg");
  b.style.setProperty("--rx",(-y*10)+"deg");
});
grid.addEventListener("pointerout",e=>{
  const b=e.target.closest(".bay");
  if(b){b.style.setProperty("--rx","0deg");b.style.setProperty("--ry","0deg");}
});

const modal=$("#modal");
let lastFocus=null;
function openModal(i){
  const s=sites[i];
  lastFocus=document.activeElement;
  $("#mp").textContent=s.plate;
  $("#mt").textContent=s.name;
  $("#md").textContent=s.desc+" "+s.owner;
  $("#mu").textContent=s.url;
  $("#mo").href=s.url;
  $("#mc").onclick=async()=>{
    try{await navigator.clipboard.writeText(s.url);toast("Link a vágólapon.");}
    catch(err){toast("A másolás nem sikerült, jelöld ki a linket.");}
  };
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  $("#mx").focus();
}
function closeModal(){
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
  if(lastFocus)lastFocus.focus();
}
$("#mx").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeModal();});

$("#start").addEventListener("click",()=>rev(()=>$("#garazs").scrollIntoView({behavior:"smooth"})));
$("#top").addEventListener("click",()=>{
  window.scrollTo({top:0,behavior:"smooth"});
  rev();
});

let ticking=false;
function onScroll(){
  const max=document.documentElement.scrollHeight-innerHeight;
  scrollP=max>0?scrollY/max:0;
  $("#bar").style.width=(scrollP*100)+"%";
  $("#top").classList.toggle("show",scrollY>420);
  if(!revving)setNeedle(base());
  ticking=false;
}
addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});

render();
onScroll();

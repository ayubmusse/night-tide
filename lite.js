const $=s=>document.querySelector(s),c=$('canvas'),menu=$('main'),go=$('#go'),pad=$('#pad'),pause=$('#pause'),sound=$('#sound'),pi=Math.PI,S=Math.sin,C=Math.cos,clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
let state='menu',z=0,x=0,v=0,dx=0,time=0,boost=0,flash=0,hit=0,ai=[],keys={},rank=5,record=0,finish=12000,view=0

function reset(){z=x=v=dx=time=boost=flash=hit=0;rank=5;ai=[-4.3,1.6,-1.7,4.4].map((p,i)=>({x:p,z:9+i*6,s:0,pace:0,i:i+1,p}));keys={}}
reset()
const path=t=>32*S(t/100)+18*S(t/68)+60*S(t/190),slope=t=>.32*C(t/100)+18/68*C(t/68)+60/190*C(t/190)
function gate(i){
 if(day){let a=Math.imul(day+i*65537,1597334677);a=Math.imul(a^(a>>>13),2246822519);return [-4,0,4][(a>>>0)%3]}
 return [-4,0,4,0,4,-4,0][i%7]}
function clock(t){let n=Math.round(t*100);return Math.floor(n/6000)+':'+((n%6000)/100).toFixed(2).padStart(5,'0')}
function step(dt){
if(state!=='race')return
time+=dt;boost=Math.max(0,boost-dt);flash=Math.max(0,flash-dt);hit=Math.max(0,hit-dt)
let gas=auto||gasID!==null||keys.ArrowUp||keys.w,brake=keys.ArrowDown||keys.s||brakeID!==null,dir=direction()
v=clamp(v+dt*(brake?-34:boost?30:gas?(v>ride.top?-18:ride.acc-v*.215):-7),0,boost?74:Math.max(v,ride.top))
if(!dir||dir*dx<0)dx=0
let target=dir*Math.min(ride.grip,1+v*.74)
dx+=(target-dx)*(1-Math.exp(-dt*(dir?40:65)))
x+=dt*(dx-(slope(z+5)-slope(z-5))*.019*v*v)
if(Math.abs(x)>6.1){x=Math.sign(x)*6.1;v=Math.min(v,Math.max(27,v-28*dt));dx=0;hit=.1}
let prev=z;z+=v*dt
let i=Math.floor(z/180)
maxSpeed=Math.max(maxSpeed,v);if(i>Math.floor(prev/180))cross(i)
for(let a of ai){
const attack=(time+3.1*a.i)%13<2.8
const kick=a.z>finish-1000?2.4:0
const pace=a.pace+2.2*S(.46*time+a.i)+(attack?4:0)+kick
a.s=Math.min(74,pace,a.s+dt*(attack?21:15))
a.z+=dt*a.s
a.x=a.p+.63*S(a.z/55+a.i)
if(Math.abs(a.z-z)<4&&Math.abs(a.x-x)<2&&a.z>z&&v>a.s){v=a.s*.86;boost=0;hit=.32;dx=x<a.x?-6:6}}
rank=1+ai.filter(a=>a.z>z).length
if(z>=finish){time-=(z-finish)/Math.max(v,.01);z=finish;results()}}
const garage=[
 {name:'Lusso 8',color:0xf9af0b,top:61,acc:17,grip:11.2,tag:'V8   /   GIALLO'},
 {name:'Bianca GT',color:0xeeeef1,top:60,acc:18,grip:10.8,tag:'V12   /   PERLA'},
 {name:'Notte S',color:0x1851b4,top:58,acc:18.5,grip:13,tag:'V6   /   AZZURRO'},
 {name:'Fiamma 12',color:0xeb0915,top:66,acc:17.2,grip:12,tag:'V12   /   ROSSO'},
 {name:'Veloce R',color:0x930723,top:64,acc:20.3,grip:12.7,tag:'V8   /   RUBINO'}
]
let selected=0,ride,analog=0,steerID=null,brakeID=null,gasID=null,lastSide=0,origin=0,radius=1,track=1
const stick=$('#stick'),thumb=$('#thumb'),brakeButton=$('#brake'),toggle=$('#auto')
try{selected=clamp(parseInt(localStorage.amCar)||0,0,garage.length-1)}catch{}
function choose(delta){
 if(state==='paused'||(delta&&targetMs))return
 selected=(selected+delta+garage.length)%garage.length
 ride=garage[selected]
 $('#hero').src='show'+selected+'.png';$('#hero').alt=ride.name
 $('#model').textContent=ride.name
 $('#tag').textContent='0'+(selected+1)+' / 05　 '+ride.tag
 $('#spec').textContent=Math.round(ride.top*3.6)+' km/h　·　'+['Lätt coupé','Gran turismo','Smidig styrning','Högst toppfart','Snabbast start'][selected]
 try{localStorage.amCar=selected}catch{}
}
try{if(!localStorage.amRiviera){selected=3;localStorage.amRiviera='1'}}catch{selected=3}
choose(0)
$('#prev').onclick=()=>choose(-1);$('#next').onclick=()=>choose(1)
const dayKey=()=>Number(new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).replace(/-/g,''))
const query=new URLSearchParams(location.search)
const invite=/^#ntquick-(\d{8}|0)-([0-4])-(\d{4,7})$/.exec(location.hash)
let targetMs=invite?Number(invite[3]):0
let day=invite?+invite[1]:dayKey(),short=11000,hits=0,streak=0,chain=0,maxSpeed=0,medal='',perfect=0,pb=0,runKey='',poster=null
let stats={races:0,wins:0,gates:0,bests:{},days:[]}
try{let raw=JSON.parse(localStorage.getItem('nt-riviera-v2'));if(raw&&raw.bests&&Array.isArray(raw.days))stats=raw}catch{}
const promo=query.get('demo')==='1'?'SPONSORDEMO   /   AM 98':''
const isPages=location.hostname==='ayubmusse.github.io'
function routeName(){return day?'Sprint  •  '+String(day).slice(6)+'/'+String(day).slice(4,6):'Grand Prix'}
function routeUI(){
 finish=day?short:12000
 $('#prev').disabled=$('#next').disabled=!!targetMs
 $('#daily').setAttribute('aria-pressed',String(!!day))
 $('#long').setAttribute('aria-pressed',String(!day))
 $('#route').textContent=targetMs?'Slå '+clock(targetMs/1000):day?'Dagens sprint   /   11 km':'Costa Lucia   /   12 km'
 let best=stats.bests['quick11-12-'+day]||(!day?record:0)
 $('#summary').textContent=(best?'Bäst '+clock(best)+'   ·   ':'')+stats.wins+' vinster'
 $('#desc').textContent=promo?'SPONSORDEMO  /  AM 98':'Dra för att styra • Träffa portens mitt för extra turbo'
}
function selectRoute(d){
 day=d;targetMs=0
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 routeUI()
}
$('#daily').onclick=()=>selectRoute(dayKey())
$('#long').onclick=()=>selectRoute(0)
function begin(){
 if(!targetMs&&day)day=dayKey()
 finish=day?short:12000;runKey='quick11-12-'+day
 hits=streak=chain=maxSpeed=perfect=0
 pb=stats.bests[runKey]||(!day?record:0)
 $('#end').hidden=true;$('#prompt').hidden=false
 $('#prompt').textContent=targetMs?'MÅLTID  '+clock(targetMs/1000):'TRÄFFA MITTEN   +   TURBO'
 $('#burst').hidden=false
 ai.forEach((a,i)=>{
   a.pace=[57,61,64.5,67.5][i]+(day?0:.8)
   a.z+=i*2
 })
}
function cross(i){
 if(i*180>=finish)return
 const gap=Math.abs(x-gate(i)),bull=gap<.66
 if(gap<1.85){
 hits++;streak++;chain=Math.max(chain,streak)
 if(bull)perfect++
 boost=bull?2.8:1.55;flash=.72
 $('#prompt').textContent=(bull?'PERFEKT':'TURBO')+'   ×'+streak
 }else{streak=0;flash=.45;$('#prompt').textContent='MISSAD PORT'}
}
function pulse(){
 const hint=$('#prompt')
 if(state!=='race'){hint.hidden=$('#burst').hidden=true;return}
 $('#burst').style.opacity=hit>.12?'.3':boost>0?'.86':'0'
 let next=(Math.floor(z/180)+1)*180
 const left=finish-z
 const distance=left>=1000?(Math.ceil(left/100)/10).toFixed(1).replace('.',',')+' KM':Math.ceil(left)+' M'
 if(time<1.6||flash>0)return
 let diff=gate(next/180)-x
 let msg=next>=finish?'MÅL   '+Math.ceil(finish-z)+' M':(diff<-1?'◀ ':diff>1?'▶ ':'◆ ')+Math.ceil(next-z)+' M  ·  '+distance+' KVAR'
 if(hint.textContent!==msg)hint.textContent=msg
}
function results(){
 radio98.stop();state='done';clearInput();pause.hidden=pad.hidden=menu.hidden=$('#hud').hidden=$('#mode').hidden=true
 pulse()
 const best=!pb||time<pb
 if(best)stats.bests[runKey]=time
 if(!day)record=stats.bests[runKey]
 stats.races++;stats.wins+=Number(rank===1);stats.gates+=hits
 if(day&&!stats.days.includes(day))stats.days.push(day)
 try{localStorage.setItem('nt-riviera-v2',JSON.stringify(stats))}catch{}
 medal=rank===1&&perfect>=3?'GULD':rank<=2?'SILVER':'BRONS'
 $('#end').hidden=false
 $('#event').textContent=routeName()+'   /   '+ride.name
 $('#headline').textContent=targetMs?(Math.round(time*1000)<targetMs?'Du slog tiden!':'Försök igen'):rank===1?'Seger!':'Plats '+rank+' av 5'
 $('#resultTime').textContent=clock(time)
 $('#personal').textContent=(best?'Nytt rekord':'Rekord '+clock(pb))+'   ·   '+medal
 $('#figures').textContent=hits+' portar   ·   '+perfect+' perfekta   ·   '+Math.round(maxSpeed*3.6)+' km/h'
 $('#tally').textContent='Bästa svit '+chain+'   /   '+stats.races+' lopp   /   '+stats.wins+' vinster   /   '+stats.days.length+' sprintdagar'
 $('#sponsor').textContent=promo
 $('#shareText').textContent=''
 $('#copy').hidden=!isPages
 $('#share').disabled=true;poster=null
 buildCard(++cardNo)
}
let cardNo=0
async function buildCard(no){
 const art=document.createElement('canvas');art.width=1080;art.height=1920
 const pen=art.getContext('2d')
 function words(str,y,size,col='#fff'){pen.fillStyle=col;pen.textAlign='center';pen.font='italic 900 '+size+'px Arial';pen.fillText(str,540,y,975)}
 function loadArt(source){let pic=new Image();pic.src=source;return pic.decode().then(()=>pic).catch(()=>null)}
 const [sky,car]=await Promise.all([loadArt('riviera.png'),loadArt('show'+selected+'.png')])
 if(no!==cardNo)return
 pen.fillStyle='#0a111f';pen.fillRect(0,0,1080,1920)
 if(sky)pen.drawImage(sky,-760,0,2220,1480)
 let shade=pen.createLinearGradient(0,0,0,1450)
 shade.addColorStop(0,'#04050add');shade.addColorStop(.51,'#090d1b33');shade.addColorStop(.94,'#0a111f')
 pen.fillStyle=shade;pen.fillRect(0,0,1080,1480)
 words('NIGHT TIDE',178,105,'#ffdea4');words(routeName().toUpperCase(),263,42)
 words(clock(time),553,198);words('PLATS '+rank+' / 5    •    '+medal,644,50,'#ffe7b6')
 if(car)pen.drawImage(car,-52,843,1184,592)
 words(ride.name,1464,72);words(hits+' portar    /    '+perfect+' perfekta    /    '+Math.round(maxSpeed*3.6)+' km/h',1559,37)
 words('SLÅ MIN TID',1746,86,'#72ffde');words(promo||'COSTA LUCIA    •    AM 98',1840,34)
 art.toBlob(blob=>{if(no===cardNo&&blob){poster=blob;$('#share').disabled=false}},'image/png')
}
$('#share').onclick=async()=>{
 if(!poster)return
 let file=new File([poster],'Night-Tide.png',{type:'image/png'})
 if(navigator.canShare?.({files:[file]})){
 try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
 let anchor=document.createElement('a');anchor.download=file.name;anchor.href=URL.createObjectURL(file);anchor.click()
 setTimeout(()=>URL.revokeObjectURL(anchor.href),60000)
 $('#shareText').textContent='Resultatbilden är klar att spara.'
}
$('#copy').onclick=async()=>{
 const url=new URL('./',location.href);url.hash='ntquick-'+day+'-'+selected+'-'+Math.round(time*1000)
 try{await navigator.clipboard.writeText(url.href);$('#shareText').textContent='Utmaningslänk kopierad'}catch{$('#shareText').textContent=url.href}
}
$('#again').onclick=()=>{state='menu';start()}
$('#home').onclick=()=>{$('#end').hidden=true;$('#back').onclick()}
if(invite){selected=+invite[2];choose(0)}
routeUI()

let auto=true
function feedback(){
 let amount=direction()
 thumb.style.transform='translateX(calc(-50% + '+(amount*track)+'px))'
 brakeButton.classList.toggle('down',brakeID!==null||!!keys.ArrowDown)
 toggle.classList.toggle('down',gasID!==null)
}
function direction(){
 if(steerID!==null)return analog
 let r=keys.ArrowRight||keys.d,l=keys.ArrowLeft||keys.a
 return r&&l?lastSide:r?1:l?-1:0
}
function clearInput(){steerID=brakeID=gasID=null;analog=0;keys={};dx=0;feedback()}
function show(title,description,button){
 clearInput();menu.hidden=false;pause.hidden=pad.hidden=true;$('#hud').hidden=true
 $('#route').textContent=title;$('#desc').textContent=description;go.textContent=button+'　→'
 $('#hero').src='show'+selected+'.png'
 $('#prev').disabled=$('#next').disabled=state==='paused'
 $('#mode').hidden=true
 if(state==='paused'){$('#prev').hidden=$('#next').hidden=true;$('#car').hidden=true;$('#back').hidden=false}
}
function start(){
 if(state==='race')return
 clearInput();last=performance.now();if(state!=='paused'){reset();begin()}
 $('#routes').hidden=$('#summary').hidden=true;radio98.run();state='race';menu.hidden=true;pad.hidden=pause.hidden=false
 $('#mode').hidden=auto;track=(stick.clientWidth-thumb.clientWidth)/2-6
}
function stop(){if(state==='race'){radio98.stop();state='paused';pulse();show('PAUS　 /　 COSTA LUCIA','Tryck på Fortsätt för att köra vidare.','FORTSÄTT')}}
$('#back').onclick=()=>{
 state='menu';reset();$('#routes').hidden=$('#summary').hidden=false;$('#back').hidden=true
 $('#prev').hidden=$('#next').hidden=$('#car').hidden=false
 show('COSTA LUCIA　 /　12 KM','Dra för att styra • Turkosa portar ger turbo','STARTA RACE');routeUI()
}
go.onclick=start;pause.onclick=stop;onblur=stop
function advance(t){
 let dt=Math.min(1,Math.max(0,t-last)*.001)
 last=Math.max(last,t)
 while(dt>0){step(Math.min(dt,.008));dt-=.008}
}
function steer(e){
 if(e.pointerId!==steerID)return
 advance(performance.now())
 if(state!=='race')return
 let p=clamp((e.clientX-origin)/radius,-1,1)
 analog=Math.sign(p)*Math.pow(Math.max(0,(Math.abs(p)-.045)/.955),1.25)
 feedback()
}
for(let node of [c,stick]){
 node.onpointerdown=e=>{
  if(state!=='race'||steerID!==null)return
  e.preventDefault();advance(performance.now());if(state!=='race')return
  node.setPointerCapture(e.pointerId);steerID=e.pointerId
  let bounds=stick.getBoundingClientRect()
  track=(bounds.width-thumb.offsetWidth)/2-6
  origin=node===stick?bounds.left+bounds.width/2:e.clientX
  radius=node===stick?track:clamp(innerWidth*.135,54,112)
  steer(e)
 }
 node.onpointermove=steer
 node.onpointerup=node.onpointercancel=node.onlostpointercapture=e=>{
  if(e.pointerId!==steerID)return
  advance(performance.now());analog=0;steerID=null;dx=0;feedback()
 }
}
brakeButton.onpointerdown=e=>{
 e.preventDefault();advance(performance.now());brakeButton.setPointerCapture(e.pointerId)
 brakeID=e.pointerId;boost=0;feedback()
}
brakeButton.onpointerup=brakeButton.onpointercancel=brakeButton.onlostpointercapture=e=>{
 if(e.pointerId===brakeID){advance(performance.now());brakeID=null;feedback()}
}
toggle.onpointerdown=e=>{
 if(auto)return
 toggle.setPointerCapture(e.pointerId);gasID=e.pointerId;feedback()
}
toggle.onpointercancel=toggle.onlostpointercapture=toggle.onpointerup=()=>{gasID=null;feedback()}
toggle.onclick=()=>{if(auto){auto=false;toggle.textContent='Gas';$('#mode').hidden=false}}
$('#mode').onclick=()=>{auto=true;toggle.textContent='Auto ✓';$('#mode').hidden=true}
onkeydown=e=>{
 if(e.repeat||((e.key==='Enter'||e.key===' ')&&e.target?.tagName==='BUTTON'))return
 let k=e.key.length===1?e.key.toLowerCase():e.key
 if(state==='done'){if(e.target?.tagName==='BUTTON')return;if(k==='Enter')$('#again').onclick();return}
 if(k==='p'||k==='Escape'){state==='paused'?start():stop();return}
 if(k==='r'){state='menu';start();return}
 if(state!=='race'){
  if(k==='Enter'||k===' '){e.preventDefault();start()}
  if(k==='ArrowLeft'||k==='ArrowRight')choose(k==='ArrowLeft'?-1:1)
  return
 }
 advance(performance.now())
 if(k==='ArrowLeft'||k==='a')lastSide=-1
 if(k==='ArrowRight'||k==='d')lastSide=1
 keys[k]=true;feedback()
}
onkeyup=e=>{advance(performance.now());keys[e.key.length===1?e.key.toLowerCase():e.key]=false;feedback()}
pad.oncontextmenu=e=>e.preventDefault()
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
let ac,osc,gain,enabled=false
sound.onclick=()=>{if(!ac){ac=new AudioContext();osc=ac.createOscillator();gain=ac.createGain();osc.type='triangle';osc.connect(gain);gain.connect(ac.destination);gain.gain.value=0;osc.start()}ac.resume();enabled=!enabled;sound.textContent=enabled?'Motor på':'Motor av';sound.blur()}
let g=c.getContext('2d')
let seed=98,R=()=> (seed=seed*16807%2147483647)/2147483647
function box(x,y,w,h,a){g.fillStyle=a;g.fillRect(x,y,w,h)}
function poly(a,...p){g.fillStyle=a;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function line(a,w,...p){g.strokeStyle=a;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function grad(y,h,...a){let f=g.createLinearGradient(0,y,0,y+h);a.forEach((v,i)=>f.addColorStop(i/(a.length-1),v));return f}
function glow(x,y,r,a){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,a);f.addColorStop(1,a.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,f)}
function label(t,x,y,size,color='#fff',align='center'){g.fillStyle=color;g.textAlign=align;g.font='italic 900 '+size+'px Arial';g.fillText(t,x,y)}
let W,H,F,Y,X,bg,skyline,coast
function resize(){
let d=Math.min(1.45,devicePixelRatio,Math.sqrt(850000/(innerWidth*innerHeight)));c.width=innerWidth*d;c.height=innerHeight*d;W=c.width;H=c.height;F=Math.min(H*1.12,W*.88);Y=H*(W<H?.51:.43);scenery()}
function cache(w,h,fn){let z=document.createElement('canvas');z.width=w;z.height=h;let old=g;g=z.getContext('2d');fn();g=old;return z}
function scenery(){
seed=981
bg=cache(W,H,()=>{
box(0,0,W,Y+1,grad(0,Y,'#191454','#643c91','#e45f98','#ff9869','#ffdb95'))
let x=W*.71,y=Y*.73,r=F*.091
glow(x,y,r*3.1,'#ffb446aa');g.save();g.beginPath();g.arc(x,y,r,0,7);g.clip();box(x-r,y-r,r*2,r*2,grad(y-r,r*2,'#fffbd6','#ffce7e'));g.restore()
for(let i=0;i<110;i++){let u=R()*W,v=R()*Y*.85;box(u,v,R()*W*.14,1+R()*3,'#ffbfd025')}
for(let i=0;i<110;i++)box(R()*W,R()*Y*.4,1.5,1.5,'#fff9')
box(0,Y,W,H-Y,grad(Y,H-Y,'#e88c96','#633c89','#1c1647'))
for(let i=0;i<1600;i++){let u=R()*W,v=R()**2*(H-Y);box(u,Y+v,1+R()*W*.044,1+v*.01,Math.abs(u-x)<R()*r*1.8?'#ffd88d88':'#281e644d')}
})
skyline=cache(W*2,H,()=>{
for(let l=0;l<3;l++)for(let x=0;x<2*W;){
let w=F*(.016+R()*.044),h=F*(.035+R()**2*.19)*(.65+.4*C((x/W-.8)*7))*(1-l*.12),y=Y-h
let a=['#a55787','#733f7e','#382963'][l]
box(x,y,w,h+1,a);box(x+w*.7,y,w*.3,h,'#301d523f');box(x+w*.2,y-w*.15,w*.5,w*.16,a)
if(R()<.4){box(x+w*.5,y-w*.6,2,w*.6,a);box(x+w*.5,y-w*.6,2,2,'#ff5499')}
for(let j=y+5;j<Y;j+=6)for(let k=x+3;k<x+w-3;k+=5)if(R()<.36)box(k,j,2,2,R()<.5?'#ffcd9499':'#feb7ff77')
if(l===2)for(let j=0;j<24;j++)box(x+R()*w,Y+R()*h*.5,w*R()*.5,2,'#33205c55')
x+=w+R()*5}
})}
function car(color){
return cache(640,320,()=>{
g.translate(320,0);g.scale(1.16,1.16)
let black='#090921',chrome='#b7b1da'
g.save();g.scale(1,.17);glow(0,1370,270,'#04021aff');glow(0,1340,215,color+'ab');g.restore()
for(let sign of [-1,1]){g.save();g.scale(sign,1)
box(119,163,58,79,'#070717')
poly(black,0,29,81,29,109,38,151,98,174,103,184,125,179,211,154,225,0,226)
poly(grad(30,190,'#ffb5ce',color,'#261748',color,'#190e32'),0,33,81,33,104,40,148,100,175,106,181,125,174,201,138,209,0,210)
poly(grad(38,63,'#181330','#563463','#16112d'),0,39,86,39,100,46,130,94,0,94)
for(let i=0;i<5;i++)line('#fb97cb44',1,0,53+i*8,99+i*5,53+i*8)
poly('#120e28',126,91,144,82,147,73,170,72,177,78,174,86,144,88,135,97)
line('#fba2c1',3,147,74,171,74)
poly('#fcabdd',0,96,132,94,174,106,142,102,0,100)
poly('#100c23',0,128,175,119,166,154,0,161)
poly('#341238',0,133,170,124,159,148,0,154)
g.shadowBlur=15;g.shadowColor='#ff0044'
line('#ff124b',9,0,145,151,136,161,130,62,136)
line('#ffe4ce',2.6,0,145,151,136,161,130,62,136);g.shadowBlur=0
poly('#0b0a1c',0,193,111,189,136,171,171,168,173,198,150,217,0,222)
line(color,4,0,219,147,215,173,201)
for(let i=0;i<3;i++)poly('#28223c',40+i*18,197,47+i*18,197,51+i*18,222,41+i*18,222)
for(let i of [118,141]){g.beginPath();g.arc(i,198,11,0,7);g.fillStyle=chrome;g.fill();g.beginPath();g.arc(i,198,8,0,7);g.fillStyle='#060416';g.fill()}
box(85,92,9,21,'#100d23');poly(black,0,82,168,78,168,88,0,94);line(color,3,0,82,168,78);box(164,74,6,19,black)
g.restore()}
box(-45,164,90,30,'#0e0d23');box(-40,166,80,25,'#ffdd9e');label('AM • 98',0,185,18,'#191634')
poly('#fff',-10,134,0,139,10,134,0,146)
})}
let cars=['#9960ff','#ff513e','#13dfd4','#ffaf23','#c8d3ff'].map(car)
let palm=cache(400,600,()=>{
seed=80;poly('#180f32',165,600,202,280,190,126,207,126,221,280,201,600)
for(let i=0;i<15;i++){
let a=i*2.4,r=120+R()*76,x=200,y=144
for(let j=1;j<=16;j++){let t=j/16,u=200+C(a)*r*t,v=144+S(a)*115*t-180*t*(1-t)+47*t*t
line('#170f30',6-t*5,x,y,u,v);for(let s of [-1,1])poly(i%3?'#1a1033':'#2e1645',x,y,u,v,u+(u-x)*1.5+s*19*(1-t),v+(28+R()*34)*(1-t**3));x=u;y=v}}
})
function tower(n){return cache(300,660,()=>{
box(20,35,270,625,grad(35,625,'#301e53','#120e2c'));box(10,45,70,615,'#191536')
for(let y=60;y<650;y+=13){box(20,y,265,10,'#0e1223');for(let x=22;x<286;x+=10)box(x,y,8,7,R()<.33?['#ffcc96','#fcadb5','#9acdfa'][n]+(R()<.4?'cc':'66'):'#41406466')
if(y%44===16)box(80,y+15,210,3,'#76538d')}
let a=['#ffb897','#ffeeac','#ffa267'][n];box(280,36,5,624,a);box(20,33,265,5,a);box(88,40,4,620,a)
box(120,390,180,90,'#14112e');label([promo?'AM 98':'LUCIA','PORTO','RIVA'][n],211,448,35,a)
})}
let towers=[0,1,2].map(tower)
resize();onresize=resize
let bgPhoto=new Image();bgPhoto.src='riviera.png'
const fleetPics=[0,1,2,3,4].map(n=>{let im=new Image();im.src='rear'+n+'.png';return im})
function paint(){
if(state!=='race')return
let lobby=state!=='race',portrait=W<H
X=W*(lobby&&!portrait?.64:.5)
let cam=(portrait?.224*H:.395*H)*6/F,base=path(z),angle=slope(z+7)
function point(d){let f=F/(6+d);return [X+(path(z+d)-base-angle*d-x)*f,Y+cam*f,f]}
if(bgPhoto.naturalWidth){
let w=Math.max(W*1.14,H*1.79),h=w/1.5
g.drawImage(bgPhoto,(W-w)*(.72+angle*.155),Y-h*.563,w,h)
}else g.drawImage(bg,0,0)
let road=grad(Y,H-Y,'#997265','#313038','#141722'),items=[]
function strip(a,b,l,r,color){poly(color,a[0]+a[2]*l,a[1],a[0]+a[2]*r,a[1],b[0]+b[2]*r,b[1],b[0]+b[2]*l,b[1])}
let a=point(360)
for(let j=Math.floor(z)+359;j>z-5.8;j--){
let d=j-z
if(j%20===0)items.push([d,'tree',j])
if(d>0&&j%2===0&&[640,2150,3800].some(o=>j%4800>=o&&j%4800<=o+176&&(j%4800-o)%22===0))items.push([d,'arch',j])
if(j%36===0&&j%710>490)items.push([d,'tower',j])
if(j%180===0&&j>0&&j<finish)items.push([d,'gate',j])
if(j===finish)items.push([d,'end',j])
if(d>120?j%12:d>55?j%5:d>22?j%2:0)continue
let b=point(d)
strip(a,b,-55,-7,'#312b2e');strip(a,b,-8.6,8.6,'#67506f');strip(a,b,-7.3,7.3,road)
if(d>-4&&d<180){
 const ax=a[0]+a[2]*8,bx=b[0]+b[2]*8
 poly('#28232b',ax,a[1],bx,b[1],bx,b[1]-b[2]*.32,ax,a[1]-a[2]*.32)
 line('#ffc483',Math.max(1,a[2]*.021),ax,a[1]-a[2]*.32,bx,b[1]-b[2]*.32)
 line('#231f29',Math.max(1,a[2]*.061),ax,a[1]-a[2]*.66,bx,b[1]-b[2]*.66)
 if(j%4===0)line('#26222a',Math.max(1,a[2]*.056),ax,a[1]-.3*a[2],ax,a[1]-.66*a[2])
}
if(j%2)strip(a,b,-7.3,7.3,'#b3a5ff07')
if(d<55){
 for(let side of [-1,1]){
 let off=side*(5.72+S(j*83)*.22),color=side<0?'#ffb16314':'#ffa26316'
 strip(a,b,off,off+.87,color)
 if(j%3)strip(a,b,off-.26,off+.14,color)
 }
}
for(let s of [-1,1]){
strip(a,b,s*6.86,s*7,'#ffd3b3');strip(a,b,s*7.35,s*7.66,j%8<4?'#c04a31':'#341a48')
if(j%10<4)strip(a,b,s*3.48,s*3.6,'#fff2dcaf')
strip(a,b,s*5.3,s*5.85,'#10082828')
if(j%20<12)strip(a,b,s*6.2,s*6.5,s>0?'#ffce9916':'#ff2a811c')}
strip(a,b,-.12,-.035,'#ffb878');strip(a,b,.035,.12,'#ffb878')
a=b}
for(let o of ai)if(o.z-z>-2&&o.z-z<340)items.push([o.z-z,'car',o])
items.push([0,'player'])
items.sort((a,b)=>b[0]-a[0])
for(let [d,type,n] of items){
let [u,y,f]=point(d);g.globalAlpha=clamp((360-d)/180,0,1)
if(type==='arch'){
 g.beginPath();g.moveTo(u-8.7*f,y);g.bezierCurveTo(u-9*f,y-14*f,u+9*f,y-14*f,u+8.7*f,y)
 g.lineWidth=f*.44;g.strokeStyle='#282630';g.stroke();g.lineWidth=f*.085;g.strokeStyle='#ffcb88';g.stroke()
}
if(type==='tower'){let h=10+(n/36*13)%14;g.drawImage(towers[n/36%3],u-(11+h*.45)*f,y-h*f,h*.45*f,h*f)
}
if(type==='tree')for(let s of [-1,1]){
let q=u+s*8.15*f
if(s<0||n%60===0)g.drawImage(palm,q-3.1*f,y-9*f,6.2*f,9*f)
box(q-.07*f,y-1.1*f,.14*f,1.1*f,'#110e2a');box(q-.09*f,y-f,.18*f,.35*f,'#ffdeaf')
if(n%40===0){let l=q-s*.45*f,k=y-5.6*f
line('#1a1835',.085*f,l,y,l,k,l-s*1.35*f,k-.4*f)
line('#ffeed7',.085*f,l-s*.6*f,k-.17*f,l-s*1.35*f,k-.4*f);glow(l-s*f,k-.3*f,1.2*f,'#ffab6099')}}
if(type==='gate'||type==='end'){
let end=type==='end',q=u+(end?0:gate(n/180))*f,r=(end?7.4:1.85)*f,h=(end?5:3.2)*f,col=end?'#ff5588':'#47ffee'
box(q-r,y-h,2*r,h,col+'19');line(col,.09*f,q-r,y,q-r,y-h,q+r,y-h,q+r,y)
for(let s of [-1,1])glow(q+s*r,y,.95*f,col+'aa')
box(q-r,y-h-.62*f,2*r,.62*f,'#171635');label(end?'MÅL':'» TURBO »',q,y-h-.13*f,.48*f,col)}
if(type==='car'||type==='player'){
let me=type==='player',w=f*(me?(portrait?3.29:2.76):2.86),q=u+(me?x:n.x)*f
g.save();g.translate(q,y);if(me)g.rotate(dx*.004)
if(me&&boost)for(let s of [-1,1]){glow(s*w*.235,-w*.077,w*.18,'#1cf8ffff');poly('#abffff',s*w*.21,-w*.09,s*w*.26,-w*.09,s*w*.24,w*(.03+Math.random()*.09))}
let pic=fleetPics[me?selected:(selected+n.i)%5]
if(pic.naturalWidth){
 g.save();g.scale(1,.21);glow(0,-w*.16,w*.51,'#02040ffd');g.restore()
 glow(0,-w*.016,w*.4,'#040511bf');g.drawImage(pic,-w*.65,-w*.805,w*1.3,w*.866);for(let s of [-1,1])glow(w*.24*s,-w*.232,w*.12,'#ff18265a')}
else g.drawImage(cars[me?0:n.i],-w/2,-w*.433,w,w*.5);g.restore()}
}
g.globalAlpha=1
if(!lobby){
let U=clamp(W/1100,.73,1.65),m=.035*W
if(hit)box(0,0,W,H,'#ff356327')
box(0,0,W,H*.24,grad(0,H*.24,'#0e0928b9','#10092500'))
label(rank+' / 5',m,H*.09,34*U,'white','left');label('PLATS',m,H*.09+19*U,13*U,'#72fff1','left')
let cx=W*(portrait?.42:.5),r=W*(portrait?.105:.16)
label(clock(time),cx,H*.085,22*U);box(cx-r,H*.11,2*r,4*U,'#ffffff50');box(cx-r,H*.11,2*r*z/finish,4*U,'#67ffeb')
box(W/2-68*U,H*(portrait?.804:.951)-26*U,136*U,34*U,'#100d29db');label(Math.round(v*3.6)+' KM/H',W/2,H*(portrait?.804:.951),24*U,boost?'#66fff0':'white')
if(boost){label('TURBO',W/2,Y*.72,25*U,'#69fffd');box(W/2-60*U,Y*.72+9,120*U*boost/2.6,4,'cyan')}
}}
let last=0
function frame(t){advance(t);pulse()
if(ac){osc.frequency.value=43+v*1.4+(v%18)*3;gain.gain.setTargetAtTime(enabled&&state==='race'?.065:0,ac.currentTime,.04)}
paint();requestAnimationFrame(frame)}requestAnimationFrame(frame)

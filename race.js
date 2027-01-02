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
const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,480)
let renderer
try{renderer=new T.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'})}catch(e){location.replace('classic.html'+location.search+location.hash);throw e}
let seed=98,rand=()=> (seed=seed*16807%2147483647)/2147483647
function tex(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function fill(g,color,...p){g.fillStyle=color;g.fillRect(...p)}
function gradient(g,h,...colors){let a=g.createLinearGradient(0,0,0,h);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
function haze(g,x,y,r,col){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');fill(g,a,x-r,y-r,r*2,r*2)}
const sky=new T.TextureLoader().load('riviera.png')
sky.colorSpace=T.SRGBColorSpace
scene.background=sky;scene.fog=new T.FogExp2(0x886464,.0068)
const env=tex(1024,512,(g,w,h)=>{
fill(g,gradient(g,h,'#8ebaff','#506bad','#ffc9b4','#17162d','#362745'),0,0,w,h)
for(let i=0;i<90;i++){let x=rand()*w,y=100+rand()*145;fill(g,'#141632',x,y,rand()*55,300-y);fill(g,i%2?'#ff5876':'#91ecff',x,y,3,300-y)}
fill(g,'#fff',0,90,w,18);fill(g,'#fff2dc',640,125,155,85)})
env.mapping=T.EquirectangularReflectionMapping
sky.onUpdate=()=>{if(!sky.image||sky.userData.done)return;sky.userData.done=true
const a=env.image.getContext('2d')
a.drawImage(sky.image,0,0,1024,512);env.needsUpdate=true}
const basic=(c,p={})=>new T.MeshBasicMaterial({color:c,...p}),paint=(c,k=.42)=>new T.MeshPhongMaterial({color:c,envMap:env,combine:T.MixOperation,reflectivity:k,shininess:80,specular:0x8888aa,side:T.DoubleSide})
scene.add(new T.HemisphereLight(0xfff1ff,0x4f597c,1.68))
const sun=new T.DirectionalLight(0xffdecd,1.94);sun.position.set(6,7,3);scene.add(sun)
let cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
function add(parent,geo,mat,x=0,y=0,z=0){let m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m}
function box(p,m,x,y,z,w,h,d){let o=add(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
function card(p,m,x,y,z,w,h){let o=add(p,plane,m,x,y,z);o.scale.set(w,h,1);return o}
function decal(t){return basic(0xffffff,{map:t,transparent:true,depthWrite:false,side:T.DoubleSide})}
function sign(s,color,bg='#080b19'){return basic(0xffffff,{map:tex(512,128,g=>{fill(g,bg,0,0,512,128);g.fillStyle=color;g.font='italic 900 88px Arial';g.textAlign='center';g.fillText(s,256,98,480)})})}
const black=basic(0x080916),trim=paint(0x10111a,.15),glass=paint(0x070b1f,.31),metal=paint(0x9398b0,.5),led=basic(0xff2642),hot=basic(0xffc1a8),mint=basic(0x56ffe4),white=basic(0xffe6c6)
const blur=(color)=>decal(tex(128,128,g=>haze(g,64,64,64,color)))
const red=blur('#ff1425ee'),shadow=blur('#02010cff'),light=blur('#ffc97bcd'),blue=blur('#30faff')
for(let m of [red,light,blue])m.blending=T.AdditiveBlending
function flat(p,m,x,y,z,w,d){let a=card(p,m,x,y,z,w,d);a.rotation.x=-pi/2;return a}
function makeCar(color,hero,type){
 const p=new T.Group();scene.add(p)
 const coat=paint(color,.205),carbon=paint(0x090c15,.13),alloy=paint(type===4?0xdbaf6b:0xbdbfc5,.52),lamp=basic(0xe5faff)
 const gt=type===1,track=type===4,redcar=type===3,H=[1.208,1.303,1.165,1.213,1.172][type],offset=[-.11,.28,-.175,0,-.082][type]
 const curve=pts=>new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
 function pipe(m,r,pts){add(p,new T.TubeGeometry(curve(pts),Math.max(6,pts.length*3),r,6,false),m)}
 function surface(rows,m,across=12,along=30){
 let lines=rows.map(r=>curve(r)),verts=[],idx=[],N=across+1
 for(let j=0;j<=across;j++){
 const profile=new T.CatmullRomCurve3(lines.map(line=>line.getPoint(j/across)))
 for(let i=0;i<=along;i++){let q=profile.getPoint(i/along);verts.push(q.x,q.y,q.z)
 if(i&&j){let k=j*(along+1)+i,l=k-along-1;idx.push(l-1,l,k,l-1,k,k-1)}}
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();add(p,geo,m)
 }
 function oval(m,x,y,z,w,h,d){
 const o=add(p,new T.SphereGeometry(1,24,12),m,x,y,z);o.scale.set(w,h,d);return o
 }
 function ring(m,x,y,z,r,th){return add(p,new T.TorusGeometry(r,th,7,36),m,x,y,z)}
 // The shoulder line swells around both axles and narrows below the side glass.
 const body=[[-2.45,.746,.418,.476],[-2.342,.925,.48,.573],[-2.12,.997,.527,.677],[-1.88,1.028,.565,.772],[-1.455,1.056,.636,.847],[-1.13,1.021,.705,.794],[-.85,.981,.752,.741],[-.36,.951,.735,.716],[.19,.942,.7,.752],[.68,1.023,.733,.853],[1.079,1.093,.781,.927],[1.426,1.111,.822,.959],[1.774,1.085,.836,.924],[2.074,1.038,.851,.871],[2.243,.956,.861,.825],[2.286,.88,.84,.789]]
 const mid=gt?.087:track?-.035:0
 for(let row of body){if(row[0]>.77){row[2]+=mid*.6;row[3]+=mid*.42}}
 const canopy=[[-1.264,.695,.74,.772],[-1.06,.752,.724,.884],[-.617,.746,.71,H-.096],[-.292,.718,.715,H-.009],[.136,.707,.719,H],[.449,.69,.74,H-.026],[.873,.668,.735,H-.135],[1.467,.591,.792,.876]]
 surface(canopy.map(([z,w,b,t])=>[[-w,b,z+offset],[-w*.94,b+(t-b)*.47,z+offset],[-w*.826,t-.045,z+offset],[0,t,z+offset],[w*.826,t-.045,z+offset],[w*.94,b+(t-b)*.47,z+offset],[w,b,z+offset]]),glass,26,34)
 surface(canopy.slice(3,6).map(([z,w,b,t])=>[[-w*.851,t-.041,z+offset],[-w*.62,t-.008,z+offset],[0,t+.014,z+offset],[w*.62,t-.008,z+offset],[w*.851,t-.041,z+offset]]),track||type===2?carbon:coat)
 for(let s of [-1,1]){
 const flip=pts=>pts.map(([x,y,z])=>[s*x,y,z])
 const line=(m,r,...pts)=>pipe(m,r,flip(pts))
 const panel=(m,rows,n=12,d=24)=>surface(rows.map(flip),m,n,d)
 panel(coat,body.map(([z,w,h,f])=>[[0,h,z],[w*.42,h-.015,z],[w*.65,(h+f)*.5-.03,z],[w*.814,f-.012,z],[w*.88,f,z],[w*.97,f-.058,z],[w,f-.126,z]]),16,66)
 // Real wheel openings, inset door skins and lower valances.
 const edge=curve(body.map(([z,w,h,f])=>[w,f-.126,z]))
 const sideRows=[]
 for(let j=0;j<=176;j++){
 let q=edge.getPoint(j/176),z=q.z,w=q.x
 const dist=Math.min(Math.abs(z+1.455),Math.abs(z-1.426))
 let b=dist<.412?.372+Math.sqrt(.412**2-dist**2):dist<.455?.372-(dist-.412)*4.85:.163
 let gap=q.y-b,hollow=Math.max(0,1-Math.abs(z-.4)*1.3)*.06
 sideRows.push([[w,q.y,z],[w+.008,q.y-gap*.22,z],[w-.011-hollow,q.y-gap*.65,z],[w-.018,b,z]])
 }
 panel(coat,sideRows,5,176)
 for(let z of [-1.455,1.426]){
 let X=z>0?.94:.894,R=z>0?.392:.381
 const wheel=(r,w,m,u)=>add(p,new T.CylinderGeometry(r,r,w,48),m,u*s,R,z).rotation.z=pi/2
 wheel(R,.285,black,X);wheel(.321,.294,carbon,X);wheel(.247,.299,metal,X);wheel(.069,.355,carbon,X)
 for(let [r,th,m] of [[.314,.009,alloy],[.291,.006,alloy],[.343,.006,carbon],[.368,.005,carbon],[.051,.012,alloy]])ring(m,(X+.152)*s,R,z,r,th).rotation.y=pi/2
 oval(coat,(X+.152)*s,R,z+.177,.014,.114,.044)
 let N=[6,10,7,5,5][type]
 for(let j=0;j<N;j++){
 let a=j*2*pi/N
 for(let k of [-1,1])line(alloy,gt?.009:.014,[X+.174,R+.05*C(a),z+.05*S(a)],[X+.167,R+.169*C(a+.11),z+.169*S(a+.11)],[X+.157,R+.302*C(a+k*(gt?.092:.19)),z+.302*S(a+k*(gt?.092:.19))])
 }
 }
 line(carbon,.032,[.993,.133,-1.051],[.967,.12,-.22],[1.015,.104,.49],[1.081,.14,.983])
 line(coat,.016,[.996,.172,-.989],[.971,.158,.024],[1.012,.166,.584],[1.076,.224,.98])
 line(coat,.026,[.762,.746,-1.106+offset],[.619,H-.05,-.318+offset],[.603,H-.04,.354+offset],[.725,.894,1.366])
 line(carbon,.012,[.751,.756,-1.01+offset],[.774,.744,-.21+offset],[.763,.779,.566+offset],[.695,.876,.946+offset])
 line(carbon,.017,[.765,.746,-.713+offset],[.898,.843,-.652+offset],[.994,.86,-.637+offset])
 oval(coat,s*1.011,.879,-.638+offset,.135,.052,.086)
 oval(glass,s*1.011,.88,-.589+offset,.115,.04,.05)
 panel(coat,[[[.536,H-.035,.287+offset],[.62,H-.055,.324+offset],[.725,.852,.652+offset]],[[.555,1.013,1.018],[.65,1.034,1.046],[.834,.922,1.197]],[[.57,.839,1.733],[.687,.896,1.773],[.859,.903,1.815]]],8,22)
 if(!gt){
 panel(black,[[[.954,.601,.014],[.957,.6,.02],[.957,.595,.03]],[[1.015,.669,.51],[1.011,.562,.508],[.989,.466,.481]],[[1.075,.71,.829],[1.078,.499,.855],[1.046,.316,.842]]],5,12)
 line(coat,.018,[.95,.602,.015],[1.012,.659,.476],[1.084,.718,.869])
 line(coat,.023,[.957,.588,.03],[1.006,.477,.48],[1.061,.308,.864])
 for(let i=0;i<3;i++)line(carbon,.006,[1.044,.55+i*.04,.62],[1.07,.497+i*.063,.82])
 }else for(let j=0;j<3;j++)line(carbon,.012,[1.005-j*.012,.595,-.928+j*.091],[.992-j*.012,.475,-.854+j*.091])
 line(carbon,.009,[.959,.679,-.326],[.966,.679,-.213])
 // Slender wrap-around headlamp housings and two daytime light blades.
 line(carbon,.048,[.558,.48,-2.337],[.794,.561,-2.304],[.914,.618,-2.163],[.96,.687,-1.977])
 for(let k of [0,.032])line(lamp,.009,[.553,.489+k,-2.39],[.792,.568+k,-2.355],[.924,.63+k,-2.215],[.99,.693+k,-2.01])
 line(coat,.012,[.301,.474,-2.35],[.446,.58,-1.642],[.646,.714,-1.09])
 }
 // Nose and rear panels wrap continuously into the quarters.
 function end(z,w,t,b,m,bulge){
 let rows=[]
 for(let i=-12;i<=12;i++){
 let u=i/12,xx=u*w,zz=z-bulge*u*u
 rows.push([[xx*.966,b,zz-.025],[xx,b+.074,zz],[xx,t-.066,zz],[xx*.974,t-.028*u*u,zz-.01]])
 }
 surface(rows,m,7,32)
 }
 end(-2.442,.911,.452,.128,coat,-.157)
 for(let s of [-1,1]){
 const Q=rows=>rows.map(r=>r.map(([x,y,z])=>[s*x,y,z]))
 surface(Q([[[0,.135,-2.49],[0,.32,-2.49],[0,.435,-2.451]],[[.495,.129,-2.481],[.514,.335,-2.472],[.531,.471,-2.425]],[[.778,.144,-2.428],[.79,.357,-2.419],[.774,.517,-2.375]],[[.932,.151,-2.283],[.926,.375,-2.313],[.914,.513,-2.287]],[[.971,.158,-2.154],[.999,.392,-2.149],[.969,.549,-2.143]]]),coat,9,22)
 surface(Q([[[0,.142,-2.501],[0,.283,-2.504],[0,.366,-2.498]],[[.308,.143,-2.499],[.348,.256,-2.5],[.351,.366,-2.494]],[[.454,.155,-2.497],[.489,.254,-2.494],[.447,.357,-2.492]],[[.502,.171,-2.494],[.533,.23,-2.493],[.476,.311,-2.488]]]),black,5,12)
 surface(Q([[[.567,.169,-2.488],[.531,.287,-2.482],[.503,.349,-2.479]],[[.705,.16,-2.467],[.7,.264,-2.47],[.704,.362,-2.46]],[[.832,.171,-2.409],[.851,.274,-2.413],[.844,.383,-2.391]],[[.875,.204,-2.371],[.89,.307,-2.371],[.876,.362,-2.37]]]),black,5,14)
 for(let j=0;j<4;j++)pipe(carbon,.007,[[s*.576,.19+j*.043,-2.491],[s*.715,.19+j*.043,-2.477],[s*.85,.197+j*.043,-2.415]])
 for(let j=0;j<5;j++)pipe(carbon,.005,[[0,.174+j*.04,-2.508],[s*.364,.174+j*.04,-2.505],[s*(.478-j*.008),.176+j*.04,-2.50]])
 pipe(coat,.017,[[s*.537,.147,-2.495],[s*.512,.253,-2.497],[s*.475,.368,-2.482]])
 }
 end(2.256,.972,.86+mid*.54,.167,coat,.037)
 end(2.298,.963,.79+mid*.27,.512,carbon,.041)
 end(2.272,.943,.337,.096,carbon,.04)
 for(let s of [-1,1]){
 const line=(m,r,...pts)=>pipe(m,r,pts.map(([x,y,z])=>[s*x,y,z]))
 line(coat,.02,[.76,.417,-2.427],[.907,.433,-2.325],[.976,.46,-2.14])
 line(carbon,.029,[0,.116,-2.492],[.744,.099,-2.477],[.954,.126,-2.26],[1,.145,-1.941])

 line(coat,.055,[.842,.414,2.246],[.958,.429,2.224],[1.025,.49,2.09])
 for(let j=0;j<4;j++)line(carbon,.008,[.531,.375+j*.03,2.272],[.767,.375+j*.03,2.268],[.897,.392+j*.03,2.251])
 let y=.665+mid*.35
 if(type===3||type===0||gt){
 for(let u of gt?[.527,.796]:type===0?[.516,.765]:[.746]){
 let r=redcar?.122:gt?.094:.083
 add(p,new T.CylinderGeometry(r+.021,r+.025,.072,32),black,u*s,y,2.297).rotation.x=pi/2
 ring(led,u*s,y,2.34,r,.017);ring(hot,u*s,y,2.353,r-.008,.005);ring(led,u*s,y,2.345,r*.58,.006)
 }
 if(!gt)line(led,.009,[.19,y-.004,2.326],[.395,y-.014,2.326],[redcar?.602:.423,y-.004,2.331])
 }else{
 for(let u of [.405,.708]){
 let h=track?.036:.053
 line(led,.014,[u,y,2.318],[u+.038,y+h,2.319],[u+.231,y+h,2.31],[u+.26,y,2.31],[u+.218,y-h,2.31],[u+.039,y-h,2.319],[u,y,2.318])
 line(hot,.006,[u+.039,y+h,2.334],[u+.228,y+h,2.327])
 }}
 for(let u of (track?[.102]:redcar?[.753]:[.649,.806])){
 let r=redcar?.098:.073
 add(p,new T.CylinderGeometry(r,r,.141,32),metal,s*u,.25,2.275).rotation.x=pi/2
 add(p,new T.CylinderGeometry(r*.855,r*.855,.149,32),black,s*u,.25,2.277).rotation.x=pi/2
 }
 card(p,red,s*.679,y,2.38,.67,.316)
 flat(p,red,s*.694,.025,3.54,.525,4.24)
 }

 for(let i=-4;i<=4;i++)box(p,carbon,i*.119,.191,2.239,.015,.201,.257).rotation.x=.18
 pipe(coat,.03,[[-.986,.802,2.149],[-.69,.872+mid*.5,2.243],[0,.895+mid*.5,2.259],[.69,.872+mid*.5,2.243],[.986,.802,2.149]])
 if(track||type===0)for(let k=0;k<6;k++)box(p,carbon,0,1.016-k*.027,.821+k*.133,.953,.021,.063).rotation.x=.217
 if(track)pipe(carbon,.033,[[-.948,.84,2.17],[-.635,.94,2.232],[0,.955,2.229],[.635,.94,2.232],[.948,.84,2.17]])
 box(p,black,0,.431,2.288,.446,.113,.021)
 card(p,sign(hero?'AM 98':'TIDE','#ffdfb4'),0,.431,2.304,.406,.095)
 card(p,sign(['L U S S O','B I A N C A','N O T T E','F I A M M A','V E L O C E'][type],'#fff'),0,.653,2.352,.282,.063)
 flat(p,shadow,0,.016,.25,4.6,7);flat(p,shadow,0,.019,.3,4,6)
 p.userData.kind=type;return p}
let heroes=garage.map((a,i)=>makeCar(a.color,true,i))
let fleet=[heroes[0],...heroes.slice(1)]
const asphalt=tex(1024,1024,(g,w,h)=>{
fill(g,'#181922',0,0,w,h)
for(let i=0;i<150000;i++)fill(g,i%2?'#aab0cd35':'#090b1933',rand()*w,rand()*h,rand()*4,rand()*2)
for(let i=0;i<380;i++)fill(g,i%2?'#999ac116':'#06081529',rand()*w,rand()*h,rand()*3,rand()*150)
for(let s of [-1,1]){
for(let i=0;i<1000;i++)fill(g,s<0?'#ffb56a1c':'#ff88531d',512+s*(350+rand()*138),rand()*h,rand()*6,rand()*170)
fill(g,'#eae3db',510+s*447,0,7,h)
for(let i=0;i<2;i++)fill(g,'#e3d8ce',509+s*225,i*512,8,173)
fill(g,'#ffb666',510+s*6,0,4,h)
for(let i=0;i<8;i++)fill(g,i%2?'#b43a2e':'#efdacb',505+s*473,i*128,14,128)
}})
asphalt.wrapT=T.RepeatWrapping
const surfaces=[]
function ribbon(l,r,y,mat){
let geo=new T.BufferGeometry(),pts=[],uv=[],idx=[]
for(let j=0;j<=3140;j++){let d=j*4-40;for(let i of [l,r]){pts.push(path(d)+i,y,-d);uv.push(i===l?0:1,d/20)}
let k=j*2;if(j)idx.push(k-2,k-1,k,k,k-1,k+1)}
geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();surfaces.push(geo);add(scene,geo,mat)}
const wet=basic(0xffffff,{map:asphalt})
wet.onBeforeCompile=shader=>{
 shader.uniforms.bay={value:sky}
 shader.fragmentShader='uniform sampler2D bay;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 t=vMapUv;
 float grain=texture2D(map,vec2(t.x*1.35,t.y*3.)).r;
 float edges=abs(t.x-.5)*2.;
 float stripe=sin(t.y*6.28318)*.018;
 vec3 refl=texture2D(bay,vec2(.13+t.x*.8+grain*.14+stripe,.44+grain*.31+sin(t.y*2.)*.024)).rgb;
 diffuseColor.rgb+=refl*(.06+.13*edges)*clamp(grain*62.,.15,1.);
 `)
}
ribbon(-8,8,0,wet);ribbon(-70,-7.95,-.01,basic(0x2c2a32));ribbon(7.95,9.5,-.01,basic(0x393246))
// Shoreline safety rail and illuminated edge strips.
function rail(x,y,height,mat){
 const pts=[],idx=[]
 for(let j=0;j<=3140;j++){
 let d=j*4-40,k=j*2
 pts.push(path(d)+x,y,-d,path(d)+x,y+height,-d)
 if(j)idx.push(k-2,k-1,k,k,k-1,k+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);surfaces.push(g);mat.side=T.DoubleSide;add(scene,g,mat)
}
rail(8.33,0,.32,basic(0x171b2c));rail(8.33,.32,.034,basic(0xff9459))
rail(8.33,.69,.059,basic(0x34304a));rail(-8.14,0,.24,basic(0x18172d));rail(-8.14,.24,.033,basic(0xffcb94))
const palm=basic(0xffffff,{transparent:true,alphaTest:.32,side:T.DoubleSide,map:tex(512,768,g=>{
g.strokeStyle='#120f24';g.lineWidth=18;g.beginPath();g.moveTo(256,768);g.quadraticCurveTo(302,433,248,207);g.stroke()
for(let i=0;i<17;i++){let a=i*2.39,b=208+rand()*38,u=248,v=207
for(let j=0;j<36;j++){let t=j/36,x=248+C(a)*b*t,y=207+S(a)*155*t-300*t*(1-t)+60*t*t
g.lineWidth=7-t*6;g.beginPath();g.moveTo(u,v);g.lineTo(x,y);g.stroke()
for(let s of [-1,1]){g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*20*(1-t),y+9,x+(x-u)*3+s*25*(1-t),y+(20+rand()*46)*(1-t));g.stroke()}
u=x;v=y}}
})})
let buildings=[['#ead0a3','#ffe8b1'],['#946a53','#ffaa4b'],['#cdb391','#ffbc80']].map(([a,b])=>basic(0xffffff,{map:tex(512,1024,g=>{
fill(g,gradient(g,1024,'#895e51','#221d29'),0,0,512,1024)
for(let y=22;y<1024;y+=62){fill(g,'#0c1026',0,y,512,40)
for(let k=6;k<512;k+=44)fill(g,rand()<.34?b+(rand()<.5?'88':'dd'):'#383652',k,y+2,36,36)}
for(let k of [3,495]){fill(g,a,k,0,6,1024);fill(g,a+'55',k-7,0,20,1024)}
fill(g,a,0,6,512,8)
})}))
let street=[],signs=[promo?'AM 98':'LUCIA','PORTO','RIVA'].map(s=>sign(s,'#ffdbab','#280c34'))
for(let i=0;i<13;i++){
let p=new T.Group();scene.add(p);street.push(p)
let h=6+rand()*13
box(p,buildings[i%3],-23,h/2,0,15,h,15)
box(p,buildings[(i+1)%3],-39,h*.85,3,14,h*1.7,14)
card(p,signs[i%3],-18,7,7.53,7,1.8)
for(let j=-9;j<10;j+=4.75)box(p,trim,8.34,.5,j,.077,.48,.077)
for(let s of [-1,1]){
if(s===-1||i%3===0)card(p,palm,8.52*s,5.25,-3,7,10.5)
box(p,trim,7.72*s,3.4,0,.1,6.8,.11)
box(p,trim,6.65*s,6.79,0,2.25,.13,.16)
box(p,white,6.25*s,6.7,0,1.41,.054,.15)
card(p,light,6.2*s,6.65,.12,3,1.5)
flat(p,light,6*s,.012,1,.98,17)
}
}
// Three stretches of arches cross the inlet.
const arches=[]
const archMaterial=basic(0x282630,{side:T.DoubleSide}),litArch=basic(0xffcc8e)
for(let start of [640,2150,3800])for(let n=0;n<9;n++){
 const d=start+n*22,p=new T.Group();scene.add(p);move(p,d,0)
 const curve=new T.CatmullRomCurve3([[-9.75,-.4],[-9.48,4.7],[-7.85,8.35],[0,11.02],[7.85,8.35],[9.48,4.7],[9.75,-.4]].map(([u,v])=>new T.Vector3(u,v,0)))
 add(p,new T.TubeGeometry(curve,32,.31,8),archMaterial)
 add(p,new T.TubeGeometry(curve,32,.056,6),litArch,0,0,.298)
 for(let sign of [-1,1]){box(p,archMaterial,8.8*sign,2,0,.24,4,.34);card(p,light,8.8*sign,3.8,.22,2,2)}
 p.userData.base=d;arches.push(p)}
let gates=[],turboSign=sign('» TURBO »','#67ffe4')
// Fixed parts with identical geometry and finish share a draw call.
function batchParts(parent){
 const sets=new Map()
 for(const part of parent.children){
  if(part.material.transparent)continue
  const key=part.geometry.id+':'+part.material.id
  if(!sets.has(key))sets.set(key,[])
  sets.get(key).push(part)
 }
 for(const parts of sets.values()){
  if(parts.length<2)continue
  const group=new T.InstancedMesh(parts[0].geometry,parts[0].material,parts.length)
  parts.forEach((part,i)=>{part.updateMatrix();group.setMatrixAt(i,part.matrix);parent.remove(part)})
  group.instanceMatrix.needsUpdate=true
  group.computeBoundingSphere()
  parent.add(group)
 }
}
// Group each car's fixed components by finish to reduce mobile draw calls.
function mergeBody(p){
 const sets=new Map()
 for(const o of p.children){
 if(o.material.transparent||o.material.map)continue
 if(!sets.has(o.material))sets.set(o.material,[])
 sets.get(o.material).push(o)}
 for(const [mat,parts] of sets){
 if(parts.length<2)continue
 let vertices=[],normals=[],indexes=[]
 for(let o of parts){
 o.updateMatrix();let g=o.geometry.clone().applyMatrix4(o.matrix),n=vertices.length/3
 vertices.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array)
 for(let j=0;j<(g.index?.count||g.attributes.position.count);j++)indexes.push(n+(g.index?g.index.getX(j):j))
 p.remove(o);g.dispose()}
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setIndex(indexes);add(p,geo,mat)
 }}
for(const model of heroes)mergeBody(model)
for(const model of street)batchParts(model)

for(let i=1;i<=4;i++){let d=i===4?12000:i*180,p=new T.Group();scene.add(p);p.position.set(path(d)+(i===4?0:gate(i)),0,-d);p.rotation.y=-Math.atan(slope(d));gates.push(p)
let w=i===4?8:1.88
for(let s of [-1,1]){box(p,mint,w*s,1.84,0,.09,3.68,.14);card(p,blue,w*s,1.8,.09,.9,5)}
card(p,i===4?sign('MÅL','#fff'):turboSign,0,3.5,0,w*2,.68)
flat(p,blue,0,.022,0,w*2,5)}
function move(p,d,a){p.position.set(path(d)+a,0,-d);p.rotation.y=-Math.atan(slope(d))}
let perfStart=0,frameCount=0,level=1
function adjust(t){
 if(state!=='race'){perfStart=t;frameCount=0;return}
 frameCount++
 if(t-perfStart<2000)return
 let fps=frameCount*1000/(t-perfStart)
 if(fps<42&&level>.68){level=Math.max(.65,level-.14);resize()}
 frameCount=0;perfStart=t
}

function resize(){
renderer.setPixelRatio(level*Math.min(1.7,devicePixelRatio,Math.sqrt(1050000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight}
resize();onresize=resize
let last=0,prevHud='',lastUI=-1
function render(t){
advance(t);pulse()
let race=state==='race',portrait=camera.aspect<1
if(ac){osc.frequency.value=43+v*1.4+(v%18)*3;gain.gain.setTargetAtTime(enabled&&race?.065:0,ac.currentTime,.04)}
if(!race){requestAnimationFrame(render);return}
adjust(t)
heroes.forEach((car,i)=>{fleet[i]=heroes[(selected+i)%5]});heroes[selected].visible=true
fleet[0]=heroes[selected]
move(fleet[0],z,x);fleet[0].rotation.y-=dx*.004;fleet[0].rotation.z=-dx*.0018
ai.forEach((a,i)=>{let o=fleet[i+1];o.visible=a.z>z-2&&a.z<z+260;move(o,a.z,a.x)})
street.forEach((p,i)=>{let n=Math.floor(z/19)-1+i;move(p,n*19,0);p.rotation.y=0;p.visible=true;p.children[0].visible=p.children[1].visible=p.children[2].visible=n%37>22})
const first=Math.max(0,Math.floor(z/4)-6)
surfaces.forEach(g=>g.setDrawRange(first*6,156*6))
arches.forEach(p=>{
 const d=p.userData.base+4800*Math.floor(z/4800)
 p.visible=d>z-10&&d<z+245
 if(p.visible)move(p,d,0)
});gates.forEach((p,k)=>{
 let end=k===3,number=Math.max(1,Math.floor((z-5)/180)+1)+k,d=end?finish:180*number
 p.visible=(end||d<finish)&&d>z-5&&d<z+240
 if(p.visible){p.position.set(path(d)+(end?0:gate(number)),0,-d);p.rotation.y=-Math.atan(slope(d))}
})
let yaw=Math.atan(slope(z)),back=race?(portrait?7.95:6.94):(portrait?7.4:5.9),side=race?0:portrait?1.9:3.3
let cx=path(z)+x,cy=race?2.21:1.49
camera.position.set(cx-back*S(yaw)+side*C(yaw),cy+hit*.17*S(t*.14),-z+back*C(yaw)+side*S(yaw))
camera.fov=(portrait?68:52)+(race?v*.068:0);camera.updateProjectionMatrix()
let shift=race?0:portrait?-.68:-4.7
camera.lookAt(cx+shift*C(yaw)+S(yaw)*2,race?(portrait?1.47:1.33):portrait?2.64:.91,-z+shift*S(yaw)-C(yaw)*2)
let sw=Math.min(.94,Math.max(.31,.46*camera.aspect)),sh=Math.min(.98,sw*1.5/camera.aspect)
sky.repeat.set(sw,sh);sky.offset.set(clamp(.603-sw*.5+yaw*.12,0,1-sw),.437-sh*.59)
$('#hud').hidden=!race
if(race&&t-lastUI>50){lastUI=t;$('#rank').textContent=rank+' / 5';$('#timer').textContent=clock(time);$('#progress').style.width=100*z/finish+'%';let speedLabel=Math.round(v*3.6)+'<small>'+(boost?'TURBO':'KM/H')+'</small>';if(prevHud!==speedLabel){prevHud=speedLabel;$('#speed').innerHTML=speedLabel}}
renderer.render(scene,camera);requestAnimationFrame(render)}
requestAnimationFrame(render)

// Cycle all assignments of background, drawing and accent, remembering each palette.
const variants = [[0,1,2],[1,0,2],[2,1,0],[0,2,1],[1,2,0],[2,0,1]]
function luminance(color){
 const linear = color.slice(1).match(/../g).map(pair=>{
   const value=parseInt(pair,16)/255
   return value<=.04045 ? value/12.92 : ((value+.055)/1.055)**2.4
 })
 return .2126*linear[0]+.7152*linear[1]+.0722*linear[2]
}
function titleColor(paper,ink,accent){
 const base=luminance(paper)+.05
 const contrast=color=>{
   const value=luminance(color)+.05
   return Math.max(value/base,base/value)
 }
 return contrast(ink)>=4.5 || contrast(ink)>=contrast(accent) ? ink : accent
}
function animateArtist(section){
 const room=section.querySelector('.room')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const paths=['assets/typing0.webp','assets/typing1.webp','assets/typing2.webp','assets/typing3.webp','assets/typing4.webp','assets/typing5.webp','assets/typing6.webp']
 const frames=paths.map(path=>{
   const frame=new Image()
   frame.className='typing'
   frame.alt=''
   frame.src=path
   frame.hidden=true
   room.insertBefore(frame,room.querySelector('canvas'))
   return frame
 })
 let running=false, until=0
 function gesture(){
   if(reduce.matches || !frames.every(img=>img.naturalWidth))return
   until=performance.now()+250
   if(running)return
   running=true
   let i=0
   function next(){
     if(i>0)frames[i-1].hidden=true
     if(reduce.matches || document.hidden){running=false;return}
     if(i===frames.length){
       if(performance.now()>=until){running=false;return}
       i=0
     }
     frames[i++].hidden=false
     setTimeout(next,65)
   }
   next()
 }
 section.addEventListener('input',gesture)
 section.addEventListener('click',gesture)
 section.querySelector('canvas').addEventListener('pointermove',e=>{if(e.buttons)gesture()})
}
function setupMusic(section,t){
 const button=section.querySelector('#lofi')
 const master=document.getElementById('audio')
 const song=new Audio()
 song.loop=true
 song.volume=.31
 song.preload='none'
 song.src='assets/lofi.mp3'
 let enabled=true,visible=false,started=false
 const update=()=>{
   const playing=!song.paused
   button.ariaPressed=String(playing)
   button.setAttribute('aria-label',playing?t('Pause lo-fi','Pausar lofi'):t('Play lo-fi','Escuchar lofi'))
   button.querySelector('span').textContent=playing?'Ⅱ':'▶'
 }
 function sync(){
   if(!enabled||master.ariaPressed!=='true'||document.hidden||!visible||!started){
     song.pause()
     return
   }
   if(song.paused)song.play().catch(update)
 }
 song.onplay=song.onpause=update
 update()
 button.onclick=()=>{
   enabled=song.paused
   started=true
   if(enabled&&master.ariaPressed!=='true')master.click()
   sync()
 }
 function activate(e){
   if(button.contains(e.target)||e.target===master)return
   started=true
   sync()
 }
 document.addEventListener('click',activate)
 section.addEventListener('input',activate)
 section.querySelector('canvas').addEventListener('pointerdown',activate)
 document.addEventListener('visibilitychange',sync)
 new MutationObserver(sync).observe(master,{attributes:true,attributeFilter:['aria-pressed']})
 new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   sync()
 },{threshold:0}).observe(section.querySelector('.desk'))
}
const palettes=[
 ['#f9edcf','#152e54','#ef4729'],['#1532c9','#f9f3e8','#ff8759'],
 ['#e9f056','#43251d','#ed3824'],['#351e28','#efaddc','#e9f056'],['#d7efff','#142448','#f84227']
]
export function setupPlay(section){
 const es=document.documentElement.lang==='es'
 const t=(a,b)=>es?b:a
 const shapes=t(['Geometric','Organic','Doodle'],['Geométrico','Orgánico','Doodle'])
 const designs=t([['Mosaic','Circuit','Steps'],['Citrus','Koi','Poppies'],['Skater','Toast','Orbit']],[['Mosaico','Circuito','Gradas'],['Cítricos','Koi','Amapolas'],['Patineta','Tostada','Órbita']])
 const layouts=t(['Top','Bottom','Vertical'],['Arriba','Abajo','Vertical'])
 const colors=t(['Sunset','Cobalt','Wasabi','Cassis','Sky'],['Atardecer','Cobalto','Wasabi','Cassis','Cielo'])
 const buttons=(key,labels)=>labels.map((name,i)=>'<button data-key="'+key+'" data-i="'+i+'">'+name+'</button>').join('')
 const swatches=palettes.map(([bg,fg,accent],i)=>'<button aria-label="'+colors[i]+'" title="'+colors[i]+'" data-key="palette" data-i="'+i+'" style="background:linear-gradient(120deg,'+bg+' 47%,'+fg+' 47% 72%,'+accent+' 72%)"></button>').join('')
 section.className='lab'
 section.innerHTML=`
 <h2>${t('Make a poster. <em>Keep it.</em>','Crea un afiche. <em>Es tuyo.</em>')}</h2>
 <div class="desk">
 <div class="monitor"><div class="room"><img loading="lazy" src="assets/room.webp" alt="${t('Miniature design studio','Estudio de diseño en miniatura')}">
 <canvas id="poster" width="1600" height="1200" tabindex="0" aria-label="${t('Move the artwork with arrow keys','Mueve la figura con las flechas')}"></canvas><div class="crtStatus" hidden role="status"><div><b>${t('Downloading…','Descargando…')}</b><i></i></div></div></div>
 <div class="screenTip"><button id="lofi" type="button"><span>▶</span> Lo-fi <i aria-hidden="true"></i></button><span>${t('Drag the shape on the screen.','Arrastra la figura en la pantalla.')}</span><button id="zoom">${t('Zoom in','Ampliar')} ⤢</button></div></div>
 <div class="console">
 <label>${t('Title','Título')}<input maxlength="32" id="copy" value="${t('After the sun','Tras el sol')}"></label>
 <label>${t("Typeface","Tipografía")}<select id="posterFont"></select></label>
 <label class="spacing">${t('Tracking','Espaciado')}<input id="tracking" min="-6" max="30" type="range" value="0"><output for="tracking">0%</output></label>
 <div class="artChoices"><div class="options">${buttons('shape',shapes)}</div>
 <div class="options prints">${buttons('design',designs[0])}</div></div>
 <div class="paletteBox">
 <div class="options colors">${swatches}<output aria-live="polite" id="variant"></output></div>
 <small>${t('Tap the same palette again to swap colors.','Toca la misma paleta para intercambiar colores.')}</small>
 </div>
 <label>${t('Size','Tamaño')}<input type="range" id="size" min="40" max="155" value="100"></label>
 <div class="options">${buttons('layout',layouts)}</div>
 <div class="outputs"><button id="mix">⤨ ${t('Remix','Mezclar')}</button><button id="save">${t('Save PNG','Guardar PNG')} ↓</button></div>
 </div></div>`
 const get=s=>section.querySelector(s)
 const canvas=get('#poster'), c=canvas.getContext('2d')
 animateArtist(section)
 setupMusic(section,t)
 const choices=palettes.map(()=>0)
 const model={design:0,shape:0,palette:0,layout:0,x:.5,y:.625,size:100,seed:0}
 const fonts=['Archivo','Editorial','Shrikhand','Antonio','Bodoni','Plex','Lilita','Bricolage','Comfortaa','Fraunces']
 const selector=get('#posterFont')
 const names=['Archivo Black','Instrument Serif','Shrikhand','Antonio','Bodoni Moda','IBM Plex Mono','Lilita One','Bricolage Grotesque','Comfortaa','Fraunces']
 names.forEach((label,i)=>selector.add(new Option(label,fonts[i])))
 const texture=document.createElement('canvas')
 texture.width=1600;texture.height=1200
 const grain=texture.getContext('2d')
 const pixels=grain.createImageData(1600,1200)
 for(let i=0;i<pixels.data.length;i+=4){
   const value=Math.random()>.5?255:0
   pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=value
   pixels.data[i+3]=Math.random()*25
 }
 grain.putImageData(pixels,0,0)
 function ellipse(x,y,rx,ry,color,angle=0){
   c.fillStyle=color
   c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fill()
 }
 function render(){
   const choice=choices[model.palette]
   const [paper,ink,accent]=variants[choice].map(i=>palettes[model.palette][i])
   get('#variant').textContent=(choice+1)+' / '+variants.length
   const current=section.querySelectorAll('[data-key="palette"]')[model.palette]
   current.style.background='linear-gradient(120deg,'+paper+' 47%,'+ink+' 47% 72%,'+accent+' 72%)'
   current.setAttribute('aria-label',colors[model.palette]+' '+(choice+1)+' / '+variants.length)
   const W=1600,H=1200
   c.fillStyle=paper;c.fillRect(0,0,W,H)
   c.save()
   c.translate(W*model.x,H*model.y)
   c.scale(model.size/100,model.size/100)
   const tilt=model.seed%2?-1:1
   if(model.layout===2)c.scale(.83,1.14)
   const path=(d,fill,stroke,width=14)=>{
     const p=new Path2D(d)
     if(fill){c.fillStyle=fill;c.fill(p)}
     if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
   }
   const line=(d,width=14,col=ink)=>path(d,null,col,width)
   const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const star=(x,y,r,col,n=12,inner=.52)=>{
     c.beginPath()
     for(let i=0;i<n*2;i++){
       const a=Math.PI*i/n,l=i%2?r*inner:r
       c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a))
     }
     c.closePath();c.fillStyle=col;c.fill()
   }
   c.lineCap=c.lineJoin='round'
   c.scale(tilt,1)
   const motif=model.shape*3+model.design
   if(motif===1){
     // Interwoven, continuous racetrack bands.
     for(let n=0;n<2;n++){
       c.save();c.scale(n?-1:1,n?-1:1)
       for(let j=0;j<10;j++){
         const r=316-j*29
         c.beginPath()
         c.moveTo(690,64-r);c.lineTo(-303,64-r)
         c.arc(-303,64,r,-Math.PI/2,Math.PI/2,true)
         c.lineTo(-49,64+r)
         c.lineWidth=21;c.strokeStyle=n?accent:ink;c.stroke()
       }
       c.restore()
     }
     ellipse(0,0,234,234,paper)
     star(0,0,219,ink,28,.66);ellipse(0,0,100,100,accent)
     ellipse(0,0,43,43,paper)
   }else if(motif===2){
     // An architectural sunset with mirrored stairs.
     ellipse(0,-88,300,300,accent)
     for(let i=0;i<11;i++){
       const x=722-57*i,y=-322+60*i
       rect(-x,y,57,695-i*60,ink)
       rect(x-57,y,57,695-i*60,ink)
       rect(-x,y+39,57,6,paper)
       rect(x-57,y+39,57,6,paper)
     }
     for(let i=0;i<18;i++){
       const y=35+i*20
       rect(-295,y,590,3+i*.8,paper)
       if(i>8)rect(-150+(i-8)*11,y,300-(i-8)*22,8,accent)
     }
     star(-425,-256,61,accent,4,.18);star(389,-292,45,ink,4,.19)
   }else if(motif===4){
     // Paired carp, like two brushstrokes curling around one another.
     for(let i=0;i<2;i++){
       c.save();if(i)c.rotate(Math.PI)
       const fish=i?ink:accent,mark=i?accent:ink
       path('M-518 -15 C-671 -193 -509 -365 -279 -343 C-54 -320 20 -209 253 -233 C40 -91 -60 -248 -263 -138 C-401 -61 -400 59 -518 -15',fish)
       path('M178 -217 Q385 -254 431 -395 Q458 -233 328 -197 Q404 -174 401 -83 Q276 -119 178 -217',fish)
       path('M-339 -136 Q-170 -68 -196 28 Q-348 3 -339 -136 M-401 -297 Q-302 -432 -140 -361 L-255 -307Z',fish)
       path('M-392 -314 Q-283 -247 -352 -160 Q-247 -152 -219 -214 Q-170 -299 -302 -331Z',paper)
       ellipse(-297,-249,36,53,mark,.35);ellipse(-471,-90,31,32,paper);ellipse(-475,-87,15,16,mark)
       line('M-469 -12 Q-488 120 -607 63 M-499 -4 Q-591 84 -651 1',6,fish)
       for(let j=0;j<5;j++)line('M'+(-152+35*j)+' -276 q-37 42 -4 68',5,paper)
       for(let j=0;j<3;j++)ellipse(-550-j*53,131+38*j,19-j*4,19-j*4,mark)
       c.restore()
     }
     for(let j=0;j<8;j++){c.rotate(Math.PI/4);ellipse(0,49,18,51,j%2?ink:accent)}
     ellipse(0,0,28,28,paper)
   }else if(motif===5){
     // Cutout poppies with sculpted leaves.
     for(const [x,y,r,angle] of [[-438,-74,225,-.28],[42,-175,232,.13],[472,-30,202,.33]]){
       c.save();c.translate(x,y);c.rotate(angle)
       line('M0 0 Q-80 376 0 550',20)
       path('M-34 384 Q-264 331 -271 145 Q-99 163 -34 384 M-47 312 Q-32 139 149 135 Q142 239 -47 312',ink)
       c.scale(r/220,r/220)
       for(let j=0;j<7;j++){c.rotate(Math.PI*2/7);ellipse(0,-113,91,117,accent,.2)}
       star(0,0,116,ink,33,.64);ellipse(0,0,49,49,paper)
       for(let j=0;j<9;j++){c.rotate(Math.PI*2/9);ellipse(0,32,4,9,ink)}
       c.restore()
     }
   }else if(motif===7){
     // Breakfast radio.
     ellipse(0,372,498,28,ink)
     line('M-117 106 Q-204 209 -148 299 M70 98 Q212 146 297 246',36)
     path('M-155 292 Q-81 275 -58 305 Q-8 374 -196 356 Q-243 340 -155 292 M274 241 Q410 136 434 184 Q474 230 318 299 Z',accent,ink,15)
     line('M-217 -12 Q-441 122 -527 -105 M191 -70 Q320 -46 447 -210',22)
     for(const [x,y] of [[-532,-135],[464,-236]]){
       c.save();c.translate(x,y)
       path('M-46 43 C-89 5 -134 -59 -74 -53 C-111 -156 -20 -94 -19 -71 C18 -176 78 -114 42 -42 C138 -90 100 30 41 58Z',paper,ink,15)
       c.restore()
     }
     c.save();c.rotate(-.17)
     path('M-227 -100 C-369 -230 -195 -326 -21 -299 C187 -330 343 -209 219 -98 L219 126 Q217 165 166 165 L-182 165 Q-231 158 -227 119 Z',accent,ink,18)
     path('M-171 -130 C-257 -176 -197 -265 0 -235 C176 -279 245 -181 164 -137 L168 111 L-168 111Z',paper)
     line('M-260 -25 C-346 -520 328 -503 254 -14',28)
     for(const d of [-1,1]){
       ellipse(244*d,-10,67,106,ink);ellipse(257*d,-14,28,83,accent)
       line('M'+(d*84-27)+' -34 q27 -46 55 0',16)
     }
     line('M-59 12 Q-7 118 68 15',14);c.restore()
     for(const [x,y] of [[-640,157],[499,-55],[-383,-227],[575,168]]){
       c.save();c.translate(x,y);c.rotate(.25)
       line('M0 12 V-95 L47 -79',16)
       ellipse(-23,14,38,24,ink,-.6);c.restore()
     }
     star(-415,252,72,accent,4,.29);star(653,-239,73,accent,4,.3)
   }else if(motif===8){
     // A lunar postcard.
     c.save();c.rotate(-.14)
     ellipse(0,106,395,223,accent);c.strokeStyle=ink;c.lineWidth=18;c.stroke()
     ellipse(0,74,493,129,paper);c.stroke()
     path('M-267 26 C-238 -410 238 -410 267 26 Q-14 135 -267 26Z',paper,ink,17)
     path('M-91 56 C-164 12 -148 -45 -92 -99 C-227 -402 -87 -482 -19 -132 L32 -130 C123 -474 221 -316 94 -91 Q192 12 81 56Z',paper,ink,15)
     ellipse(-57,-29,12,21,ink);ellipse(61,-29,12,21,ink)
     line('M-17 -4 L16 19 M17 -4 L-15 19',9)
     for(let i=-3;i<=3;i++)ellipse(i*113,138-i*i*5,37,21,i%2?ink:accent)
     line('M-215 -81 Q-195 -154 -154 -175',13,accent)
     c.restore()
     for(const [x,y,r] of [[-596,-55,107],[-382,-255,58],[350,-358,52],[613,177,91],[-418,310,76],[343,316,47]])star(x,y,r,accent,4,.28)
     for(const x of [-703,-624,-526])line('M'+x+' 275 l133 -64',13)
     ellipse(549,-172,87,87,accent)
     c.beginPath();c.ellipse(549,-172,153,25,-.41,0,Math.PI*2);c.lineWidth=12;c.strokeStyle=ink;c.stroke()
   }else if(model.shape===0){

     // A modular print built from rotating, interlocking quarter circles.
     const cells=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]
     cells.forEach((id,i)=>{
       c.save()
       c.translate((i%5-2)*274,(Math.floor(i/5)-1)*274)
       c.scale(1.37,1.37)
       const [bg,fg,spot]=[[ink,paper,accent],[accent,ink,paper],[paper,ink,accent]][[0,1,2,0,1,2,0,1,2,0,1,2,0,1,2][i]]
       rect(-100,-100,201,201,bg)
       c.beginPath();c.rect(-100,-100,201,201);c.clip()
       c.rotate((model.seed+Math.floor(i/5))*Math.PI/2)
       if([0,4,7,11].includes(id)){
         for(let n=0;n<8;n++)ellipse(100,100,200-n*24,200-n*24,n%2?bg:fg)
       }else if([1,9,12].includes(id)){
         ellipse(0,0,99,99,fg);ellipse(-31,-31,52,52,spot)
       }else if([3,6,14].includes(id)){
         for(let j=-1;j<=1;j+=2)for(let k=-1;k<=1;k+=2)ellipse(j*43,k*43,32,73,fg,-j*k*.7854)
         ellipse(0,0,21,21,spot)
       }else if([2,5,13].includes(id)){
         for(let j=0;j<10;j++)rect(-100+j*20,-100,10,200,fg)
         ellipse(0,0,65,65,spot)
       }else{
         star(0,0,99,fg,16,.55);ellipse(0,0,27,27,spot)
       }
       c.restore()
     })
   }else if(model.shape===1){
     // A paper-cut still life with a striped pitcher and citrus.
     ellipse(0,315,686,76,ink,-.015)
     ellipse(360,-130,242,240,accent)
     path('M-5 20 Q-170 -295 -542 -205 Q-382 48 -5 20 M-84 -75 Q-47 -410 -372 -397 Q-361 -181 -84 -75 M-60 14 Q279 -16 301 -297 Q56 -288 -60 14 M-68 -56 Q-159 -339 111 -415 Q148 -185 -68 -56',ink)
     line('M-68 34 Q-176 -169 -472 -190 M-47 16 Q-9 -79 207 -226 M-110 -115 Q-147 -231 -307 -349 M-67 -49 Q-50 -254 60 -367',8,paper)
     line('M94 51 C399 -57 288 254 82 233',56,accent)
     path('M-238 -45 Q-126 -11 100 -47 L69 33 C281 205 90 339 -56 331 C-325 351 -373 153 -211 51 Z',accent)
     line('M-215 7 Q-55 24 84 0',11,paper)
     for(let j=0;j<5;j++)line('M-269 '+(91+j*41)+' q41 -36 81 0 t81 0 t81 0 t81 0 t81 0',12,paper)
     ellipse(-423,235,133,106,accent,-.31)
     path('M-427 133 Q-553 158 -591 34 Q-433 11 -427 133 M-433 127 Q-422 47 -348 57 Q-354 123 -433 127',ink)
     for(let i=0;i<12;i++)ellipse(-502+11*i,214-24*Math.sin(.26*i),3,6,paper,.28)
     c.save();c.translate(453,205);c.rotate(-.21)
     ellipse(0,0,157,151,paper);ellipse(0,0,143,137,accent)
     for(let i=0;i<9;i++){c.rotate(2*Math.PI/9);line('M0 0 Q63 5 127 0',9,paper);ellipse(54,22,12,5,paper,.65)}
     c.restore()
     star(-566,-307,55,accent,4,.27);star(621,-344,57,ink,4,.26)
   }else{
     // A hand-drawn cat skating under a tiny sun.
     c.scale(.96,.96)
     ellipse(-45,378,603,20,ink)
     line('M-256 66 C-631 188 -360 -277 -578 -198 Q-666 -157 -608 -80',83,ink)
     line('M-256 66 C-631 188 -360 -277 -578 -198 Q-666 -157 -608 -80',52,paper)
     path('M-344 25 C-296 -147 -110 -92 0 -161 L10 -358 L141 -272 Q195 -296 247 -266 L384 -376 L392 -163 C526 102 136 115 -16 84 Q-133 55 -170 136 Q-363 193 -344 25Z',paper,ink,17)
     path('M9 -346 L141 -272 Q40 -180 13 -195 M245 -261 L378 -364 L387 -226 Q290 -162 245 -261 M-221 -68 Q-185 76 -145 -85 M-114 -102 Q-68 46 -44 -122',ink)
     for(const x of [119,283]){
       ellipse(x,-128,18,45,ink,.13);ellipse(x+4,-143,5,9,paper)
     }
     path('M170 -88 Q200 -103 231 -92 L204 -62 Z',accent)
     line('M204 -63 C198 -9 143 -19 142 -48 M204 -63 Q236 -3 264 -57 M48 -76 L-70 -98 M49 -49 L-66 -22 M351 -80 L460 -114 M355 -48 L472 -37',10)
     path('M-271 100 Q-364 212 -465 166 L-490 243 Q-267 330 -144 102 M56 86 Q106 201 308 170 L299 93 Q209 138 175 86',paper,ink,16)
     path('M-258 121 Q-180 147 -156 261 L-66 249 Q-80 127 -100 83 M-2 69 Q4 197 97 268 L160 220 Q91 143 113 90',paper,ink,17)
     line('M-352 287 Q-309 347 -234 326 L345 271 Q399 268 417 213',31,ink)
     line('M-349 276 Q-308 335 -233 315 L346 260 Q388 254 409 207',18,accent)
     for(const x of [-176,294]){ellipse(x,333-x*.093,46,46,ink);ellipse(x,333-x*.093,22,22,accent)}
     star(593,38,117,accent,14,.75)
     ellipse(568,22,7,16,ink);ellipse(611,22,7,16,ink)
     line('M555 50 Q590 96 625 49',8)
     for(const [x,y,r] of [[-275,-272,92],[585,-245,68],[-628,200,66],[-133,-372,35],[611,274,40]])star(x,y,r,accent,4,.26)
     line('M-737 39 L-562 12 M-714 84 L-615 65 M-72 -244 Q-224 -324 -82 -380 M-493 -328 l-42 -46 m67 32 l3 -61 M465 -297 l44 -58',13)
   }
   c.restore()
   c.save()
   if(model.layout===2){c.translate(0,H);c.rotate(-Math.PI/2)}
   const w=model.layout===2?H:W
   const title=get('#copy').value.trim()
   const family=selector.value
   const band=model.layout===1?H-300:0
   c.fillStyle=paper;c.fillRect(0,band,w,300)
   c.fillStyle=titleColor(paper,ink,accent);c.textAlign='center'
   const spacing=Number(get('#tracking').value)/100
   c.letterSpacing=spacing*240+'px'
   c.font='240px '+family
   const scale=Math.min(1,(w-104)/Math.max(1,c.measureText(title).width))
   c.font=240*scale+'px '+family
   c.letterSpacing=spacing*240*scale+'px'
   const metrics=c.measureText(title)
   c.fillText(title,w/2+spacing*120*scale,band+149+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2,w-100)

   c.restore()
   c.drawImage(texture,0,0)
   section.querySelectorAll('[data-key="design"]').forEach((el,i)=>el.textContent=designs[model.shape][i])
   section.querySelectorAll('[data-key]').forEach(el=>el.ariaPressed=String(model[el.dataset.key]===Number(el.dataset.i)))
 }
 selector.onchange=()=>{
   render()
   document.fonts.load('240px '+selector.value).then(render)
 }
 get('#tracking').oninput=e=>{
   get('.spacing output').value=e.target.value+'%'
   render()
 }
 get('#copy').oninput=render
 get('#size').oninput=e=>{model.size=+e.target.value;render()}
 section.querySelectorAll('[data-key]').forEach(el=>el.onclick=()=>{
   const index=Number(el.dataset.i)
   if(el.dataset.key==='palette' && index===model.palette){
     choices[index]=(choices[index]+1)%variants.length
   }
   if(el.dataset.key==='shape'&&model.shape!==index)model.design=0
   model[el.dataset.key]=index
   if(el.dataset.key==='layout'){
     model.x=model.layout===2?.59:.5
     model.y=model.layout===1?.375:model.layout===2?.5:.625
   }
   render()
 })
 get('#mix').onclick=()=>{
   model.seed++
   model.design=Math.floor(Math.random()*3)
   model.shape=(model.shape+1+Math.floor(Math.random()*(shapes.length-1)))%shapes.length
   model.palette=(model.palette+1+Math.floor(Math.random()*4))%5
   render()
 }
 get('#zoom').onclick=e=>{
   const zoomed=get('.monitor').classList.toggle('zoomed')
   e.target.textContent=zoomed?t('Show room','Ver cuarto'):t('Zoom in ⤢','Ampliar ⤢')
 }
 const status=get('.crtStatus'),save=get('#save')
 save.onclick=()=>{
   save.disabled=true
   status.hidden=false
   status.querySelector('b').textContent=t('Downloading…','Descargando…')
   canvas.toBlob(blob=>{
     if(blob){
       const a=document.createElement('a')
       a.href=URL.createObjectURL(blob)
       a.download='pocoloko-'+designs[model.shape][model.design].toLowerCase()+'.png'
       a.click()
       setTimeout(()=>URL.revokeObjectURL(a.href),30000)
     }else status.querySelector('b').textContent=t('Try again','Inténtalo de nuevo')
     setTimeout(()=>{status.hidden=true;save.disabled=false},1700)
   },'image/png')
 }
 const clamp=v=>Math.max(0,Math.min(1,v))
 function position(e){
   const box=canvas.getBoundingClientRect()
   model.x=clamp((e.clientX-box.left)/box.width)
   model.y=clamp((e.clientY-box.top)/box.height)
   render()
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);position(e)}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))position(e)}
 canvas.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault()
   model.x=clamp(model.x+.025*((e.key==='ArrowRight')-(e.key==='ArrowLeft')))
   model.y=clamp(model.y+.025*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
   render()
 }
 render()
 document.fonts.load('176px Archivo').then(render)
}

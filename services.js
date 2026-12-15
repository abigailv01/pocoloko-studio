export function setupServices(section){
 const es=document.documentElement.lang==='es'
 const t=(a,b)=>es?b:a
 const items=[
 [t('Identity & art direction','Identidad y dirección de arte'),t('We give brands a visual voice through lettering, logos and packaging.','Damos voz a las marcas con logotipos, lettering y empaques.'),t('Scratch with the coin to reveal your surprise.','Raspa con la moneda para descubrir tu sorpresa.')],
 [t('Content & campaigns','Contenido y campañas'),t('We bring campaign ideas to life with photography, copy and digital content.','Creamos campañas que combinan fotografía, textos y contenido digital.'),t('Move the lens to bring back the color.','Mueve la lupa para recuperar el color.')],
 [t('Motion & storytelling','Animación y narrativa'),t('We tell stories through video editing, animated identities and title sequences.','Contamos historias con edición de video, identidades animadas y títulos.'),t('Run your finger or cursor through the letters.','Pasa el dedo o el cursor por las letras.')],
 [t('Digital & experiments','Digital y experimentos'),t('We turn code into interactive sites and art that responds to your gestures.','Con código creamos sitios interactivos y arte que responde a tus gestos.'),t('Draw your own ribbon.','Dibuja tu propia cinta.')]]
 section.className='lab experiments'
 section.innerHTML=`<div class="samples"><div class="disciplines"><h2>${t('One studio. <em>Many interests.</em>','Un estudio. <em>Muchas ideas.</em>')}</h2>
 ${items.map(([title,desc],i)=>`<button aria-pressed="false" data-index="${i}"><span>${title}</span></button>`).join('')}<p class="serviceCopy" aria-live="polite"></p></div>
 <div class="sample"><div class="ticket"><div class="prize"><img class="cherry" src="assets/cherries.webp" alt=""><strong>${t('Lucky you!', '¡Qué suerte!')}</strong><span>${t('A free poster is yours.', 'Te ganaste un afiche.')}</span></div><canvas width="900" height="590" tabindex="0"></canvas></div>
 <div class="hint"><a href="#play" hidden>${t('Make my poster ↘','Crear mi afiche ↘')}</a><span></span><div><button class="restart" aria-label="${t('Reset','Reiniciar')}">↻</button></div></div></div></div>`
 const canvas=section.querySelector('canvas'), ctx=canvas.getContext('2d')
 let H=590,coinSize=110
 function fit(){
   const rect=canvas.getBoundingClientRect()
   if(!rect.width||!rect.height)return
   const scale=Math.min(2,devicePixelRatio,2160/Math.max(rect.width,rect.height))
   const w=Math.round(rect.width*scale),h=Math.round(rect.height*scale)
   if(w===canvas.width&&h===canvas.height&&canvas.dataset.fit)return
   canvas.dataset.fit='1'
   coinSize=Math.min(144,Math.max(100,rect.width*.092))
   section.style.setProperty('--quarter',coinSize+'px')
   const old=document.createElement('canvas')
   if(active===0&&strokes){old.width=canvas.width;old.height=canvas.height;old.getContext('2d').drawImage(canvas,0,0)}
   canvas.width=w;canvas.height=h;H=900*h/w
   ctx.setTransform(w/900,0,0,w/900,0,0)
   if(active===0&&(!prize.hidden||strokes)){if(prize.hidden)ctx.drawImage(old,0,0,900,H);last=null}
   else if(active>=0)reset()
 }
 const image=new Image()
 const mono=document.createElement('canvas')
 section.querySelector('.prize').insertAdjacentHTML('beforeend',[[21,48,6],[29,37,2],[77,54,3],[72,35,5],[17,68,2],[84,64,2]].map(([x,y,w],i)=>`<i class="spark" style="--x:${x}%;--y:${y}%;--w:${w}vmin;--delay:${i*50}ms"></i>`).join(''))
 const tabs=[...section.querySelectorAll('[data-index]')]
 const letters=Array.from(t('MOTION','RITMO'))
 const positions=letters.map((letter,i)=>({letter,home:450+(i-(letters.length-1)/2)*132}))
 let active=-1,last=null,raf=0
 function motion(){
   ctx.globalCompositeOperation='source-over'
   ctx.fillStyle='#e9f056';ctx.fillRect(0,0,900,H)
   ctx.font='159px Archivo';ctx.textAlign='center'
   let moving=false
   positions.forEach((p,i)=>{
     p.vx=(p.vx+(p.home-p.x)*.034)*.91
     p.vy=(p.vy+(H*.55+50-p.y)*.034)*.91
     p.x+=p.vx;p.y+=p.vy
     ctx.save();ctx.translate(p.x,p.y);ctx.rotate((p.x-p.home)/300)
     ctx.fillStyle=i%2?'#43251d':'#bf2f11';ctx.fillText(p.letter,0,0);ctx.restore()
     if(Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.x-p.home)+Math.abs(p.y-H*.55-50)>.09)moving=true
   })
   raf=moving?requestAnimationFrame(motion):0
 }
 function lens(x,y){
   if(!mono.width||!image.naturalWidth)return
   const z=Math.max(900/image.width,H/image.height),w=image.width*z,h=image.height*z
   ctx.drawImage(mono,(900-w)/2,(H-h)/2,w,h)
   ctx.save();ctx.beginPath();ctx.arc(x,y,159,0,7);ctx.clip()
   ctx.drawImage(image,(900-w)*.65-.3*x,(H-h)*.65-.3*y,w*1.3,h*1.3);ctx.restore()
   ctx.strokeStyle='#e9f056';ctx.lineWidth=7;ctx.stroke()
 }
 const lab=playground(section,canvas,ctx,t,()=>H)
 const prize=section.querySelector('.hint a')
 // A tap after a long scratch gesture can lose its synthesized click.
 let tap
 prize.addEventListener('touchstart',e=>{tap=e.touches.length===1?e.touches[0]:null},{passive:true})
 prize.addEventListener('touchend',e=>{
   const end=e.changedTouches[0]
   if(tap&&end&&Math.hypot(tap.clientX-end.clientX,tap.clientY-end.clientY)<12){
     e.preventDefault()
     prize.click()
   }
   tap=null
 },{passive:false})
 const hintLabel=section.querySelector('.hint span')
 const meter=document.createElement('canvas')
 meter.width=45
 meter.height=30
 const sample=meter.getContext('2d',{willReadFrequently:true})
 let strokes=0,savedTicket=null
 const coin=document.createElement('i')
 coin.className='coin'
 coin.setAttribute('aria-hidden','true')
 canvas.after(coin)
 function reveal(announce=true){
   if(!prize.hidden)return
   if(announce)document.dispatchEvent(new Event('ticketwin'))
   ctx.clearRect(0,0,900,H)
   section.classList.add('won')
   canvas.setAttribute('aria-label',t('You won a poster!','¡Te ganaste un afiche!'))
   prize.hidden=false
   hintLabel.hidden=true
 }
 function scratch(x,y){
   if(!prize.hidden)return
   const prev=last||{x,y}
   const length=Math.hypot(x-prev.x,y-prev.y)
   if(last&&length<1)return
   const unit=900/canvas.clientWidth
   const radius=Math.max(35,coinSize*.5*unit)
   // Cut the foil with a ridged edge. Opaque ink removes the full alpha in one pass.
   ctx.save()
   ctx.globalCompositeOperation='destination-out'
   ctx.strokeStyle=ctx.fillStyle='#000'
   ctx.lineCap='round'
   ctx.lineWidth=radius*2
   ctx.beginPath()
   ctx.moveTo(prev.x,prev.y)
   ctx.lineTo(x+.1,y)
   ctx.stroke()
   const angle=Math.atan2(y-prev.y,x-prev.x),nx=-Math.sin(angle),ny=Math.cos(angle)
   for(const sign of [-1,1]){
     ctx.beginPath()
     for(let j=0,n=Math.ceil(length/(unit*2));j<=n;j++){
       const f=j/(n||1),d=sign*(radius+unit*(Math.random()*5-1))
       const a=prev.x+(x-prev.x)*f,b=prev.y+(y-prev.y)*f
       ctx.moveTo(a+nx*d,b+ny*d)
       ctx.lineTo(a+nx*(d-sign*6*unit),b+ny*(d-sign*6*unit))
     }
     ctx.lineWidth=unit*2.3;ctx.stroke()
   }
   ctx.restore()
   coin.style.transform='translate('+x/unit+'px,'+y/unit+'px) rotate('+(-12+8*Math.sin(x*.04))+'deg)'
   document.dispatchEvent(new CustomEvent('scratchpaper',{detail:Math.min(1,length/55)}))
   if(++strokes%5===0){
     sample.globalCompositeOperation='copy'
     sample.drawImage(canvas,canvas.width*.15,canvas.height*.28,canvas.width*.7,canvas.height*.57,0,0,45,30)
     const data=sample.getImageData(0,0,45,30).data
     let ink=0
     for(let i=3;i<data.length;i+=4)ink+=data[i]
     if(ink<255*45*30*.29)reveal()
   }
 }
 function reset(){
   section.classList.remove('won')
   if(active===0)canvas.setAttribute('aria-label',items[0][2])
   prize.hidden=true
   hintLabel.hidden=false
   strokes=0
   cancelAnimationFrame(raf);raf=0;last=null;lab.reset(active===3)
   ctx.globalCompositeOperation='source-over'
   ctx.fillStyle='#351e28';ctx.fillRect(0,0,900,H)
   if(active===0){
     const foil=ctx.createLinearGradient(0,H*.2,900,H*.72)
     ;['#9d9ca5','#dddde4','#fdf1dc','#c5c8ce','#b0b4bf','#e6d5c7','#fdf8e9','#aab5c4','#cac3c4'].forEach((col,i)=>foil.addColorStop(i/8,col))
     ctx.fillStyle=foil;ctx.fillRect(0,0,900,H)
     ctx.save()
     ctx.translate(450,H*.56)
     ctx.strokeStyle='#56434558';ctx.lineWidth=.6
     const k=Math.min(1.34,H/570)
     ctx.scale(k,k)
     for(let i=0;i<135;i++){
       ctx.beginPath()
       ctx.ellipse(0,0,335+9*Math.cos(i*.28),142+9*Math.sin(i*.28),.27*Math.sin(i*Math.PI/67)-.1,0,Math.PI*2)
       ctx.stroke()
     }
     ctx.rotate(-.1)
     ctx.fillStyle='#43251d';ctx.textAlign='center';ctx.font='120px Note'
     ctx.fillText(t('Scratch here!','¡Raspa aquí!'),0,29,500)
     ctx.restore()
     ctx.lineWidth=.55;ctx.strokeStyle='#61504d55'
     for(let i=0;i<92;i++){
       ctx.beginPath()
       for(let x=0;x<=902;x+=2){
         const y=H*(i<46?-.07+i*.008:1.12-(i-46)*.008)+28*Math.sin(x*.011+i*.054)+11*Math.sin(x*.019-i*.045)
         ctx.lineTo(x,y)
       }
       ctx.stroke()
     }
     const paper=ctx.getImageData(0,0,canvas.width,canvas.height)
     for(let i=0;i<paper.data.length;i+=4){
       const grain=(Math.random()-.5)*54
       for(let k=0;k<3;k++)paper.data[i+k]+=grain
     }
     ctx.putImageData(paper,0,0)
   }
   if(active===1)lens(470,300)
   if(active===2){positions.forEach(p=>Object.assign(p,{x:p.home,y:H*.55+50,vx:0,vy:0}));motion()}
   if(active===3)lab.start()
 }
 function select(index){
   if(index===active)return
   if(active===0&&strokes){
     const copy=document.createElement('canvas')
     copy.width=canvas.width;copy.height=canvas.height
     copy.getContext('2d').drawImage(canvas,0,0)
     savedTicket={copy,strokes,won:!prize.hidden}
   }
   active=index
   section.dataset.sample=index
   tabs.forEach((button,i)=>button.ariaPressed=String(i===index))
   section.querySelector('.serviceCopy').textContent=items[index][1]
   const hint=items[index][2]
   section.querySelector('.hint span').textContent=hint
   canvas.setAttribute('aria-label',hint)
   reset()
   if(index===0&&savedTicket){
     strokes=savedTicket.strokes
     if(savedTicket.won)reveal(false)
     else {
       ctx.clearRect(0,0,900,H)
       ctx.drawImage(savedTicket.copy,0,0,900,H)
     }
     savedTicket=null
   }
 }
 image.onload=()=>{
   mono.width=image.width;mono.height=image.height
   const gray=mono.getContext('2d')
   gray.filter='grayscale(1)';gray.drawImage(image,0,0)
   if(active===1)reset()
 }
 image.src='assets/campaign.webp'
 const menu=section.querySelector('.disciplines')
 function expand(){section.classList.remove('playing')}
 menu.onpointerenter=expand
 menu.addEventListener('focusin',expand)
 tabs.forEach((button,i)=>{
   button.onpointerenter=e=>{if(e.pointerType==='mouse'&&!(active===0&&strokes&&!section.classList.contains('won')))select(i)}
   button.onclick=()=>{expand();select(i)}
 })
 function draw(x,y){
   section.classList.add('playing')
   if(active===0)scratch(x,y)
   if(active===1)lens(x,y)
   if(active===2){
     positions.forEach(p=>{
       const dx=p.x-x,dy=p.y-50-y,d=Math.hypot(dx,dy)
       if(d<210){p.vx+=Math.sign(dx||1)*(210-d)*.055;p.vy+=Math.sign(dy||1)*(210-d)*.06}
     })
     if(!raf)motion()
   }
   if(active===3)lab.move(x,y)
   last={x,y}
 }
 canvas.onpointerdown=canvas.onpointermove=e=>{
   if(e.pointerType==='touch')section.classList.toggle('touchCoin',active===0)
   if(e.type==='pointerdown'){canvas.setPointerCapture(e.pointerId);if(active===3)lab.press(true)}
   const rect=canvas.getBoundingClientRect()
   const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height
   draw(900*u,H*v)
 }
 canvas.onpointercancel=canvas.onpointerleave=canvas.onpointerup=()=>{section.classList.remove('touchCoin');last=null;if(active===3)lab.press(false)}
 canvas.onkeyup=e=>{if(active===3&&e.key===" ")lab.press(false)}
 canvas.onkeydown=e=>{
   if(!e.key.startsWith('Arrow')&&e.key!==' ')return
   e.preventDefault()
   if(e.key===' '&&active===3)lab.press(true)
   if(e.key===' '&&active===0){reveal();return}
   const dx=45*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),dy=45*((e.key==='ArrowDown')-(e.key==='ArrowUp'))
   draw(Math.max(0,Math.min(900,(last?.x??450)+dx)),Math.max(0,Math.min(H,(last?.y??H*.55)+dy)))
 }
 section.querySelector('.restart').onclick=()=>{expand();reset()}
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)expand()}).observe(section)
 fit()
 select(new URLSearchParams(location.search).has("lab")?3:0)
 new ResizeObserver(fit).observe(canvas)
 section.querySelector('.hint div').insertAdjacentHTML('beforeend',`<a class="leave" href="#logofolio" aria-label="${t('Continue','Continuar')}">↓</a>`)

}

function playground(section,canvas,c,t,height){
 let H
 const scenes=[
  ['silk',t('Silk','Seda'),t('Move to sculpt. Hold to twist.','Mueve para esculpir. Mantén pulsado para retorcer.')],
  ['garden',t('Garden','Jardín'),t('Brush the flowers. Hold to make a whirlpool.','Roza las flores. Mantén pulsado para crear un remolino.')],
  ['prism',t('Prism','Prisma'),t('Draw in mirrors. Hold to change the ink.','Dibuja en espejo. Mantén pulsado para cambiar la tinta.')]
 ]
 const bar=document.createElement('div')
 bar.className='sceneBar'
 bar.innerHTML=scenes.map(([id,label],i)=>`<button data-scene="${id}">${label}</button>`).join('')+`<button class="snapshot">${t('Save','Guardar')} ↓</button>`
 canvas.parentNode.after(bar)
 scenes.forEach((scene,i)=>bar.children[i].onclick=()=>{mode=i;start()})
 bar.lastChild.onclick=()=>{
  const a=document.createElement('a')
  a.download='pocoloko-'+scenes[mode][0]+'.png'
  a.href=canvas.toDataURL()
  a.click()
 }
 const {cos,sin,PI}=Math,tau=PI*2
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let mode=0,enabled=false,visible=false,frame=0,down=false,phase=0,force=0,x,y,tx,ty,prev,flowers,ink=0,time=0
 const colors=['#ff552f','#ffa8cb','#ecfa49','#b1eaff','#b295ff','#fff3d9']
 const beads=[]
 function bead(i){
  if(beads[i])return beads[i]
  const tile=document.createElement('canvas')
  tile.width=tile.height=156
  const g=tile.getContext('2d'),gradient=g.createRadialGradient(51,36,1,78,78,77)
  const hue=(i*5+330)%360
  ;[[0,'#fffdec'],[.12,`hsl(${hue+28} 100% 87%)`],[.38,`hsl(${hue} 99% 67%)`],[.74,`hsl(${hue-27} 95% 48%)`],[.92,`hsl(${hue-49} 87% 29%)`],[1,`hsl(${hue-80} 95% 80%)`]].forEach(([a,b])=>gradient.addColorStop(a,b))
  g.fillStyle=gradient;g.beginPath();g.arc(78,78,77,0,tau);g.fill()
  return beads[i]=tile
 }
 function ground(color){
  c.fillStyle=color;c.fillRect(0,0,900,H)
 }
 function silk(){
  ground('#261523')
  const a=(x-450)/450,b=(y-H*.5)/(H*.5)
  for(let i=0;i<=760;i++){
   const u=i/760,k=u*tau,angle=k*(3+force*3)+phase
   const r=88+45*cos(2*k+b*3)
   const px=450+265*sin(k+a*.7)+r*cos(angle)+a*100
   const py=H*(.53+.23*sin(2*k+.35+b))+r*sin(angle)+b*H*.12
   const radius=(39+24*cos(angle+.8)+16*force)*Math.min(1,.3+u*6)
   const shade=Math.floor(72*(.47+.43*cos(k+phase*.35)+.08*sin(17*k)))
   c.drawImage(bead(shade),px-radius,py-radius,2*radius,2*radius)
  }
 }
 function garden(dt){
  ground('#351e28')
  for(const f of flowers){
   const dx=f.x-x,dy=f.y-y,d=Math.hypot(dx,dy)+1
   const pull=Math.max(0,1-d/(190+force*260))
   const push=pull*(10-15*force),spin=force*pull*10
   f.vx=(f.vx+dt*((f.h-f.x)*.045+(dx*push-dy*spin)/d))*.86**dt
   f.vy=(f.vy+dt*((f.k-f.y)*.045+(dy*push+dx*spin)/d))*.86**dt
   f.x+=dt*f.vx;f.y+=dt*f.vy
   c.save();c.translate(f.x,f.y);c.rotate(f.h+phase*.15+f.vx*.09)
   c.fillStyle=f.color
   c.beginPath()
   for(let j=0;j<f.petals;j++){
    c.rotate(tau/f.petals);c.moveTo(0,0);c.ellipse(f.size*.55,0,f.size*.56,f.size*.24,0,0,tau)
   }
   c.fill()
   c.fillStyle=f.core;c.beginPath();c.arc(0,0,f.size*.32,0,tau);c.fill()
   c.restore()
  }
 }
 function mirror(px,py,width,color){
  c.save();c.translate(450,H*.5)
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round'
  c.beginPath()
  for(let i=0;i<8;i++){
   c.rotate(PI/4)
   for(const sign of [-1,1]){
    c.moveTo(sign*prev.x,prev.y);c.lineTo(sign*px,py)
   }
  }
  c.stroke();c.restore();prev={x:px,y:py}
 }
 function start(){
  H=height()
  enabled=true;phase=force=ink=0;down=false
  x=tx=485;y=ty=H*.5
  section.dataset.mode=scenes[mode][0]
  bar.hidden=false
  scenes.forEach((s,i)=>bar.children[i].setAttribute('aria-pressed',i===mode))
  section.querySelector('.hint span').textContent=scenes[mode][2]
  canvas.setAttribute('aria-label',scenes[mode][2])
  if(mode===0)silk()
  if(mode===1){
   flowers=Array.from({length:18*(Math.ceil(H/51)+1)},(_,i)=>{
    const h=(i%18)*54+Math.random()*22-18,k=Math.floor(i/18)*51+Math.random()*22-20
    return {x:h,y:k,h,k,vx:0,vy:0,size:11+Math.random()*21,color:colors[Math.floor(Math.random()*6)],core:i%3?'#351e28':'#ff6431',petals:5+i%5}
   })
   garden(0)
  }
  if(mode===2){
   ground('#231832')
   prev={x:0,y:0}
   for(let i=1;i<480;i++){
    const a=i*.027,r=i*Math.max(.92,H/850)
    mirror(r*cos(a),r*sin(a),3+2*sin(a*7),colors[Math.floor(i/65)%6])
   }
   prev=null
  }
  wake()
 }
 function tick(now){
  frame=0
  if(!enabled||!visible||document.hidden||mode===2||reduced.matches)return
  const dt=Math.min(2,(now-time)/16.67)
  time=now
  x+=(tx-x)*(1-.88**dt);y+=(ty-y)*(1-.88**dt)
  force+=(Number(down)-force)*(1-.9**dt)
  phase+=dt*(.009+.052*force)
  if(mode===0)silk();else garden(dt)
  wake()
 }
 function wake(){
  if(enabled&&visible&&!frame&&!document.hidden&&!reduced.matches&&mode!==2)frame=requestAnimationFrame(tick)
 }
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(canvas)
 document.addEventListener('visibilitychange',wake)
 reduced.addEventListener('change',wake)
 return {
  start,
  reset(){enabled=false;bar.hidden=true;delete section.dataset.mode;cancelAnimationFrame(frame);frame=0},
  press(v){if(v&&!down)ink++;down=v;if(!v)prev=null},
  move(px,py){
   tx=px;ty=py
   if(mode===2){
    const a=px-450,b=py-H*.5
    if(!prev)prev={x:a,y:b}
    const speed=Math.hypot(a-prev.x,b-prev.y)
    if(speed<.1)return
    c.fillStyle='#2318320a';c.fillRect(0,0,900,H)
    mirror(a,b,(down?17:5)+Math.min(12,speed*.25),colors[ink%6])
   }else if(reduced.matches){
    x=px;y=py;force=Number(down)
    if(mode===0)silk();else garden(1)
   }
  }
 }
}

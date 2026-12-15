// Keep the sound context inside the visitor's initial gesture on mobile.
function makeSound(toggle) {
  let context, enabled = true, cloth, stopTimer
  const playing = new Set()
  const load = path => fetch(path).then(r => r.arrayBuffer()).catch(() => null)
  const samples = { scratch: load('assets/scratch.mp3'), click: load('assets/click.wav'), splat: load('assets/splat.mp3'), wipe: load('assets/wipe.mp3') }
  const buffers = {}
  function unlock() {
    if (!enabled || !window.AudioContext) return
    if (!context) {
      context = new AudioContext()
      for (const [name, bytes] of Object.entries(samples)) {
        bytes.then(data => data && context.decodeAudioData(data))
          .then(buffer => { buffers[name] = buffer }).catch(() => {})
      }
    }
    context.resume().catch(() => {})
  }
  function play(name, volume) {
    if (!enabled || !context || !buffers[name]) return
    const source = context.createBufferSource()
    const gain = context.createGain()
    source.buffer = buffers[name]
    source.loop = name === 'wipe' || name === 'scratch'
    source.connect(gain).connect(context.destination)
    gain.gain.value = volume
    source.onended = () => playing.delete(source)
    playing.add(source)
    source.start()
    return { source, gain }
  }
  function chime(){
    unlock()
    if(!enabled||!context)return
    stopWipe()
    const now=context.currentTime
    for(const [i,f] of [659.25,987.77,1318.51].entries()){
      for(const [partial,level] of [[1,.105],[2.01,.024],[3.91,.008]]){
        const bell=context.createOscillator(),gain=context.createGain()
        const t=now+i*.09
        bell.frequency.value=f*partial
        gain.gain.setValueAtTime(0,t)
        gain.gain.linearRampToValueAtTime(level,t+.007)
        gain.gain.exponentialRampToValueAtTime(.0001,t+.9/Math.sqrt(partial))
        bell.connect(gain).connect(context.destination)
        playing.add(bell)
        bell.onended=()=>playing.delete(bell)
        bell.start(t);bell.stop(t+1)
      }
    }
  }
  function stopWipe() {
    clearTimeout(stopTimer)
    if (!cloth) return
    const t = context.currentTime
    cloth.gain.gain.setTargetAtTime(0, t, .027)
    cloth.source.stop(t + .12)
    cloth = null
  }
  function wipe(speed, sample = 'wipe') {
    if (!cloth) cloth = play(sample, sample === 'scratch' ? .42 : .19)
    if (!cloth) return
    cloth.source.playbackRate.setTargetAtTime(.92 + speed * .22, context.currentTime, .08)
    clearTimeout(stopTimer)
    stopTimer = setTimeout(stopWipe, 105)
  }
  function stop() {
    stopWipe()
    for (const source of playing) source.stop()
    playing.clear()
  }
  toggle.setAttribute('aria-pressed', 'true')
  toggle.addEventListener('click', () => {
    enabled = !enabled
    toggle.setAttribute('aria-pressed', String(enabled))
    if (enabled) unlock()
    else stop()
  })
  return {unlock, chime, play, wipe, stop, stopWipe}
}

function layer(size, reads = false) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return canvas.getContext('2d', {willReadFrequently: reads})
}

const size = 1280, mid = size / 2
const tau = Math.PI * 2

// Build the wet border and detached beads once, before the button is pressed.
function stampPlate(logo) {
  const plate = layer(size, true)
  const w = 960, h = w * logo.naturalHeight / logo.naturalWidth
  plate.drawImage(logo, mid-w/2, mid-h/2, w, h)
  const pixels = plate.getImageData(0, 0, size, size).data
  let seed = 457
  const random = () => ((seed = (1664525*seed + 1013904223) >>> 0) / 4294967296)
  plate.fillStyle = '#43251D'
  for (let i=0; i<14; i++) {
    const a = tau * (i + random() * .75) / 14
    const dx = Math.cos(a), dy = Math.sin(a)
    let d = mid-30
    while (d > 0 && pixels[(Math.floor(mid+dy*d)*size+Math.floor(mid+dx*d))*4+3] < 220) d--
    if (!d) continue
    const length = 26 + random() * 74
    for (let j=0; j<3; j++) {
      const r = (7 + random()*11)/(1+j*1.85)
      const reach = d + length + j*22, offset = (random()-.5)*44
      const x = dx*reach - dy*offset, y = dy*reach + dx*offset
      if (Math.abs(x)>600 || Math.abs(y)>520 || y>365 && Math.abs(x)<330) continue
      plate.beginPath()
      plate.ellipse(mid+x, mid+y, r*(1+random()*.8), r, a, 0, tau)
      plate.fill()
    }
  }
  const rim = layer(mid), relief = layer(mid)
  relief.drawImage(plate.canvas, 0, 0, mid, mid)
  function edge(x,y,blur,color) {
    rim.globalCompositeOperation = 'copy'
    rim.drawImage(relief.canvas,0,0)
    rim.globalCompositeOperation = 'destination-out'
    rim.drawImage(relief.canvas,x,y)
    rim.globalCompositeOperation = 'source-in'
    rim.fillStyle = color
    rim.fillRect(0,0,mid,mid)
    relief.globalCompositeOperation = 'source-atop'
    relief.filter = 'blur(' + blur + 'px)'
    relief.drawImage(rim.canvas,0,0)
    relief.filter = 'none'
  }
  edge(-4,-7,2,'rgba(22,3,0,.8)')
  edge(6,9,4,'rgba(255,219,190,.35)')
  edge(2,3,.8,'rgba(255,249,235,.89)')
  edge(-1,-1,.5,'rgba(255,220,207,.32)')
  relief.globalCompositeOperation = 'destination-over'
  relief.shadowBlur = 6
  relief.shadowOffsetY = 5
  relief.shadowColor = 'rgba(27,6,0,.32)'
  relief.drawImage(relief.canvas,0,0)
  relief.globalCompositeOperation = 'destination-out'
  relief.filter = 'blur(11px)'
  relief.drawImage(plate.canvas,0,0,mid,mid)
  plate.drawImage(relief.canvas,0,0,size,size)
  return plate.canvas
}

export function setupEffects() {
  const byId = id => document.getElementById(id)
  const scene = byId('inicio'), press = byId('press'), cap = byId('cap')
  const canvas = byId('paint'), clear = byId('clear')
  const sound = makeSound(byId('audio'))
  document.addEventListener('pointerdown', sound.unlock, {once:true})
  document.addEventListener('keydown', sound.unlock, {once:true})
  document.addEventListener('ticketwin',sound.chime)
  document.addEventListener('scratchpaper', e => {
    sound.unlock()
    sound.wipe(e.detail,'scratch')
  })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const out = canvas.getContext('2d')
  const wet = layer(size), meter = layer(104,true)
  const logo = new Image()
  logo.src = 'assets/logo.svg'
  const prepared = logo.decode().then(() => stampPlate(logo)).catch(() => null)
  let stage, frame, last, dirty, start, zoom, cx, cy, total, depression
  let hit, click, held = false, hover = false

  function state(value) {
    scene.dataset.state = value
    press.disabled = value !== 'ready'
  }
  function resist() {
    if (press.disabled || reduced.matches) return
    cap.style.transition = 'translate 130ms cubic-bezier(.2,.68,.2,1),filter 175ms'
    cap.style.translate = held ? '0 4%' : hover ? '0 1.6%' : '0 0'
    cap.style.filter = hover ? 'brightness(1.06) saturate(1.08)' : ''
  }
  press.addEventListener('pointerenter', () => { hover = true; resist() })
  press.addEventListener('pointerleave', () => { hover = false; resist() })
  press.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    sound.unlock()
    held = true
    resist()
  })
  function release() {
    if (!held) return
    held = false
    resist()
  }
  for (const type of ['pointerup','pointercancel','blur']) window.addEventListener(type,release)
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const density = Math.min(devicePixelRatio,2,2400/Math.max(w,h))
    canvas.width = Math.round(w*density)
    canvas.height = Math.round(h*density)
    zoom = Math.min(w*.785/960,h*.545/852)
    cx = w*.5
    cy = h*.46
    out.setTransform(density*zoom,0,0,density*zoom,density*cx,density*cy)
    last = null
    if (stage) schedule()
  }
  new ResizeObserver(resize).observe(canvas)
  function coverage() {
    meter.globalCompositeOperation = 'copy'
    meter.drawImage(wet.canvas,0,0,104,104)
    const data = meter.getImageData(0,0,104,104).data
    let alpha = 0
    for (let i=3;i<data.length;i+=4) alpha += data[i]
    return alpha
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  function showWork(){
    const work=byId('work')
    if(work)window.scrollTo({top:scrollY+work.getBoundingClientRect().top,behavior:'instant'})
    return work
  }
  function settle(focus=true) {
    sound.stopWipe()
    clearTimeout(hit)
    clearTimeout(click)
    stage = last = null
    depression?.cancel()
    hover = held = false
    state('ready')
    resist()
    if(!focus)return
    const work=showWork()
    if(work){
      work.tabIndex=-1
      work.focus({preventScroll:true})
    }
  }
  // Yield to deliberate navigation, including the browser's back button.
  window.addEventListener('scroll',()=>{
    if(stage && Math.abs(byId('work')?.getBoundingClientRect().top)>4) settle(false)
  },{passive:true})
  scene.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
    if(stage||scene.dataset.state==='pressing')settle(false)
  }))
  function finish() {
    if (scene.dataset.state === 'pressing') {
      clearTimeout(hit)
      clearTimeout(click)
      settle()
    } else if (stage && stage !== 'finish') {
      stage = 'finish'
      start = performance.now()
      schedule()
    }
  }
  function render(now) {
    frame = 0
    if (!stage || !zoom) return
    out.clearRect(-size,-size,2*size,2*size)
    const ms = Math.max(0,now-start)
    if (stage === 'impact' && ms<390 && !reduced.matches) {
      // A ragged contact front travels from the centre. Lower bands arrive later.
      const p = Math.min(1,(ms+15)/159)
      const radius = 68 + 780*(1-(1-p)**2)
      out.save()
      out.beginPath()
      for (let i=0;i<160;i++) {
        const a = tau*i/160
        const r = radius*(1+.09*Math.sin(7*a)+.054*Math.cos(13*a)+.033*Math.sin(23*a))
        out.lineTo(r*Math.cos(a),r*Math.sin(a))
      }
      out.closePath()
      out.clip()
      const recoil = t => Math.sin(t/39)*Math.exp(-t/102)*(1-ms/390)
      out.rotate(-.09*recoil(ms))
      for (let y=0;y<size;y+=16) {
        const k = recoil(Math.max(0,ms-69*y/size))
        const width = size*(1+.24*k)
        out.drawImage(wet.canvas,0,y,size,16,-width/2+k*38,y-mid,width,16.5)
      }
      out.restore()
      schedule()
      return
    }
    if (stage === 'impact') stage = 'wipe'
    if (stage === 'finish') {
      const p = reduced.matches ? 1 : Math.min(1,ms/410)
      scene.style.setProperty('--veil',Math.min(parseFloat(scene.style.getPropertyValue('--veil')),82*(1-p))+'%')
      scene.classList.add('cleaning')
      if (p>=1) return settle()
      out.save()
      out.beginPath()
      const edge = size*(1.52*(1-(1-p)**2)-.76)
      out.moveTo(mid,-mid)
      for (let y=-mid;y<=mid;y+=4) {
        out.lineTo(edge-y*.3+Math.sin(y*.014)*19+Math.sin(y*.42)*5,y)
      }
      out.lineTo(mid,mid)
      out.clip()
      out.drawImage(wet.canvas,-mid,-mid)
      out.restore()
      schedule()
      return
    }
    out.drawImage(wet.canvas,-mid,-mid)
    if (dirty) {
      dirty = false
      const remaining=coverage()/total
      scene.style.setProperty('--veil',Math.max(0,(remaining-.10)/.90)*82+'%')
      scene.classList.toggle('cleaning',remaining<.84)
      if(remaining<=.10)finish()
    }
  }
  function wipe(event) {
    if (stage !== 'wipe' || !event.isPrimary || !zoom) return
    if (event.type==='pointerdown') canvas.setPointerCapture(event.pointerId)
    const rect = canvas.getBoundingClientRect()
    const x = mid+(event.clientX-rect.left-cx)/zoom
    const y = mid+(event.clientY-rect.top-cy)/zoom
    const time = event.timeStamp
    const from = last || {x,y,time}
    const dx = x-from.x, dy = y-from.y, length = Math.hypot(dx,dy)
    const speed = Math.min(1,length*zoom/Math.max(1,time-from.time)/2)
    const pressure = event.pointerType==='pen' ? .65+event.pressure : 1
    const r = Math.min(118,Math.max(70,51/zoom))*pressure*(1-.17*speed)
    last = {x,y,time,r}
    if (Math.min(from.x,x)>size+r || Math.max(from.x,x)<-r ||
        Math.min(from.y,y)>size+r || Math.max(from.y,y)<-r) return
    wet.globalCompositeOperation = 'destination-out'
    wet.lineCap = 'round'
    // Continuous clear core with translucent fibres left along both edges.
    for (const [width,alpha] of [[1.09,.09],[1.025,.19],[.965,.38],[.91,1]]) {
      wet.globalAlpha = alpha
      wet.lineWidth = 2*r*width
      wet.beginPath()
      wet.moveTo(from.x,from.y)
      wet.lineTo(x+.01,y)
      wet.stroke()
    }
    if (length>2) {
      wet.globalAlpha = .46
      wet.lineWidth = r*.013
      wet.beginPath()
      for (let i=-4;i<=4;i++) {
        if (!i) continue
        const factor = Math.sign(i)*(.91+Math.abs(i)*.04)/length
        const a = factor*(from.r||r), b = factor*r*(.988+Math.random()*.024)
        wet.moveTo(from.x+dy*a,from.y-dx*a)
        wet.lineTo(x+dy*b,y-dx*b)
      }
      wet.stroke()
      sound.wipe(speed)
    }
    dirty = true
    schedule()
  }
  for (const type of ['pointermove','pointerdown']) canvas.addEventListener(type,wipe)
  for (const type of ['pointerup','pointercancel','pointerleave']) {
    canvas.addEventListener(type,()=>{last=null; sound.stopWipe()})
  }
  press.addEventListener('click',()=>{
    if (scene.dataset.state!=='ready') return
    sound.unlock()
    state('pressing')
    if (!reduced.matches) {
      const initial = getComputedStyle(cap).translate
      cap.style.transition = cap.style.translate = cap.style.filter = ''
      depression = cap.animate([
        {translate:initial,offset:0,easing:'cubic-bezier(.5,.1,.75,.38)'},
        {translate:'0 7.5%',offset:.14,easing:'ease-out'},
        {translate:'0 7%',offset:.2},
        {translate:'0 7%',offset:.7,easing:'cubic-bezier(.23,.71,.4,1)'},
        {translate:'0 -.24%',offset:.91},
        {translate:'0 0'}
      ],650)
    }
    click = setTimeout(()=>sound.play('click',.86),reduced.matches?16:89)
    hit = setTimeout(async()=>{
      const plate = await prepared
      if (scene.dataset.state!=='pressing') return
      if (!plate) return settle()
      sound.play('splat',.83)
      scene.style.setProperty('--veil','82%')
      scene.classList.remove('cleaning')
      state('paint')
      showWork()
      resize()
      wet.globalAlpha = 1
      wet.globalCompositeOperation = 'copy'
      wet.drawImage(plate,0,0)
      total = coverage()
      dirty = false
      stage = 'impact'
      start = performance.now()
      schedule()
      clear.focus({preventScroll:true})
    },reduced.matches?205:545)
  })
  clear.addEventListener('click',finish)
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !document.querySelector('dialog[open]')) finish()
  })
  state('ready')
}

const id = name => document.getElementById(name)
const html = document.documentElement
const lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('language') || navigator.language.slice(0,2)
const es = lang === 'es'
html.lang = es ? 'es' : 'en'
function translate(element) {
  if(es) element.querySelectorAll('[data-es]').forEach(el=>el.textContent=el.dataset.es)
}
translate(document)
id('language').innerHTML=es?'EN / <u>ES</u>':'<u>EN</u> / ES'
id('language').onclick=()=>{
  const url=new URL(location.href)
  const value=es?'en':'es'
  url.searchParams.set('lang',value)
  localStorage.setItem('language',value)
  location.assign(url)
}
const menu=id('menu')
function toggleMenu(open){
  menu.setAttribute('aria-expanded',open)
  id('links').classList.toggle('show',open)
  menu.textContent=open?'×':'☰'
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')==='false')
document.addEventListener('click',e=>{if(e.target!==menu)toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
const media=matchMedia('(prefers-color-scheme:dark)')
const theme=id('theme')
theme.value=localStorage.getItem('pocoTheme')||'system'
function updateTheme(){
  const dark=theme.value==='system'?media.matches:theme.value==='dark'
  html.dataset.theme=dark?'dark':'light'
  id('base').src=dark?'assets/4.webp':'assets/2.webp'
  id('cap').src=dark?'assets/cap4.webp':'assets/cap2.webp'
}
theme.onchange=()=>{localStorage.setItem('pocoTheme',theme.value);updateTheme()}
media.addEventListener('change',updateTheme)
updateTheme()
new MutationObserver(()=>{
  id('audio').querySelector('b').textContent=id('audio').ariaPressed==='true'?'On':'Off'
}).observe(id('audio'),{attributes:true,attributeFilter:['aria-pressed']})
import('./effects.js').then(m=>m.setupEffects())
import('./fonts.js').then(m=>m.setupType(id('typeDialog')))
async function mount(){
  if(es) await import('./spanish.js')
  else await import('./original.js')
  while(!id('serviceSlot')) await new Promise(requestAnimationFrame)
  setupContact(id('contactSlot'))
  id('aboutSlot').append(id('about').content.cloneNode(true))
  translate(id('aboutSlot'))
  for(const [name,slot] of [['services','serviceSlot'],['play','playSlot']]){
    const section=document.createElement('section')
    section.id=name
    id(slot).append(section)
  }
  await Promise.all([import('./services.js').then(m=>m.setupServices(id('services'))),import('./play.js').then(m=>m.setupPlay(id('play')))])
  if(location.hash) id(location.hash.slice(1))?.scrollIntoView()
  if(new URLSearchParams(location.search).has("stats"))setupMeters()
}
mount()

function setupContact(container){
  const t=(en,spanish)=>es?spanish:en
  const disciplines=t(['Visual identity','Content & campaigns','Motion & editing','Digital experiences'],['Identidad visual','Contenido y campañas','Animación y edición','Experiencias digitales'])
  const labels=t(['Your name','Email','Your idea','Budget','Timeline','Services'],['Tu nombre','Correo','Tu idea','Presupuesto','Fechas','Servicios'])
  const recipient=document.body.dataset.contact || ''
  const subject=t('Project inquiry · Pocoloko Studio','Consulta de proyecto · Pocoloko Studio')
  container.innerHTML=`
  <section id="contact" class="inquiry" aria-labelledby="inquiry-title">
    <div class="inquiry-copy">
      <p class="eyebrow">${t('Contact','Contacto')}</p>
      <h2 id="inquiry-title">${t('What’s on<br><span class="serif">your mind?</span>','¿Qué tienes<br><span class="serif">en mente?</span>')}</h2>
      <p>${t('A rough idea is enough. Start with what you want to make and who it’s for.','Una primera idea basta. Cuéntanos qué quieres crear y para quién.')}</p>
    <a class="directContact" href="mailto:${recipient}">${recipient} ↗</a>
    </div>
    <form>
      <label>${labels[0]}<input name="name" autocomplete="name" required placeholder="${t('First and last name','Nombre y apellido')}"></label>
      <label>${labels[1]}<input name="email" type="email" autocomplete="email" required placeholder="${t('you@example.com','tu@ejemplo.com')}"></label>
      <label class="inquiry-description">${labels[2]}<textarea name="description" rows="3" required placeholder="${t('We’re launching a coffee brand and need…','Vamos a lanzar una marca de café y necesitamos…')}"></textarea></label>
      <details>
        <summary>${t('Services, budget and dates','Servicios, presupuesto y fechas')} <small>${t('Optional','Opcional')}</small></summary>
        <fieldset><legend>${t('Choose any that apply','Elige los que necesites')}</legend>
          <div class="inquiry-types">${disciplines.map(label=>`<label><input type="checkbox" name="service" value="${label}"><span>${label}</span></label>`).join('')}</div>
        </fieldset>
        <div class="terms">
          <label>${labels[3]}<input name="budget" placeholder="${t('Amount and currency','Monto y moneda')}"></label>
          <label>${labels[4]}<input name="timeline" placeholder="${t('Ideal launch date','Fecha ideal de lanzamiento')}"></label>
        </div>
      </details>
      <div class="inquiry-action">
        <button type="submit">${t('Review message','Revisar mensaje')} →</button>
        <p>${t('Preview your message before choosing how to share it.','Podrás revisar el mensaje antes de elegir cómo compartirlo.')}</p>
      </div>
    </form>
    <div class="messageReview" hidden>
      <h3 tabindex="-1">${t('Your message','Tu mensaje')}</h3>
      <pre tabindex="0"></pre>
      <button type="button" class="editBrief">← ${t('Edit details','Editar datos')}</button>
      <div class="inquiry-action">
        <button class="mailBrief">${t('Open email','Abrir correo')} ↗</button>
        <button class="copyBrief">${t('Copy','Copiar')}</button>
        <button class="saveBrief">${t('Download','Descargar')} ↓</button>
      </div>
      <p role="status"></p>
    </div>
  </section>`
  const get=selector=>container.querySelector(selector)
  const form=get('form'), review=get('.messageReview'), text=get('pre')
  const info=get('[role=status]')
  function describe(){
    info.textContent=recipient
      ? t('Send from your email app to ','Envía desde tu correo a ')+recipient
      : t('Add the recipient in your email app, or copy the message to share it.','Añade el destinatario en tu correo o copia el mensaje para compartirlo.')
  }
  for(const field of [form.elements.name,form.elements.description]){
    field.oninput=()=>field.setCustomValidity(field.value && !field.value.trim()?t('Please enter text.','Escribe un texto.'):'' )
  }
  function showReview(visible){
    form.hidden=visible
    review.hidden=!visible
    const focus=visible?get('h3'):form.elements.name
    focus.focus({preventScroll:true})
    if(focus.getBoundingClientRect().top<0)focus.scrollIntoView({block:'center'})
  }
  form.onsubmit=e=>{
    e.preventDefault()
    const data=new FormData(form)
    const value=field=>data.getAll(field).join(', ').trim()
    const extras=['budget','timeline','service'].map((key,i)=>value(key)&&labels[i+3]+': '+value(key)).filter(Boolean)
    text.textContent=[t('Hello Pocoloko!','¡Hola, Pocoloko!'),value('description'),extras.join('\n'),value('name')+'\n'+value('email')].filter(Boolean).join('\n\n')
    describe()
    showReview(true)
  }
  get('.editBrief').onclick=()=>showReview(false)
  get('.mailBrief').onclick=()=>{
    describe()
    location.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text.textContent)
  }
  get('.copyBrief').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(text.textContent)
      info.textContent=t('Message copied.','Mensaje copiado.')
    }catch{
      const range=document.createRange()
      range.selectNodeContents(text)
      const selection=window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      info.textContent=t('Text selected. Use Copy on your device.','Texto seleccionado. Usa Copiar en tu dispositivo.')
    }
  }
  get('.saveBrief').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([text.textContent],{type:'text/plain;charset=utf-8'}))
    link.download='pocoloko-project-brief.txt'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
}

function setupMeters(){
 const t=(a,b)=>es?b:a
 const sections=['inicio','work','services','logofolio','play','studio','contact'].map(id)
 const names={inicio:t('Intro','Inicio'),work:t('Projects','Proyectos'),logofolio:'Logofolio',play:t('Workshop','Taller'),studio:t('About','Nosotros'),contact:t('Contact','Contacto'),
  0:t('Identity','Identidad'),1:t('Campaigns','Campañas'),2:t('Motion','Animación'),silk:t('Silk','Seda'),garden:t('Garden','Jardín'),prism:t('Prism','Prisma')}
 const toggle=document.createElement('button'),panel=document.createElement('dialog')
 toggle.id='meterToggle';toggle.textContent=t('Metrics','Métricas')
 panel.id='meters'
 panel.innerHTML=`<strong>${t('Time in this tab','Tiempo en esta pestaña')}</strong>
 <p>${t('Visible time goes to the section covering the most screen space. Active time includes the two seconds after each gesture or keypress.','El tiempo visible se asigna a la sección que ocupa más pantalla. El tiempo activo incluye los dos segundos posteriores a cada gesto o tecla.')}</p>
 <table><thead><tr><th>${t('Section','Sección')}</th><th>Visible (s)</th><th>${t('Active','Activo')} (s)</th></tr></thead><tbody></tbody></table>
 <button>${t('Close','Cerrar')}</button><button>CSV ↓</button><button>${t('Reset','Reiniciar')}</button>`
 document.body.append(toggle,panel)
 const key='poco-session-v1'
 let totals=JSON.parse(sessionStorage.getItem(key)||'{}'),last=performance.now(),until=0,target='',held=false
 function area(el){const r=el.getBoundingClientRect();return Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))}
 function label(el){return el.id==='services'?(el.dataset.mode||el.dataset.sample):el.id}
 function sample(){
  const now=performance.now(),dt=now-last
  last=now
  if(panel.open||document.hidden||!document.hasFocus()||dt>1000)return
  let best=0,current
  for(const el of sections){
   const score=area(el)
   if(score>best){best=score;current=el}
  }
  if(document.querySelector('.fullSample[open]'))current=id('services')
  if(!current)return
  const name=label(current),row=totals[name]??=[0,0]
  row[0]+=dt
  if(name===target&&(held||now<until))row[1]+=dt
 }
 function input(e){
  if(!e.isTrusted||panel.open)return
  const section=sections.find(el=>el.contains(e.target))
  if(!section)return
  if(section.id==='services'&&!e.target.closest('canvas,button,a'))return
  target=label(section);until=performance.now()+2000
  if(e.type==='pointerdown')held=true
 }
 for(const event of ['pointermove','pointerdown','keydown'])document.addEventListener(event,input,{passive:true})
 for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>{held=false})
 setInterval(sample,200)
 const save=()=>sessionStorage.setItem(key,JSON.stringify(totals))
 window.addEventListener('pagehide',save)
 function rows(){
  return Object.entries(names).map(([name,title])=>[title,...(totals[name]||[0,0]).map(n=>(n/1000).toFixed(1))]).sort((a,b)=>b[1]-a[1])
 }
 function render(){panel.querySelector('tbody').innerHTML=rows().map(row=>'<tr><td>'+row.join('</td><td>')+'</td></tr>').join('')}
 toggle.onclick=()=>{sample();save();render();panel.showModal()}
 const [close,download,reset]=panel.querySelectorAll('button')
 close.onclick=()=>panel.close()
 download.onclick=()=>{
  const a=document.createElement('a')
  a.download='pocoloko.csv'
  a.href='data:text/csv;charset=utf-8,'+encodeURIComponent('\ufeffsection,visible_s,active_s\n'+rows().map(row=>row.join(',')).join('\n'))
  a.click()
 }
 reset.onclick=()=>{totals={};save();render()}
}

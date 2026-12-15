const families=[
 ['Instrument Serif','Editorial','Studio',1,400],
 ['Fraunces','Fraunces','Studio',.72,500],
 ['Bricolage Grotesque','Bricolage','Studio',.71,700],
 ['Bodoni Moda','Bodoni','Space',.71,500],
 ['Archivo Black','Archivo','Plex',.56,400],
 ['Shrikhand','Shrikhand','Nunito',.59,400],
 ['Antonio','Antonio','Plex',.9,700],
 ['Space Grotesk','Space','Studio',.67,600],
 ['Lilita One','Lilita','Nunito',.66,400],
 ['Comfortaa','Comfortaa','Studio',.61,700]
]
export function setupType(dialog){
 const root=document.documentElement
 const es=root.lang==='es'
 let current=Number(localStorage.getItem('pair'))||0
 let trial=current
 const bodyNames={Studio:'DM Sans',Plex:'IBM Plex Mono',Nunito:'Nunito',Space:'Space Grotesk'}
 dialog.innerHTML='<div class="typeHead"><h2>'+(es?'Tipografías':'Typefaces')+'</h2><button aria-label="'+(es?'Cerrar':'Close')+'">×</button></div><div class="pairs"></div>'
 const list=dialog.querySelector('.pairs')
 function preview(index){
   trial=index
   const [,display,body,scale,weight]=families[index]
   root.style.setProperty('--display',display)
   root.style.setProperty('--body',body)
   root.style.setProperty('--scale',scale)
   root.style.setProperty('--weight',weight)
   root.dataset.type=display
   for(const el of list.children)el.ariaPressed=String(el===list.children[index])
 }
 families.forEach(([label,font,body,scale,weight],index)=>{
   const btn=document.createElement('button')
   btn.innerHTML='<span>'+(es?'Curiosidad':'Curiosity')+'</span>'+label+' + '+bodyNames[body]
   btn.firstChild.style.font=weight+' '+Math.round(49*scale)+'px '+font
   btn.onpointerenter=e=>{if(e.pointerType==='mouse')preview(index)}
   btn.onfocus=()=>preview(index)
   btn.onclick=()=>{
     current=index
     preview(index)
     localStorage.setItem('pair',index)
     dialog.close()
   }
   list.append(btn)
 })
 preview(current)
 document.getElementById('typeBtn').onclick=()=>{
   dialog.showModal()
   list.children[current].focus()
 }
 dialog.onclick=e=>{if(e.target===dialog||e.target.closest('.typeHead button'))dialog.close()}
 dialog.onclose=()=>preview(current)
 dialog.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault()
   list.children[(trial+(e.key==='ArrowDown'?1:-1)+families.length)%families.length].focus()
 }
}

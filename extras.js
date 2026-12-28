/* Comprobador de PC y envío del enlace desde el móvil. Todo ocurre en el navegador: no se envía nada. */
(()=>{
const en=document.documentElement.lang==='en';
const T=en?{
 ram:'RAM',gpu:'Graphics card memory (VRAM)',
 rams:['Less than 8 GB','8 GB','16 GB','32 GB or more'],
 gpus:['No dedicated card / not sure','4 to 7 GB','8 GB or more'],
 seen:'Your browser reports: ',none:'Pick your RAM and graphics card. You can see both in Task Manager > Performance.',
 win:'You are not on Windows right now. Choose the specs of the PC where you want to install it.',
 r:{no:['Not recommended','NoxR IA needs at least 8 GB of RAM. We would rather tell you before you spend time on it.'],
  slow:['It works, slowly','Light models on the processor: chat, summaries and documents, with answers that take a while. Try the free trial before paying.'],
  ok:['It works','Light and medium models on the processor. Fine for chat, documents and tasks if you are not in a hurry. No local images or video.'],
  mid:['It works well','Small models run on your graphics card, so answers are quick. Image generation may be slow or not fit.'],
  top:['It works very well','This is the recommended setup: larger models on your graphics card, plus local images and video.']},
 share:'Try NoxR IA, a private AI for Windows',copied:'Link copied',copy:'Copy this link: '
}:{
 ram:'Memoria RAM',gpu:'Memoria de la gráfica (VRAM)',
 rams:['Menos de 8 GB','8 GB','16 GB','32 GB o más'],
 gpus:['Sin gráfica dedicada / no lo sé','De 4 a 7 GB','8 GB o más'],
 seen:'Tu navegador indica: ',none:'Elige tu RAM y tu gráfica. Las ves en el Administrador de tareas > Rendimiento.',
 win:'Ahora mismo no estás en Windows. Elige los datos del PC donde quieras instalarlo.',
 r:{no:['No te lo recomendamos','NoxR IA necesita al menos 8 GB de RAM. Preferimos decírtelo antes de que pierdas el tiempo.'],
  slow:['Funciona, pero lento','Modelos ligeros en el procesador: chat, resúmenes y documentos, con respuestas que tardan. Pruébalo gratis antes de pagar.'],
  ok:['Funciona','Modelos ligeros y medianos en el procesador. Vale para chat, documentos y tareas sin prisa. Sin imágenes ni vídeo en local.'],
  mid:['Funciona bien','Los modelos pequeños caben en tu gráfica y responden rápido. Crear imágenes puede ir lento o no caber.'],
  top:['Funciona muy bien','Es el equipo recomendado: modelos más grandes en tu gráfica, además de imágenes y vídeo en local.']},
 share:'Prueba NoxR IA, una IA privada para Windows',copied:'Enlace copiado',copy:'Copia este enlace: '
};
function gpuName(){
 try{
  const g=document.createElement('canvas').getContext('webgl');if(!g)return'';
  const x=g.getExtension('WEBGL_debug_renderer_info');
  const r=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)||'');
  const m=r.match(/(NVIDIA|AMD|Intel)[^,()]*?(GeForce [A-Z]+ ?\d+[^,()]*|Radeon[^,()]*|Arc[^,()]*|UHD[^,()]*|Iris[^,()]*)/i);
  return m?(m[1]+' '+m[2]).replace(/\s*(Direct3D|OpenGL|\/PCIe).*/i,'').trim():'';
 }catch(e){return''}
}
/* Solo se preselecciona cuando el modelo deja clara la memoria; si no, elige la persona. */
function guess(n){
 if(/RTX (20[78]0|30[789]0|40[6789]0|50[5678]0|50 ?90)/i.test(n)||/RTX 3060(?!.*laptop)/i.test(n))return 2;
 if(/RTX (3060|2050|2060|3050|4050)|GTX 16\d0/i.test(n))return 1;
 if(/Intel (UHD|Iris)/i.test(n))return 0;
 return -1;
}
const box=document.getElementById('checker');
if(box){
 const isWin=/Windows/i.test(navigator.userAgent),n=isWin?gpuName():'';
 let ram=-1,gpu=guess(n);
 const grp=(id,lab,arr)=>`<fieldset><legend>${lab}</legend><div class="ck-opts">${arr.map((t,i)=>`<label><input type="radio" name="${id}" value="${i}"><span>${t}</span></label>`).join('')}</div></fieldset>`;
 box.querySelector('.ck-form').innerHTML=grp('ck-ram',T.ram,T.rams)+grp('ck-gpu',T.gpu,T.gpus);
 const note=box.querySelector('.ck-note'),out=box.querySelector('.ck-out');
 note.textContent=isWin?(n?T.seen+n+'.':T.none):T.win;
 if(gpu>=0)box.querySelector(`[name=ck-gpu][value="${gpu}"]`).checked=true;
 const paint=()=>{
  if(ram<0||(gpu<0&&ram>0))return;
  const k=ram===0?'no':gpu===2?'top':gpu===1?'mid':ram===1?'slow':'ok';
  out.className='ck-out '+k;out.innerHTML=`<b>${T.r[k][0]}</b><p>${T.r[k][1]}</p>`;
 };
 box.addEventListener('change',e=>{if(e.target.name==='ck-ram')ram=+e.target.value;else gpu=+e.target.value;paint()});
}
const send=document.getElementById('sendPc');
if(send)send.addEventListener('click',async()=>{
 const url=location.origin+location.pathname+'#descargar',msg=document.getElementById('sendMsg');
 if(navigator.share){try{await navigator.share({title:'NoxR IA',text:T.share,url});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(url);msg.textContent=T.copied}catch(e){msg.textContent=T.copy+url}
});
})();

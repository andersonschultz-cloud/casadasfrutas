let cat='Tudo',bag=new Set(JSON.parse(localStorage.getItem(localKey+'lista')||'[]'));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function render(){
 const url=invite(data.community);$('#club').hidden=!url;
 document.querySelectorAll('.join').forEach(a=>{a.hidden=!url;if(url)a.href=url;else a.removeAttribute('href')});
 const products=data.products.filter(p=>p.visible),promo=live()&&selected().length;
 $('#fly').hidden=!promo;$('#fly').onclick=flyer;
 $('#ofertas h2').textContent=promo?'Ofertas da semana':'Na nossa banca';
 $('#dates').textContent=(demo?'Demonstração • preços fictícios. ':'')+(promo?'De '+date(data.start)+' a '+date(data.end)+' ou enquanto durarem os estoques.':'Consulte os preços na loja.');
 $('#cats').innerHTML=['Tudo',...cats].map(c=>'<button class="'+(cat===c?'active':'')+'">'+c+'</button>').join('');
 $('#cats').onclick=e=>{if(e.target.matches('button')){cat=e.target.textContent;render()}};
 const filtered=products.filter(p=>(cat==='Tudo'||cat===p.cat)&&norm(p.name).includes(norm($('#search').value.trim()))).sort((a,b)=>Number(b.offer)-Number(a.offer));
 $('#grid').innerHTML=filtered.map(p=>`<article><img src="${esc(picture(p))}" alt="">${promo&&p.offer?'<span class="tag">Oferta</span>':''}<h3>${esc(p.name)}</h3><div class="row"><strong>${live()?money(p.price):'Consulte'} <small>/ ${esc(p.unit)}</small></strong><button data-id="${esc(p.id)}" class="add" aria-label="${bag.has(p.id)?'Remover':'Adicionar'} ${esc(p.name)}">${bag.has(p.id)?'✓':'+'}</button></div></article>`).join('')||'<p>Nenhum produto encontrado.</p>';
 const list=products.filter(p=>bag.has(p.id));$('#count').textContent=list.length;
 $('#items').innerHTML=list.length?list.map(p=>`<div class="row">${esc(p.name)} · ${live()?money(p.price):''}/${esc(p.unit)} <button class="add" data-id="${esc(p.id)}" aria-label="Remover ${esc(p.name)}">−</button></div>`).join('')+'<p>Lista salva neste navegador.</p><button id="copy">Copiar lista</button>':'<p>Toque em + nos produtos para montar a tua lista.</p>';
 if(list.length){
 let msg='Minha lista • Casa das Frutas\n'+list.map(p=>'• '+p.name+' ('+p.unit+')').join('\n');
 $('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(msg);e.target.textContent='Copiada!'}catch{prompt('Copie a lista',msg)}};
 if(data.phone&&!demo)$('#items').insertAdjacentHTML('beforeend',' <a class="btn" href="https://wa.me/55'+data.phone.replace(/\D/g,'')+'?text='+encodeURIComponent('Olá! Pode confirmar a disponibilidade?\n'+msg)+'">WhatsApp</a>')
 }
}
$('#grid').onclick=$('#items').onclick=e=>{let id=e.target.dataset.id;if(!id)return;if(bag.has(id))bag.delete(id);else{bag.add(id);toss(e.target.closest('article').querySelector('img'))}localStorage.setItem(localKey+'lista',JSON.stringify([...bag]));render()};
$('#lista').onclick=()=>$('#bag').showModal();$('#search').oninput=()=>data&&render();

const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function toss(img){
 if(quiet())return;
 const from=img.getBoundingClientRect(),to=$('#lista').getBoundingClientRect(),f=img.cloneNode();
 f.className='flying';document.body.append(f);
 let x=from.x+from.width/2-30,y=from.y+from.height/2-30;
 f.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate('+((x+to.x)/2)+'px,'+(y-105)+'px) rotate(25deg)',offset:.35},{transform:'translate('+(to.right-55)+'px,'+(to.top-10)+'px) scale(.25)',opacity:.35}],{duration:610,easing:'ease-in-out'}).onfinish=()=>{f.remove();$('#lista').animate([{scale:1},{scale:1.07},{scale:1}],{duration:280})}
}
const scene=$('.scene');
function fillScene(){
 if(quiet())return;
 scene.querySelectorAll('.piece').forEach((el,i)=>{
 el.getAnimations().forEach(a=>a.cancel());
 el.animate([{translate:(i%2?65:-55)+'% -230%',rotate:(i%2?33:-30)+'deg',opacity:0,easing:'ease-in'},{opacity:1,offset:.18,easing:'ease-in'},{translate:'0 0',rotate:'0deg',offset:.72,easing:'ease-out'},{translate:'0 -7%',offset:.84,easing:'ease-in'},{translate:'0 0',opacity:1}],{delay:i*220,duration:820,fill:'backwards'})
 })
}
scene.onclick=fillScene;fillScene();
let loaded=false,lastDay='';
async function refresh(){
 try{
 await load();loaded=true;lastDay=today();signal(demo?'demo':'ok');
 if(!data){$('#ofertas h2').textContent='Estamos preparando a banca';$('#dates').textContent='Em breve, as ofertas vão aparecer aqui. Enquanto isso, acompanhe @casa.dasfruttas no Instagram.';$('.filters').hidden=true;$('#grid').innerHTML='';$('#fly').hidden=true;return}
 $('.filters').hidden=false;render()
 }catch{loaded=false;signal(navigator.onLine?'fail':'off');if(data)render();$('#dates').textContent='Falha ao atualizar. Confirme os valores com a loja.'}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&demo)refresh()});

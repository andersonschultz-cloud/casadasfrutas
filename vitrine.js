let cat='Tudo',bag=new Set(JSON.parse(localStorage.getItem(localKey+'lista')||'[]'));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function render(){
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
$('#grid').onclick=$('#items').onclick=e=>{let id=e.target.dataset.id;if(!id)return;bag.has(id)?bag.delete(id):bag.add(id);localStorage.setItem(localKey+'lista',JSON.stringify([...bag]));render()};
$('#lista').onclick=()=>$('#bag').showModal();$('#search').oninput=()=>data&&render();
async function refresh(){try{await load();if(!data){$('#dates').textContent='Em breve, novas ofertas. Acompanhe pelo Instagram.';$('.filters').hidden=true;return}$('.filters').hidden=false;render()}catch{if(data)render();$('#dates').textContent='Falha ao atualizar. Confirme os valores com a loja.'}}
refresh();setInterval(()=>{if(!document.hidden)refresh()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});

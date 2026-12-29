let token,dirty=false,busy=0,expiry=0;
const statusText=s=>$('#status').textContent=s;
const post=(path,body)=>api('/auth/v1/'+path,{method:'POST',body:JSON.stringify(body)});
$('#login').onsubmit=async e=>{
 e.preventDefault();const email=$('#email').value.trim(),btn=$('#login button');btn.disabled=true;
 try{
 const r=await post('token?grant_type=password',{email,password:$('#password').value});
 setSession(r);await openEditor();$('#password').value='';
 }catch(err){$('#info').textContent='Confira o e-mail, a senha e a conexão. '+(err.message.includes('config.js')?err.message:'')}finally{btn.disabled=false}
};
let refreshToken;
function setSession(r){token=r.access_token;refreshToken=r.refresh_token;expiry=Date.now()+r.expires_in*1000}
$('#out').onclick=async()=>{if(dirty&&!confirm('Sair sem publicar as alterações?'))return;dirty=false;try{await api('/auth/v1/logout',{method:'POST'},token)}catch{}location.reload()};
function changed(){dirty=true;statusText('Alterações pendentes • '+selected().length+' no encarte')}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}};
function option(values,v){return values.map(s=>'<option '+(s===v?'selected':'')+'>'+esc(s)+'</option>').join('')}
function row(p){
 const el=document.createElement('details');
 el.innerHTML=`<summary>Editar produto</summary><div class="row"><label>Nome<input required maxlength="35" value="${esc(p.name)}" data-k="name"></label><label>Unidade<select data-k="unit">${option(units,p.unit)}</select></label></div>
 <label>Categoria<select data-k="cat">${option(cats,p.cat)}</select></label>
 <label>Foto do celular<input type="file" accept="image/*"></label><button type="button" class="del">Excluir produto</button>`;
 const card=document.createElement('div');card.className='panel';card.innerHTML=`<div class="edit"><img alt="" src="${esc(picture(p))}"><div><b>${esc(p.name)}</b><small>por ${esc(p.unit)}</small></div><label>Preço (R$)<input required inputmode="decimal" pattern="[0-9]{1,4}([,.][0-9]{1,2})?" data-k="price" value="${(p.price/100).toFixed(2).replace('.',',')}"></label></div><div class="row"><label><input type="checkbox" data-k="offer" ${p.offer?'checked':''}> Oferta</label><label><input type="checkbox" data-k="visible" ${p.visible?'checked':''}> Exibir</label></div>`;
 card.append(el);el.style='padding:10px 0 0;margin:8px 0 0;border:0;border-top:1px solid #eee;border-radius:0;font-size:14px';
 card.oninput=e=>{let t=e.target,k=t.dataset.k;if(!k)return;
 p[k]=t.type==='checkbox'?t.checked:k==='price'?Math.round(Number(t.value.replace(',','.'))*100):t.value;
 if(k==='price')t.setCustomValidity(p.price>0?'':'Informe um preço positivo.');
 if(k==='name'){t.setCustomValidity(p.name.trim()?'':'Informe o nome.');card.querySelector('b').textContent=p.name}
 if(k==='unit')card.querySelector('small').textContent='por '+p.unit;changed()};
 el.querySelector('button').onclick=()=>{if(confirm('Excluir '+p.name+'?')){data.products=data.products.filter(a=>a!==p);card.remove();changed()}};
 el.querySelector('[type=file]').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;busy++;const url=URL.createObjectURL(f);
 try{let img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=c.height=360;const size=Math.min(img.width,img.height);c.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,360,360);p.img=c.toDataURL('image/jpeg',.8);card.querySelector('img').src=p.img;changed()}catch{alert('Escolha uma foto em JPEG ou PNG.')}finally{busy--;URL.revokeObjectURL(url)}
 };
 return card
}
$('#filter').oninput=()=>document.querySelectorAll('#rows .panel').forEach(el=>el.hidden=!el.querySelector('b').textContent.toLowerCase().includes($('#filter').value.toLowerCase()));
$('#more').onclick=()=>{
 $('#filter').value='';$('#filter').oninput();
 const p={name:'Novo produto',price:0,cat:cats[0],unit:'kg',visible:true,offer:false,img:'feira',id:Date.now().toString()};
 data.products.unshift(p);const el=row(p);$('#rows').prepend(el);el.querySelector('details').open=true;el.querySelector('[data-k=name]').select();changed()
};
async function openEditor(){
 await load(token);if(!data){data=sample();data.products.forEach(p=>{p.visible=p.offer=false;p.price=0});$('#info').textContent='Primeiro acesso. Preencha o preço e marque Exibir para cada produto disponível.'}else $('#info').hidden=true;
 $('#login').hidden=true;$('#out').hidden=demo;$('#editor').hidden=false;$('#warning').hidden=!demo;
 if(demo)$('#save').textContent='Salvar teste';
 for(let k of ['start','end','phone','community']){let t=$('#'+k);t.value=data[k]||"";t.oninput=()=>{data[k]=t.value;changed()}}
 $('#rows').replaceChildren(...data.products.map(row));statusText(selected().length+' no encarte')
}
function validate(){
 const field=$('#community');data.community=field.value.trim();
 field.setCustomValidity(!data.community||invite(data.community)?'':'Cole o convite https://chat.whatsapp.com/… da comunidade.');

 if(busy){alert('Aguarde o carregamento da foto.');return false}
 for(const el of document.querySelectorAll('#rows .panel')){
 let t=el.querySelector('[data-k=price]'),p=data.products[[...$('#rows').children].indexOf(el)];
 t.disabled=!p.visible;t.setCustomValidity(!p.visible||p.price>0?'':'Informe um preço positivo.');
 }
 $('#end').setCustomValidity(data.start>data.end?'A data final deve ser igual ou posterior ao início.':'');
 const bad=$('#editor').querySelector('input:invalid');
 if(bad){$('#filter').value='';$('#filter').oninput();if(bad.closest('details'))bad.closest('details').open=true;bad.reportValidity()}
 document.querySelectorAll('[data-k=price]').forEach(t=>t.disabled=false);
 return !bad
}
$('#preview').onclick=()=>{if(validate())flyer()};
$('#editor').noValidate=true;
$('#editor').onsubmit=async e=>{
 e.preventDefault();if(!validate())return;
 const json=JSON.stringify(data);if(json.length>1800000)return alert('Catálogo grande demais. Remova algumas fotos personalizadas.');
 if(!demo&&!confirm('Publicar '+data.products.filter(p=>p.visible).length+' produtos e '+selected().length+' ofertas de '+date(data.start)+' até '+date(data.end)+'?'))return;
 $('fieldset').disabled=true;statusText('Salvando…');
 try{
 if(demo)localStorage.setItem(localKey,json);
 else{
 if(Date.now()>=expiry-60000)setSession(await post('token?grant_type=refresh_token',{refresh_token:refreshToken}));
 const result=await api('/rest/v1/feira?id=eq.1&versao=eq.'+rev,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({dados:data,versao:rev+1})},token);
 if(!result.length)throw Error('Sem permissão ou catálogo alterado em outro aparelho. Recarregue antes de editar.');
 rev++
 if(data.community){
  try{
   const [fresh]=await api('/rest/v1/vitrine?select=dados');
   if(fresh?.dados?.community!==data.community){dirty=false;statusText('Preços publicados. Para exibir o convite, execute comunidade.sql no Supabase.');return}
  }catch{dirty=false;statusText('Preços publicados. Confira o convite na vitrine.');return}
 }
 }
 dirty=false;statusText(demo?'Teste salvo neste navegador.':'Publicado! '+(live()?'Confira no site.':'Preços fora da validade atual.'))
 }catch(err){statusText(err.message)}finally{$('fieldset').disabled=false}
};
if(demo)openEditor().catch(e=>$('#info').textContent=e.message);else{$('#info').textContent='Acesso exclusivo da loja';$('#login').hidden=false}

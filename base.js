"use strict";
const $=s=>document.querySelector(s), demo=!URL_BASE&&!PUBLIC_KEY;
const names=['Banana-prata','Morango','Tomate','Laranja','Alface crespa','Cenoura','Uva roxa','Maçã','Mamão','Batata','Limão','Brócolis','Melancia','Cebola','Manga','Pepino'];
const cats=['Frutas','Verduras','Legumes'], units=['kg','un','bandeja','maço','pacote','500 g','100 g','caixa'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const money=n=>'R$ '+(n/100).toFixed(2).replace('.',','),date=s=>s.split('-').reverse().join('/');
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'});
function invite(url){
 return typeof url==='string'&&/^https:\/\/chat\.whatsapp\.com\/[a-zA-Z0-9_-]{10,80}\/?(?:\?[^\s]*)?$/.test(url)?url:''
}
function sample(){
 let end=new Date(today()+'T12:00Z');end.setUTCDate(end.getUTCDate()+6);
 return {start:today(),end:end.toISOString().slice(0,10),phone:'',products:names.map((name,i)=>({id:String(i),name,img:i,cat:cats[[0,0,2,0,1,2,0,0,0,2,0,1,0,2,0,2][i]],unit:i===1?'bandeja':[4,11].includes(i)?'un':'kg',price:[399,799,499,299,249,349,999,699,549,399,349,499,249,399,599,379][i],offer:i<6,visible:true}))}
}
const localKey='casa-frutas:'+location.pathname.replace(/[^/]*$/,'');
let data,rev=0;
async function api(path,opts={},token){
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(URL_BASE)||!PUBLIC_KEY.startsWith('sb_publishable_'))throw Error('Revise a URL e a chave pública em config.js.');
 const res=await fetch(URL_BASE+path,{...opts,cache:'no-store',headers:{apikey:PUBLIC_KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...opts.headers},signal:AbortSignal.timeout(18000)});
 if(!res.ok)throw Error(res.status===401?'Sessão expirada. Entre novamente.':res.status===429?'Aguarde um minuto antes de tentar novamente.':'Não foi possível concluir. Confira os dados e a conexão.');
 return res.status===204?null:res.json()
}
async function load(session){
 if(demo){data=JSON.parse(localStorage.getItem(localKey)||'null')||sample();return}
 const [r]=await api(session?'/rest/v1/feira?id=eq.1&select=dados,versao':'/rest/v1/vitrine?select=dados,versao',{},session);
 if(!r)throw Error('Catálogo não configurado.');
 data=r.dados;rev=r.versao
}
const live=()=>data.start<=today()&&today()<=data.end;
const picture=p=>p.img==='feira'?'img/feira.webp':String(p.img).startsWith('data:image/jpeg;base64,')?p.img:'img/'+Number(p.img)+'.webp';
const selected=()=>data.products.filter(p=>p.visible&&p.offer);
function flyer(){
 const products=selected();if(!products.length)return alert('Marque pelo menos uma oferta visível.');
 const d=document.createElement('dialog');document.body.append(d);
 d.innerHTML='<button class="close" aria-label="Fechar">×</button><h2>Encarte</h2><select aria-label="Formato"><option value="1920">Stories e Status · 9:16</option><option value="1350">Feed · 4:5</option></select><img alt="Prévia do encarte"><div class="row"><button id="prev" class="outline">←</button><b></b><button id="next" class="outline">→</button></div><div class="row"><a class="btn">Baixar PNG</a><button id="share" class="outline">Compartilhar</button></div>';
 const q=s=>d.querySelector(s);q('.close').onclick=()=>d.close();d.onclose=()=>{URL.revokeObjectURL(url);d.remove()};d.showModal();
 let page=0,total=Math.ceil(products.length/6),url,file,seq=0;
 q('select').onchange=draw;q('#prev').onclick=()=>{page--;draw()};q('#next').onclick=()=>{page++;draw()};
 q('#share').onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')alert('Use Baixar PNG.')}};
 async function draw(){
 const id=++seq,c=document.createElement('canvas'),H=c.height=+q('select').value,W=c.width=1080,x=c.getContext('2d'),green='#4b129c',yellow='#d7ff67',long=H>1400;
 q('b').textContent=(page+1)+' de '+total;q('#prev').disabled=!page;q('#next').disabled=page===total-1;q('a').hidden=q('#share').hidden=true;
 const block=(color,l,t,w,h,r=0)=>{x.fillStyle=color;x.beginPath();x.roundRect(l,t,w,h,r);x.fill()};
 const line=(txt,y,size,color='white',cx=540,max=980,font='Manrope, Arial')=>{x.fillStyle=color;x.font='bold '+size+'px '+font;x.textAlign='center';x.fillText(txt,cx,y,max)};
 block(green,0,0,W,H);const top=long?190:55;
 line('C A S A   D A S   F R U T A S',top,32,yellow);
 line('Ofertas da semana',top+90,88,'#fff6e5',540,970,'Manrope, Arial');
 line((demo?'DEMONSTRAÇÃO  •  ':'')+'Gerado em '+date(today()),top+143,32,yellow);
 line('Ofertas de '+date(data.start)+' a '+date(data.end),top+180,28);
 const part=products.slice(page*6,page*6+6),rows=Math.ceil(part.length/2),height=(H-top-(long?530:402))/rows;
 try{await Promise.all(part.map(async(p,i)=>{
 const im=new Image();im.src=picture(p);await im.decode();
 const cx=part.length%2&&i===part.length-1?540:289+i%2*502,y=top+221+Math.floor(i/2)*height;
 block('#fffdf8',cx-240,y,480,height-20,32);
 const size=Math.min(height-150,410);x.drawImage(im,cx-size/2,y+(height-146-size)/2,size,size);
 line(p.name,y+height-105,40,green,cx,440);
 line(money(p.price)+' / '+p.unit,y+height-46,52,'#5912b6',cx,438);
 }));const base=H-(long?230:110);
 line('Rua Lins do Rego, 190 • Harmonia, Canoas',base,34);
 line('@casa.dasfruttas'+(data.phone?'   •   '+data.phone:''),base+44,31,yellow);
 line('Preços válidos enquanto durarem os estoques.',base+83,30);
 c.toBlob(blob=>{if(seq!==id||!d.open)return;URL.revokeObjectURL(url);url=URL.createObjectURL(blob);q('img').src=q('a').href=url;q('a').download='ofertas-'+today()+'-'+(page+1)+'.png';file=new File([blob],q('a').download,{type:'image/png'});q('a').hidden=false;q('#share').hidden=!navigator.canShare?.({files:[file]})})
 }catch{alert('Imagem indisponível. Abra o site por um servidor HTTP e confira as fotos.')}
 }draw()
}

const fruit=document.createElement('button'),popup=document.createElement('aside');
fruit.id='signal';fruit.type='button';fruit.innerHTML='<img src="marca.svg" alt="">';popup.id='signalInfo';popup.hidden=true;
popup.innerHTML='<strong></strong><p></p><button type="button">Verificar agora</button>';
document.body.append(fruit,popup);
function signal(state){
 const text={wait:'Verificando conexão',ok:'Supabase conectado',demo:'Demonstração local',off:'Sem conexão',fail:'Falha ao consultar a vitrine'}[state];
 fruit.dataset.state=state;fruit.title=text;fruit.setAttribute('aria-label',text);popup.querySelector('strong').textContent=text;
 popup.querySelector('p').textContent=demo?'Esta versão usa dados do navegador.':'Última verificação às '+new Date().toLocaleTimeString('pt-BR');
 popup.querySelector('button').hidden=demo
}
fruit.onclick=()=>{popup.hidden=!popup.hidden;fruit.setAttribute('aria-expanded',!popup.hidden)};
document.addEventListener('click',e=>{if(!fruit.contains(e.target)&&!popup.contains(e.target))popup.hidden=true});
let checking=false;
async function check(){
 if(demo)return signal('demo');
 if(!navigator.onLine){if(typeof render==='function'&&data)render();return signal('off')}
 if(checking)return;
 checking=true;popup.querySelector('button').disabled=true;
 try{
 const [row]=await api('/rest/v1/vitrine?select=versao');
 if(!Number.isInteger(row?.versao))throw Error();
 signal(navigator.onLine?'ok':'off');
 if(typeof refresh==='function'&&(row.versao!==rev||!loaded||lastDay!==today()))await refresh()
 }catch{if(typeof render==='function'&&data&&lastDay!==today())render();signal(navigator.onLine?'fail':'off')}
 finally{checking=false;popup.querySelector('button').disabled=false}
}
popup.querySelector('button').onclick=check;
window.addEventListener('offline',()=>signal('off'));window.addEventListener('online',check);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
setInterval(()=>{if(!document.hidden)check()},45000);
signal(demo?'demo':'wait');
if(typeof refresh==='function')refresh();else check()

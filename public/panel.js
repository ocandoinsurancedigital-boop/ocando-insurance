const el=id=>document.getElementById(id);
const statuses=['Nuevo','En seguimiento','Pendiente de respuesta','Cerrado'];
let token='',agents=[],page=0,expiry;
function node(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n}
function control(parent,title,field){const label=node('label',title);label.append(field);parent.append(label);return field}
function select(items,value){const s=node('select');for(const [id,name] of items)s.add(new Option(name,id));s.value=value||'';return s}
const rest=(path,method,body)=>ocCall('/rest/v1/'+path,method,body,token);
function reset(){clearTimeout(expiry);token='';agents=[];el('dashboard').hidden=true;el('login').hidden=false;el('cases').replaceChildren();el('roster').textContent='';}
async function run(fn){try{el('msg').textContent='';await fn()}catch(e){el('msg').textContent=e.message}}
el('login').onsubmit=e=>{e.preventDefault();run(async()=>{
 const form=e.target,d=new FormData(form);
 const session=await ocCall('/auth/v1/token?grant_type=password','POST',Object.fromEntries(d));
 form.reset();token=session.access_token;
 try{const roles=await rest('oc_admins?select=user_id');if(!roles.length)throw Error('Esta cuenta no tiene acceso administrativo.');}
 catch(error){reset();throw error}
 expiry=setTimeout(()=>{reset();el('msg').textContent='Vuelve a iniciar sesión.'},session.expires_in*1000);
 el('login').hidden=true;el('dashboard').hidden=false;await refresh();
})};
el('logout').onclick=()=>run(async()=>{try{await ocCall('/auth/v1/logout','POST',undefined,token)}finally{reset()}});
el('team').onsubmit=e=>{e.preventDefault();run(async()=>{await rest('oc_team','POST',{name:e.target.elements.name.value.trim()});e.target.reset();await refresh()})};
async function refresh(){agents=await rest('oc_team?select=id,name&order=name');el('roster').textContent=agents.map(a=>a.name).join(' · ')||'Todavía no hay asesores.';await cases(true)}
async function cases(first){
 if(first){page=0;el('cases').replaceChildren()}
 const kind=el('filter').value,rows=await rest('oc_cases?select=*&kind=eq.'+kind+'&order=due.asc.nullslast,created_at.desc,id.asc&limit=26&offset='+page*25);
 if(kind!==el('filter').value||!token)return;
 el('more').hidden=rows.length<26;
 if(!rows.length&&first)el('cases').append(node('p','Sin solicitudes en esta bandeja.'));
 for(const row of rows.slice(0,25))el('cases').append(card(row));
}
function card(r){
 const box=node('article'),f=node('form');
 box.append(node('h3',r.name+' · '+r.topic),node('p',[r.phone,r.email,r.city,r.region].filter(Boolean).join(' · ')),node('p',r.note));
 const owner=control(f,'Responsable',select([['','Sin asignar'],...agents.map(a=>[a.id,a.name])],r.owner_id));
 const state=control(f,'Estado',select(statuses.map(s=>[s,s]),r.status));
 const date=control(f,'Próximo contacto',node('input'));date.type='date';date.value=r.due||'';
 const note=control(f,'Nota de seguimiento',node('input'));note.maxLength=500;
 const save=node('button','Guardar');f.append(save);
 f.onsubmit=e=>{e.preventDefault();run(async()=>{save.disabled=true;try{
 await rest('rpc/oc_follow','POST',{case_key:r.id,expected_version:r.version,new_owner:owner.value||null,next_date:date.value||null,new_status:state.value,follow_note:note.value});
 await cases(true);el('msg').textContent='Seguimiento guardado.';
 }finally{save.disabled=false}})};
 const details=node('details');details.append(node('summary','Historial'));const list=node('ul');details.append(list);
 details.ontoggle=()=>{if(details.open)run(async()=>{const h=await rest('oc_history?select=at,detail&case_id=eq.'+r.id+'&order=id.desc');list.replaceChildren(...h.map(x=>node('li',new Date(x.at).toLocaleString('es-US')+' · '+x.detail)));if(!h.length)list.append(node('li','Sin seguimientos registrados.'))})};
 box.append(f,details);return box;
}
el('refresh').onclick=()=>run(refresh);
el('filter').onchange=()=>run(()=>cases(true));
el('more').onclick=()=>run(async()=>{el('more').disabled=true;page++;try{await cases(false)}catch(e){page--;throw e}finally{el('more').disabled=false}});

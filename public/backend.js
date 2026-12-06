let configPromise;
async function ocConfig(){
 if(!configPromise) configPromise=fetch('/api/config').then(async r=>{if(!r.ok)throw Error('Configuración pendiente.');return r.json()}).catch(e=>{configPromise=null;throw e});
 return configPromise;
}
async function ocCall(path,method='GET',body,token){
 const {url,key}=await ocConfig();
 const headers={apikey:key,'Content-Type':'application/json'};
 if(token) headers.Authorization='Bearer '+token;
 const r=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
 if(!r.ok){const e=await r.json().catch(()=>({}));throw Error(e.message||e.msg||'No se pudo completar la operación.');}
 const raw=await r.text();return raw?JSON.parse(raw):null;
}

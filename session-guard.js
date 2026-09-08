(()=>{
const SB='https://dxvqiiawthxwkypvsxci.supabase.co';
const KEY='sb_publishable_Zno2VuYH9oev89OpttorUA_wzNb0EP6';
const STORAGE='urna_session';
let refreshing=null;
function read(){try{return JSON.parse(localStorage.getItem(STORAGE)||'null')}catch(e){return null}}
function write(s){if(s)localStorage.setItem(STORAGE,JSON.stringify(s));else localStorage.removeItem(STORAGE);return s}
function expiresAt(s){if(!s)return 0;if(s.expires_at)return Number(s.expires_at)*1000;if(s.expires_in&&s.created_at)return(Number(s.created_at)+Number(s.expires_in))*1000;try{const p=JSON.parse(atob((s.access_token||'').split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return Number(p.exp||0)*1000}catch(e){return 0}}
function validFor(s,ms=60000){const exp=expiresAt(s);return !!s?.access_token&&(!exp||exp-Date.now()>ms)}
async function refresh(s=read()){
 if(validFor(s))return s;
 if(!s?.refresh_token){if(!validFor(s,0))write(null);return validFor(s,0)?s:null}
 if(refreshing)return refreshing;
 refreshing=(async()=>{
  const r=await fetch(SB+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.refresh_token})});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){write(null);throw Error(d.error_description||d.message||'Sessão expirada')}
  if(!d.refresh_token)d.refresh_token=s.refresh_token;
  write(d);return d;
 })().finally(()=>refreshing=null);
 return refreshing;
}
async function getValidSession(){const s=read();if(!s)return null;try{return await refresh(s)}catch(e){return null}}
window.UrnaAuthSession={read,write,clear:()=>write(null),refresh,getValidSession,validFor};
})();
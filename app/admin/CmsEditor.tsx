"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import VisualEditor from "./VisualEditor";
import NewsEditor from "./NewsEditor";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const fields = [
  ["industries.page.titleLine1", "Галузі — заголовок, рядок 1"],
  ["industries.page.titleLine2", "Галузі — заголовок, рядок 2"],
  ["industries.page.intro", "Галузі — вступний текст"],
  ["industries.services.name", "Галузі — назва «Послуги»"],
  ["industries.services.heading", "Галузі — заголовок «Послуги»"],
  ["industries.services.description", "Галузі — опис «Послуги»"],
  ["industries.medical.name", "Галузі — назва «Медицина»"],
  ["industries.medical.heading", "Галузі — заголовок «Медицина»"],
  ["industries.medical.description", "Галузі — опис «Медицина»"],
  ["industries.retail.name", "Галузі — назва «Роздрібна торгівля»"],
  ["industries.retail.heading", "Галузі — заголовок «Роздрібна торгівля»"],
  ["industries.retail.description", "Галузі — опис «Роздрібна торгівля»"],
  ["industries.manufacturing.name", "Галузі — назва «Виробництво»"],
  ["industries.manufacturing.heading", "Галузі — заголовок «Виробництво»"],
  ["industries.manufacturing.description", "Галузі — опис «Виробництво»"],
  ["industries.agribusiness.name", "Галузі — назва «Агробізнес»"],
  ["industries.agribusiness.heading", "Галузі — заголовок «Агробізнес»"],
  ["industries.agribusiness.description", "Галузі — опис «Агробізнес»"],
  ["about.services.heading", "Про АКЦ — заголовок «Наші напрями роботи»"],
  ["about.services.audit.title", "Картка — Аудит (заголовок)"],
  ["about.services.outsourcing.title", "Картка — Аутсорсинг (заголовок)"],
  ["about.services.consulting.title", "Картка — Консалтинг (заголовок)"],
  ["about.services.certification.title", "Картка — Професійна сертифікація (заголовок)"],
  ["about.services.audit.item1", "Аудит — пункт 1"],
  ["about.services.audit.item2", "Аудит — пункт 2"],
  ["about.services.audit.item3", "Аудит — пункт 3"],
  ["about.services.audit.item4", "Аудит — пункт 4"],
  ["about.services.outsourcing.item1", "Аутсорсинг — пункт 1"],
  ["about.services.outsourcing.item2", "Аутсорсинг — пункт 2"],
  ["about.services.outsourcing.item3", "Аутсорсинг — пункт 3"],
  ["about.services.outsourcing.item4", "Аутсорсинг — пункт 4"],
  ["about.services.consulting.item1", "Консалтинг — пункт 1"],
  ["about.services.consulting.item2", "Консалтинг — пункт 2"],
  ["about.services.consulting.item3", "Консалтинг — пункт 3"],
  ["about.services.consulting.item4", "Консалтинг — пункт 4"],
  ["about.services.certification.item1", "Професійна сертифікація — пункт 1"],
  ["about.services.certification.item2", "Професійна сертифікація — пункт 2"],
  ["about.services.certification.item3", "Професійна сертифікація — пункт 3"],
  ["about.services.certification.item4", "Професійна сертифікація — пункт 4"],
] as const;
const defaultContent: Record<string, string> = {
  "industries.page.titleLine1": "РОЗУМІЄМО",
  "industries.page.titleLine2": "КОНТЕКСТ БІЗНЕСУ.",
  "industries.page.intro": "Рішення АКЦ враховують специфіку галузі, регулювання та бізнес-процесів.",
  "industries.services.name": "ПОСЛУГИ",
  "industries.services.heading": "Сфера послуг",
  "industries.services.description": "Фінансовий контроль, облік і консультаційна підтримка сервісних компаній.",
  "industries.medical.name": "МЕДИЦИНА",
  "industries.medical.heading": "Медичний бізнес",
  "industries.medical.description": "Підтримка медичних закладів з урахуванням галузевих вимог і процесів.",
  "industries.retail.name": "РОЗДРІБНА ТОРГІВЛЯ",
  "industries.retail.heading": "Роздрібна торгівля",
  "industries.retail.description": "Контроль товарних операцій, обліку, звітності та фінансових ризиків.",
  "industries.manufacturing.name": "ВИРОБНИЦТВО",
  "industries.manufacturing.heading": "Виробництво",
  "industries.manufacturing.description": "Аналіз витрат, виробничих процесів та управлінських рішень.",
  "industries.agribusiness.name": "АГРОБІЗНЕС",
  "industries.agribusiness.heading": "Агробізнес",
  "industries.agribusiness.description": "Регуляторні вимоги, фінансовий контроль та супровід бізнес-процесів.",
  "about.services.heading": "Наші напрями роботи",
  "about.services.audit.title": "АУДИТ",
  "about.services.audit.item1": "Аудит фінансової звітності",
  "about.services.audit.item2": "Перевірка обліку та внутрішнього контролю",
  "about.services.audit.item3": "Оцінка ризиків",
  "about.services.audit.item4": "Рекомендації щодо покращення",
  "about.services.outsourcing.title": "АУТСОРСИНГ",
  "about.services.outsourcing.item1": "Бухгалтерський аутсорсинг",
  "about.services.outsourcing.item2": "Кадровий облік, ведення первинної документації",
  "about.services.outsourcing.item3": "Підготовка та подання звітності",
  "about.services.outsourcing.item4": "",
  "about.services.consulting.title": "КОНСАЛТИНГ",
  "about.services.consulting.item1": "Бухгалтерський",
  "about.services.consulting.item2": "Фінансовий",
  "about.services.consulting.item3": "Податковий",
  "about.services.consulting.item4": "Експертні консультації",
  "about.services.certification.title": "ПРОФЕСІЙНА СЕРТИФІКАЦІЯ",
  "about.services.certification.item1": "Оцінювання компетентностей",
  "about.services.certification.item2": "Визнання результатів навчання",
  "about.services.certification.item3": "Присвоєння/підтвердження професійних кваліфікацій",
  "about.services.certification.item4": "Видача сертифікатів",
};
type Item = { key: string; value: string; draft: string | null };
export default function CmsEditor() {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
 const [token,setToken]=useState(""); const [uid,setUid]=useState("");
 const [items,setItems]=useState<Item[]>([]); const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [tab,setTab]=useState<"visual"|"news"|"fields">("visual");
 const accessRef=useRef("");
 const refreshRef=useRef("");
 const expiryRef=useRef(0);
 const pendingRefresh=useRef<Promise<string>|null>(null);
 async function refreshSession():Promise<string>{
  if(pendingRefresh.current)return pendingRefresh.current;
  pendingRefresh.current=(async()=>{
   if(!refreshRef.current)throw new Error("Сесія завершилась. Увійдіть знову.");
   const response=await fetch(url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:refreshRef.current})});
   if(!response.ok)throw new Error("Сесія завершилась. Увійдіть знову.");
   const session=await response.json();
   accessRef.current=session.access_token;refreshRef.current=session.refresh_token;
   expiryRef.current=Date.now()+session.expires_in*1000;
   setToken(session.access_token);
   return session.access_token as string;
  })();
  try{return await pendingRefresh.current}finally{pendingRefresh.current=null}
 }
 async function validToken(){
  if(!accessRef.current)throw new Error("Увійдіть у CMS.");
  if(Date.now()>expiryRef.current-60000)return refreshSession();
  return accessRef.current;
 }
 useEffect(()=>{
  if(!token)return;
  const interval=setInterval(()=>{if(Date.now()>expiryRef.current-120000)void refreshSession().catch(()=>setMessage("Сесія завершилась. Увійдіть знову."));},60000);
  return ()=>clearInterval(interval);
 },[Boolean(token)]);
 async function request(path:string,init:RequestInit={},jwt=token){
  const credential=jwt===token&&accessRef.current?await validToken():jwt;
  let response=await fetch(url+"/rest/v1/"+path,{...init,headers:{"apikey":key,"Authorization":"Bearer "+(credential||key),"Content-Type":"application/json",...(init.headers||{})},cache:"no-store"});
  if(response.status===401&&refreshRef.current&&jwt===token){
   const renewed=await refreshSession();
   response=await fetch(url+"/rest/v1/"+path,{...init,headers:{"apikey":key,"Authorization":"Bearer "+renewed,"Content-Type":"application/json",...(init.headers||{})},cache:"no-store"});
  }
  if(!response.ok) throw new Error("Помилка доступу або збереження ("+response.status+")");
  const body=await response.text(); return body?JSON.parse(body):null;
 }
 async function signIn(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");
  try {
   const response=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{"apikey":key,"Content-Type":"application/json"},body:JSON.stringify({email,password})});
   if(!response.ok) throw new Error("Невірні дані входу");
   const session=await response.json();
   const membership=await request("cms_admins?select=user_id&user_id=eq."+encodeURIComponent(session.user.id),{},session.access_token);
   if(!membership?.length) throw new Error("Цей акаунт не має прав адміністратора");
   const data=await request("cms_content?select=key,value,draft&order=key",{},session.access_token);
   accessRef.current=session.access_token;refreshRef.current=session.refresh_token;expiryRef.current=Date.now()+session.expires_in*1000;
   setUid(session.user.id);setToken(session.access_token);setItems(data||[]);setPassword("");
  }catch(err){setMessage(err instanceof Error?err.message:"Помилка входу");}finally{setBusy(false);}
 }
 function draftFor(k:string){return items.find(x=>x.key===k)?.draft??items.find(x=>x.key===k)?.value??defaultContent[k]??"";}
 function change(k:string,v:string){setItems(old=>old.some(x=>x.key===k)?old.map(x=>x.key===k?{...x,draft:v}:x):[...old,{key:k,value:"",draft:v}]);}
 async function save(k:string,publish:boolean,override?:string){setBusy(true);setMessage("");
  try {
   const existing=items.find(x=>x.key===k);const draft=override??draftFor(k);
   const payload={key:k,value:publish?draft:(existing?.value||""),draft:publish?null:draft,updated_by:uid};
   await request("cms_content?on_conflict=key",{method:"POST",headers:{"Prefer":"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(payload)});
   setItems(old=>old.some(x=>x.key===k)?old.map(x=>x.key===k?{...x,...payload}:x):[...old,{...payload}]);
   setMessage(publish?"Опубліковано.":"Чернетку збережено.");
  }catch(err){setMessage(err instanceof Error?err.message:"Не вдалося зберегти");}finally{setBusy(false);}
 }
 const style:React.CSSProperties={background:"#0d2235",border:"1px solid #31506a",borderRadius:12,padding:14,color:"#f1f8ff"};
 return <main style={{minHeight:"100vh",background:"#020c15",color:"#edf7ff",padding:"110px max(20px,6vw) 50px",fontFamily:"Arial,sans-serif"}}>
 <div style={{maxWidth:820,margin:"auto"}}>
 <Link href="/" style={{color:"#80caff"}}>← На сайт</Link><h1 style={{fontSize:32,margin:"24px 0 8px"}}>AKC Control</h1><p style={{color:"#a9bfd0",marginBottom:30}}>Редагування контенту без зміни дизайну</p>
 {!url||!key?<p role="alert">CMS ще не підключена. Налаштуйте NEXT_PUBLIC_SUPABASE_URL та NEXT_PUBLIC_SUPABASE_ANON_KEY.</p>:!token?
 <form onSubmit={signIn} style={{display:"grid",gap:14,maxWidth:420}}>
 <label>Email адміністратора<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} style={{...style,width:"100%",display:"block",marginTop:8}}/></label>
 <label>Пароль<input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} style={{...style,width:"100%",display:"block",marginTop:8}}/></label>
 <button disabled={busy} style={{...style,cursor:"pointer",background:"#a6dfff",color:"#041421",fontWeight:700}}>Увійти</button></form>:
 <><button onClick={()=>{accessRef.current="";refreshRef.current="";expiryRef.current=0;setToken("");setUid("");setItems([]);}} style={{...style,cursor:"pointer",marginBottom:22}}>Вийти</button>
 <nav aria-label="Розділи CMS" style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:24}}>{([["visual","Редагувати сайт"],["news","Новини ＋"],["fields","Текстові поля"]] as const).map(([id,label])=><button key={id} onClick={()=>setTab(id)} style={{...style,background:tab===id?"#a6dfff":"#10263a",color:tab===id?"#041421":"white",cursor:"pointer"}}>{label}</button>)}</nav>
 {tab==="visual"&&<VisualEditor items={items} save={(k,v,p)=>save(k,p,v)}/>}
 {tab==="news"&&<NewsEditor token={token} uid={uid} getAccessToken={validToken} refreshAccessToken={refreshSession}/>}
 {tab==="fields"&&fields.map(([k,label])=><section key={k} style={{...style,marginBottom:16}}>
 <label htmlFor={k} style={{display:"block",fontWeight:700,marginBottom:10}}>{label}</label>
 <textarea id={k} value={draftFor(k)} onChange={e=>change(k,e.target.value)} rows={3} style={{...style,width:"100%",resize:"vertical"}}/>
 <div style={{display:"flex",gap:10,marginTop:12,flexWrap:"wrap"}}>
 <button disabled={busy} onClick={()=>save(k,false)} style={{...style,cursor:"pointer"}}>Зберегти чернетку</button>
 <button disabled={busy} onClick={()=>save(k,true)} style={{...style,cursor:"pointer",background:"#a6dfff",color:"#041421",fontWeight:700}}>Опублікувати</button>
 </div></section>)}</>}
 {message&&<p role="status" style={{color:"#a6dfff"}}>{message}</p>}
 </div></main>;
}

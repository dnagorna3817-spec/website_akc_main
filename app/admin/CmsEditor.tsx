"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const fields = [
 ["industries.page.titleLine1","Галузі — заголовок, рядок 1","РОЗУМІЄМО"],
 ["industries.page.titleLine2","Галузі — заголовок, рядок 2","КОНТЕКСТ БІЗНЕСУ."],
 ["industries.page.intro","Галузі — вступний текст","Рішення АКЦ враховують специфіку галузі, регулювання та бізнес-процесів."],
 ["industries.services.name","Галузі — назва «Послуги»","ПОСЛУГИ"],
 ["industries.services.heading","Галузі — заголовок «Послуги»","Сфера послуг"],
 ["industries.services.description","Галузі — опис «Послуги»","Фінансовий контроль, облік і консультаційна підтримка сервісних компаній."],
 ["industries.medical.name","Галузі — назва «Медицина»","МЕДИЦИНА"],
 ["industries.medical.heading","Галузі — заголовок «Медицина»","Медичний бізнес"],
 ["industries.medical.description","Галузі — опис «Медицина»","Підтримка медичних закладів з урахуванням галузевих вимог і процесів."],
 ["industries.retail.name","Галузі — назва «Роздрібна торгівля»","РОЗДРІБНА ТОРГІВЛЯ"],
 ["industries.retail.heading","Галузі — заголовок «Роздрібна торгівля»","Роздрібна торгівля"],
 ["industries.retail.description","Галузі — опис «Роздрібна торгівля»","Контроль товарних операцій, обліку, звітності та фінансових ризиків."],
 ["industries.manufacturing.name","Галузі — назва «Виробництво»","ВИРОБНИЦТВО"],
 ["industries.manufacturing.heading","Галузі — заголовок «Виробництво»","Виробництво"],
 ["industries.manufacturing.description","Галузі — опис «Виробництво»","Аналіз витрат, виробничих процесів та управлінських рішень."],
 ["industries.agribusiness.name","Галузі — назва «Агробізнес»","АГРОБІЗНЕС"],
 ["industries.agribusiness.heading","Галузі — заголовок «Агробізнес»","Агробізнес"],
 ["industries.agribusiness.description","Галузі — опис «Агробізнес»","Регуляторні вимоги, фінансовий контроль та супровід бізнес-процесів."],
 ["about.services.heading","Про АКЦ — заголовок «Наші напрями роботи»","Наші напрями роботи"],
 ["about.services.audit.title","Картка — Аудит (заголовок)","АУДИТ"],
 ["about.services.audit.item1","Аудит — пункт 1","Аудит фінансової звітності"],
 ["about.services.audit.item2","Аудит — пункт 2","Перевірка обліку та внутрішнього контролю"],
 ["about.services.audit.item3","Аудит — пункт 3","Оцінка ризиків"],
 ["about.services.audit.item4","Аудит — пункт 4","Рекомендації щодо покращення"],
 ["about.services.outsourcing.title","Картка — Аутсорсинг (заголовок)","АУТСОРСИНГ"],
 ["about.services.outsourcing.item1","Аутсорсинг — пункт 1","Бухгалтерський аутсорсинг"],
 ["about.services.outsourcing.item2","Аутсорсинг — пункт 2","Кадровий облік, ведення первинної документації"],
 ["about.services.outsourcing.item3","Аутсорсинг — пункт 3","Підготовка та подання звітності"],
 ["about.services.outsourcing.item4","Аутсорсинг — пункт 4",""],
 ["about.services.consulting.title","Картка — Консалтинг (заголовок)","КОНСАЛТИНГ"],
 ["about.services.consulting.item1","Консалтинг — пункт 1","Бухгалтерський"],
 ["about.services.consulting.item2","Консалтинг — пункт 2","Фінансовий"],
 ["about.services.consulting.item3","Консалтинг — пункт 3","Податковий"],
 ["about.services.consulting.item4","Консалтинг — пункт 4","Експертні консультації"],
 ["about.services.certification.title","Картка — Професійна сертифікація (заголовок)","ПРОФЕСІЙНА СЕРТИФІКАЦІЯ"],
 ["about.services.certification.item1","Професійна сертифікація — пункт 1","Оцінювання компетентностей"],
 ["about.services.certification.item2","Професійна сертифікація — пункт 2","Визнання результатів навчання"],
 ["about.services.certification.item3","Професійна сертифікація — пункт 3","Присвоєння/підтвердження професійних кваліфікацій"],
 ["about.services.certification.item4","Професійна сертифікація — пункт 4","Видача сертифікатів"],
] as const;
type Entry = { key: string; value: string; draft: string | null };
export default function CmsEditor() {
 const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
 const [token,setToken]=useState(""); const [uid,setUid]=useState("");
 const [items,setItems]=useState<Entry[]>([]); const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 async function api(path:string,init:RequestInit={},jwt=token) {
  const response=await fetch(url+"/rest/v1/"+path,{...init,headers:{apikey:anon,Authorization:"Bearer "+(jwt||anon),"Content-Type":"application/json",...(init.headers||{})},cache:"no-store"});
  if(!response.ok) throw new Error("Помилка CMS ("+response.status+"). Перевірте таблиці та права доступу Supabase.");
  const body=await response.text(); return body?JSON.parse(body):null;
 }
 async function signIn(e:React.FormEvent) {
  e.preventDefault(); setBusy(true); setMessage("");
  try {
   const response=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:anon,"Content-Type":"application/json"},body:JSON.stringify({email,password})});
   if(!response.ok) throw new Error("Невірний email або пароль.");
   const session=await response.json();
   const members=await api("cms_admins?select=user_id&user_id=eq."+encodeURIComponent(session.user.id),{},session.access_token);
   if(!members?.length) throw new Error("Цей акаунт не має прав адміністратора.");
   const data=await api("cms_content?select=key,value,draft",{},session.access_token);
   setUid(session.user.id); setToken(session.access_token); setItems(data||[]); setPassword("");
  } catch(e) { setMessage(e instanceof Error?e.message:"Помилка входу."); } finally { setBusy(false); }
 }
 function valueFor(key:string,fallback:string) {
  const item=items.find(x=>x.key===key); return item?.draft ?? item?.value ?? fallback;
 }
 function change(key:string,value:string) {
  setItems(old=>old.some(x=>x.key===key)?old.map(x=>x.key===key?{...x,draft:value}:x):[...old,{key,value:"",draft:value}]);
 }
 async function save(key:string,fallback:string,publish:boolean) {
  setBusy(true); setMessage("");
  try {
   const item=items.find(x=>x.key===key); const value=item?.draft ?? item?.value ?? fallback;
   const payload={key,value:publish?value:(item?.value||fallback),draft:publish?null:value,updated_by:uid};
   await api("cms_content?on_conflict=key",{method:"POST",headers:{Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(payload)});
   setItems(old=>old.some(x=>x.key===key)?old.map(x=>x.key===key?{...x,...payload}:x):[...old,{...payload}]);
   setMessage(publish?"Опубліковано.":"Чернетку збережено.");
  } catch(e) { setMessage(e instanceof Error?e.message:"Не вдалося зберегти."); } finally { setBusy(false); }
 }
 const panel:React.CSSProperties={background:"#0d2235",border:"1px solid #31506a",borderRadius:12,padding:14,color:"#f1f8ff"};
 return <main style={{minHeight:"100vh",background:"#020c15",color:"#edf7ff",padding:"70px 20px 50px",fontFamily:"Arial,sans-serif"}}>
 <div style={{maxWidth:850,margin:"auto"}}><Link href="/" style={{color:"#80caff"}}>← На сайт</Link><h1 style={{fontSize:32,margin:"24px 0 8px"}}>AKC Control</h1><p style={{color:"#a9bfd0",marginBottom:30}}>Редагування текстів сайту без зміни дизайну</p>
 {!url||!anon?<p>CMS не налаштована: додайте NEXT_PUBLIC_SUPABASE_URL і NEXT_PUBLIC_SUPABASE_ANON_KEY.</p>:!token?
 <form onSubmit={signIn} style={{display:"grid",gap:14,maxWidth:420}}>
 <label>Email адміністратора<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} style={{...panel,width:"100%",display:"block",marginTop:8}}/></label>
 <label>Пароль<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} style={{...panel,width:"100%",display:"block",marginTop:8}}/></label>
 <button disabled={busy} style={{...panel,background:"#a6dfff",color:"#041421",fontWeight:700,cursor:"pointer"}}>Увійти</button></form>:
 <><button onClick={()=>{setToken("");setUid("");setItems([])}} style={{...panel,marginBottom:20,cursor:"pointer"}}>Вийти</button>
 <p style={{color:"#a9bfd0"}}>Текстові поля — змінюйте потрібний текст, збережіть чернетку або опублікуйте.</p>
 {fields.map(([key,label,fallback])=><section key={key} style={{...panel,marginBottom:14}}>
 <label htmlFor={key} style={{display:"block",fontWeight:700,marginBottom:10}}>{label}</label>
 <textarea id={key} rows={3} value={valueFor(key,fallback)} onChange={e=>change(key,e.target.value)} style={{...panel,width:"100%",resize:"vertical"}}/>
 <div style={{display:"flex",gap:10,marginTop:12,flexWrap:"wrap"}}>
 <button disabled={busy} onClick={()=>save(key,fallback,false)} style={{...panel,cursor:"pointer"}}>Зберегти чернетку</button>
 <button disabled={busy} onClick={()=>save(key,fallback,true)} style={{...panel,background:"#a6dfff",color:"#041421",fontWeight:700,cursor:"pointer"}}>Опублікувати</button>
 </div></section>)}</>}
 {message&&<p role="status" style={{color:"#a6dfff"}}>{message}</p>}
 </div></main>;
}
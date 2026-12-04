"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import "./industries.css";
import { ExpertiseHeader, expertiseFont } from "../expertise/ExpertiseView";
import expertiseStyles from "../expertise/expertise.module.css";

const defaultSectors = [
  { name: "ПОСЛУГИ", heading: "Сфера послуг", description: "Фінансовий контроль, облік і консультаційна підтримка сервісних компаній." },
  { name: "МЕДИЦИНА", heading: "Медичний бізнес", description: "Підтримка медичних закладів з урахуванням галузевих вимог і процесів." },
  { name: "РОЗДРІБНА ТОРГІВЛЯ", heading: "Роздрібна торгівля", description: "Контроль товарних операцій, обліку, звітності та фінансових ризиків." },
  { name: "ВИРОБНИЦТВО", heading: "Виробництво", description: "Аналіз витрат, виробничих процесів та управлінських рішень." },
  { name: "АГРОБІЗНЕС", heading: "Агробізнес", description: "Регуляторні вимоги, фінансовий контроль та супровід бізнес-процесів." },
];

export default function IndustriesPage() {
  const [active, setActive] = useState(4);
  const [cms, setCms] = useState<Record<string, string>>({});
  const cmsText = (key: string, fallback: string) => cms[key] ?? fallback;
  useEffect(() => {
    const cmsUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const cmsKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!cmsUrl || !cmsKey) return;
    fetch(cmsUrl + "/rest/v1/cms_published?select=key,value", {
      headers: { apikey: cmsKey, Authorization: "Bearer " + cmsKey },
      cache: "no-store",
    }).then(response => response.ok ? response.json() : [])
      .then((rows: { key: string; value: string }[]) => {
        const values: Record<string, string> = {};
        rows.forEach(row => { values[row.key] = row.value; });
        setCms(values);
      }).catch(() => {});
  }, []);
  const sectors = defaultSectors.map((sector, index) => {
    const key = ["services", "medical", "retail", "manufacturing", "agribusiness"][index];
    return {
      ...sector,
      name: cmsText("industries." + key + ".name", sector.name),
      heading: cmsText("industries." + key + ".heading", sector.heading),
      description: cmsText("industries." + key + ".description", sector.description),
    };
  });
  return (
    <main className={`industries-page ${expertiseStyles.page} ${expertiseFont}`}>
      <ExpertiseHeader active="industries" />
      <section className="industries-stage" aria-labelledby="industries-title">
        <div className="industries-panel">
          <p className="industries-kicker">03 / ГАЛУЗІ</p>
          <h1 id="industries-title">{cmsText("industries.page.titleLine1", "РОЗУМІЄМО")}<br /><em>{cmsText("industries.page.titleLine2", "КОНТЕКСТ БІЗНЕСУ.")}</em></h1>
          <p className="industries-intro">{cmsText("industries.page.intro", "Рішення АКЦ враховують специфіку галузі, регулювання та бізнес-процесів.")}</p>
          <div className="industries-diagram">
            <div className="industries-plot">
              <svg className="industries-line-svg industries-line-desktop" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1000" d="M 20 114 L 820 294" /></svg>
              <svg className="industries-line-svg industries-line-mobile" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1000" d="M 80 90 L 920 210" /></svg>
            {sectors.map((sector, i) => (
              <button type="button" key={sector.name}
                className={`industries-node industries-node-${i + 1}${active === i ? " selected" : ""}`}
                aria-pressed={active === i} onClick={() => setActive(i)}>
                <span>{sector.name}</span><i aria-hidden="true" />
              </button>
            ))}
              <div key={active} className={`industries-detail industries-detail-${active + 1}`} aria-live="polite">
              <strong>{sectors[active].heading}</strong>
              <p>{sectors[active].description}</p>
              <Link href={active === 4 ? "/industries/agribusiness" : active === 3 ? "/industries/manufacturing" : active === 0 ? "/industries/services" : active === 2 ? "/industries/retail" : "/industries/medical"}>Детальніше →</Link>
              </div>
            </div>
          </div>
        </div>
        <div className="industries-image" aria-hidden="true" />
      </section>
    </main>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";

const pages = [
  ["Головна", "/"],
  ["Про АКЦ", "/about"],
  ["Галузі", "/industries"],
  ["Послуги", "/industries/services"],
  ["Медицина", "/industries/medical"],
  ["Роздрібна торгівля", "/industries/retail"],
  ["Виробництво", "/industries/manufacturing"],
  ["Агробізнес", "/industries/agribusiness"],
  ["Експертиза", "/expertise"],
  ["Аудит", "/expertise/audit"],
  ["Бухгалтерський облік", "/expertise/accounting"],
  ["Юридичний супровід", "/expertise/legal"],
  ["Консалтинг", "/expertise/consulting"],
  ["Цифрові рішення", "/expertise/digital"],
  ["Підвищення кваліфікації", "/expertise/qualification"],
  ["Калькулятор", "/expertise/calculator"],
  ["Новини", "/insights"],
  ["Контакти", "/contacts"],
  ["Кваліфікаційний центр", "/qualification-center"],
] as const;

const editableSelector = "h1,h2,h3,h4,h5,h6,p,li,span,small,strong,em,blockquote,label,figcaption,td,th,a,button";
const excludedSelector = "nav,input,textarea,select,option,script,style,[contenteditable],[data-cms-ignore],[role=button]";

type Item = { key: string; value: string; draft: string | null };
type Selected = { key: string; originalText: string; element: HTMLElement };

export default function VisualEditor({ items, save }: {
  items: Item[];
  save: (key: string, value: string, publish: boolean) => Promise<void>;
}) {
  const [path, setPath] = useState<string>(pages[0][1]);
  const [customPath, setCustomPath] = useState("");
  const [selected, setSelected] = useState<Selected | null>(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const attach = () => {
      const doc = iframe.contentDocument;
      if (!doc) return;
      // Include the full page, including the site header and footer, not only <main>.
      const root = doc.body;
      const nodes = Array.from(root.querySelectorAll<HTMLElement>(editableSelector)).filter(
        (el) =>
          !el.closest(excludedSelector) &&
          !el.querySelector(editableSelector) &&
          !el.querySelector("svg") &&
          !!el.textContent?.trim(),
      );

      nodes.forEach((node) => {
        if (!node.dataset.cmsKey) {
          const parts: string[] = [];
          let current: Element | null = node;
          while (current && current !== root) {
            const parent: Element | null = current.parentElement;
            const index = parent ? Array.from(parent.children).indexOf(current) : 0;
            parts.unshift(current.tagName.toLowerCase() + index);
            current = parent;
          }
          node.dataset.cmsKey =
            "page." + path.split("/").filter(Boolean).join(".") + "." + parts.join(".");
        }
        if (node.dataset.cmsEditorAttached === "1") return;
        node.dataset.cmsEditorAttached = "1";
        node.style.cursor = "text";
        node.style.outlineOffset = "5px";
        node.title = "Двічі натисніть, щоб редагувати";
        node.addEventListener("mouseenter", () => {
          node.style.outline = "2px dashed #71c8ff";
        });
        node.addEventListener("mouseleave", () => {
          node.style.outline = "";
        });
        node.addEventListener("dblclick", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const key = node.dataset.cmsKey || "";
          const item = itemsRef.current.find((entry) => entry.key === key);
          setSelected({ key, originalText: node.textContent || "", element: node });
          setValue(item?.draft ?? item?.value ?? node.textContent ?? "");
          node.contentEditable = "true";
          node.focus();
          const selection = doc.getSelection();
          const range = doc.createRange();
          range.selectNodeContents(node);
          range.collapse(false);
          selection?.removeAllRanges();
          selection?.addRange(range);
          node.addEventListener("input", () => setValue(node.innerText), { passive: true });
          node.addEventListener(
            "keydown",
            (keyEvent) => {
              if (keyEvent.key === "Escape") {
                keyEvent.preventDefault();
                node.textContent = node.dataset.cmsOriginalText ?? node.textContent ?? "";
                node.contentEditable = "false";
                setSelected(null);
              }
            },
            true,
          );
          node.dataset.cmsOriginalText = node.textContent || "";
        }, true);
      });
    };

    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(attach, 1800);
    };
    iframe.addEventListener("load", schedule);
    schedule();
    return () => {
      iframe.removeEventListener("load", schedule);
      if (timer) clearTimeout(timer);
    };
  }, [path]);

  function cancelEdit() {
    if (selected) {
      selected.element.textContent = selected.originalText;
      selected.element.contentEditable = "false";
    }
    setSelected(null);
    setValue("");
  }

  async function submit(publish: boolean) {
    if (!selected) return;
    setBusy(true);
    try {
      await save(selected.key, value, publish);
      selected.element.contentEditable = "false";
      if (publish) frame.current?.contentWindow?.location.reload();
      setSelected(null);
      setValue("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <label htmlFor="cms-page">Сторінка:</label>
        <select
          id="cms-page"
          value={path}
          onChange={(event) => {
            setPath(event.target.value);
            setSelected(null);
          }}
          style={{ padding: 12, borderRadius: 8, background: "#10263a", color: "white", border: "1px solid #3b617a" }}
        >
          {pages.map(([name, url]) => <option value={url} key={url}>{name}</option>)}
        </select>
        <label htmlFor="cms-custom-path">Або шлях сторінки:</label>
        <input
          id="cms-custom-path"
          value={customPath}
          onChange={(event) => setCustomPath(event.target.value)}
          placeholder="/шлях-сторінки"
          style={{ minWidth: 190, padding: 12, borderRadius: 8, background: "#10263a", color: "white", border: "1px solid #3b617a" }}
        />
        <button
          type="button"
          onClick={() => {
            const nextPath = customPath.trim();
            if (nextPath.startsWith("/") && !nextPath.startsWith("//")) {
              setPath(nextPath);
              setSelected(null);
            }
          }}
          style={{ padding: 12, borderRadius: 8, cursor: "pointer" }}
        >
          Відкрити
        </button>
        <span style={{ color: "#91b8d0", fontSize: 13 }}>
          Наведіть курсор на текст і двічі натисніть, щоб редагувати. Доступні заголовки, описи, списки, підписи та тексти кнопок і посилань.
        </span>
      </div>

      <iframe
        ref={frame}
        title="Попередній перегляд сайту АКЦ"
        src={path}
        style={{ width: "100%", height: "min(72vh,850px)", background: "#020c15", border: "1px solid #42637b", borderRadius: 12 }}
      />

      {selected && (
        <section style={{ padding: 18, border: "1px solid #477394", borderRadius: 12, background: "#10263a" }}>
          <strong>Редагування прямо на сторінці</strong>
          <p style={{ fontSize: 12, color: "#9db9cb", overflowWrap: "anywhere" }}>{selected.key}</p>
          <textarea
            aria-label="Новий текст"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            rows={4}
            style={{ width: "100%", padding: 12, background: "#051626", color: "white", border: "1px solid #547c98", borderRadius: 8 }}
          />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
            <button disabled={busy} onClick={() => submit(false)}>Зберегти чернетку</button>
            <button disabled={busy} onClick={() => submit(true)}>Опублікувати</button>
            <button disabled={busy} onClick={cancelEdit}>Скасувати</button>
          </div>
        </section>
      )}
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";

const pages = [
  ["Головна", "/"], ["Про АКЦ", "/about"], ["Галузі", "/industries"],
  ["Послуги", "/industries/services"], ["Медицина", "/industries/medical"],
  ["Роздрібна торгівля", "/industries/retail"], ["Виробництво", "/industries/manufacturing"],
  ["Агробізнес", "/industries/agribusiness"], ["Експертиза", "/expertise"],
  ["Аудит", "/expertise/audit"], ["Бухгалтерський облік", "/expertise/accounting"],
  ["Юридичний супровід", "/expertise/legal"], ["Консалтинг", "/expertise/consulting"],
  ["Цифрові рішення", "/expertise/digital"], ["Підвищення кваліфікації", "/expertise/qualification"],
  ["Калькулятор", "/expertise/calculator"], ["Новини", "/insights"],
  ["Контакти", "/contacts"], ["Кваліфікаційний центр", "/qualification-center"],
] as const;

const editableSelector = "h1,h2,h3,h4,h5,h6,p,li,span,small,strong,em,blockquote,label,figcaption,td,th,a,button";
const excludedSelector = "nav,header,footer,input,textarea,select,option,script,style,[contenteditable],[data-cms-ignore],[role=button]";

type Item = { key: string; value: string; draft: string | null };
type Selected = { key: string; originalText: string; element: HTMLElement };

function makeKey(node: HTMLElement, root: HTMLElement, path: string) {
  const parts: string[] = [];
  let current: Element | null = node;
  while (current && current !== root) {
    const parent: Element | null = current.parentElement;
    const index = parent ? Array.from(parent.children).indexOf(current) : 0;
    parts.unshift(current.tagName.toLowerCase() + index);
    current = parent;
  }
  return "page." + path.split("/").filter(Boolean).join(".") + "." + parts.join(".");
}

export default function VisualEditor({ items, save }: {
  items: Item[];
  save: (key: string, value: string, publish: boolean) => Promise<void>;
}) {
  const [path, setPath] = useState<string>(pages[0][1]);
  const [customPath, setCustomPath] = useState("");
  const [selected, setSelected] = useState<Selected | null>(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [frameReady, setFrameReady] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    let detach = () => {};
    const attach = () => {
      detach();
      const doc = iframe.contentDocument;
      const root = doc?.body;
      if (!doc || !root) return;
      setFrameReady(true);

      // Event delegation: catches text rendered after hydration and during client-side animations.
      const FrameElement = doc.defaultView?.Element;
      const FrameHTMLElement = doc.defaultView?.HTMLElement;
      const onDoubleClick = (event: MouseEvent) => {
        const target = event.target;
        if (!FrameElement || !(target instanceof FrameElement)) return;
        const node = target.closest<HTMLElement>(editableSelector);
        if (!node || !root.contains(node) || node.closest(excludedSelector)) return;
        if (node.querySelector(editableSelector) || node.querySelector("svg") || !node.textContent?.trim()) return;

        event.preventDefault();
        event.stopPropagation();
        const key = node.dataset.cmsKey || makeKey(node, root, path);
        node.dataset.cmsKey = key;
        const item = itemsRef.current.find((entry) => entry.key === key);
        const originalText = node.textContent || "";
        node.dataset.cmsOriginalText = originalText;
        setSelected({ key, originalText, element: node });
        setValue(item?.draft ?? item?.value ?? originalText);
        node.contentEditable = "true";
        node.setAttribute("spellcheck", "true");
        node.focus();
        const selection = doc.getSelection();
        const range = doc.createRange();
        range.selectNodeContents(node);
        range.collapse(false);
        selection?.removeAllRanges();
        selection?.addRange(range);
      };

      const onInput = (event: Event) => {
        const target = event.target;
        if (FrameHTMLElement && target instanceof FrameHTMLElement && target.isContentEditable) {
          setValue(target.innerText);
        }
      };

      const onKeyDown = (event: KeyboardEvent) => {
        const target = event.target;
        if (event.key === "Escape" && target instanceof HTMLElement && target.isContentEditable) {
          event.preventDefault();
          target.textContent = target.dataset.cmsOriginalText ?? target.textContent ?? "";
          target.contentEditable = "false";
          setSelected(null);
          setValue("");
        }
      };

      const onMouseOver = (event: MouseEvent) => {
        const target = event.target;
        if ((!FrameElement || !(target instanceof FrameElement))) return;
        const node = target.closest<HTMLElement>(editableSelector);
        if (!node || !root.contains(node) || node.closest(excludedSelector) ||
            node.querySelector(editableSelector) || node.querySelector("svg") || !node.textContent?.trim()) return;
        node.style.outline = "2px dashed #71c8ff";
        node.style.outlineOffset = "5px";
        node.style.cursor = "text";
      };
      const onMouseOut = (event: MouseEvent) => {
        const target = event.target;
        if ((!FrameHTMLElement || !(target instanceof FrameHTMLElement))) return;
        if (target !== doc.activeElement && !target.isContentEditable) target.style.outline = "";
      };

      doc.addEventListener("dblclick", onDoubleClick, true);
      doc.addEventListener("input", onInput, true);
      doc.addEventListener("keydown", onKeyDown, true);
      doc.addEventListener("mouseover", onMouseOver, true);
      doc.addEventListener("mouseout", onMouseOut, true);
      detach = () => {
        doc.removeEventListener("dblclick", onDoubleClick, true);
        doc.removeEventListener("input", onInput, true);
        doc.removeEventListener("keydown", onKeyDown, true);
        doc.removeEventListener("mouseover", onMouseOver, true);
        doc.removeEventListener("mouseout", onMouseOut, true);
      };
    };

    const onLoad = () => attach();
    iframe.addEventListener("load", onLoad);
    if (iframe.contentDocument?.readyState === "complete") attach();
    return () => {
      iframe.removeEventListener("load", onLoad);
      detach();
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
      selected.element.textContent = value;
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
        <select id="cms-page" value={path} onChange={(event) => {
          setPath(event.target.value); setSelected(null); setFrameReady(false);
        }} style={{ padding: 12, borderRadius: 8, background: "#10263a", color: "white", border: "1px solid #3b617a" }}>
          {pages.map(([name, route]) => <option value={route} key={route}>{name}</option>)}
        </select>
        <label htmlFor="cms-custom-path">Або шлях сторінки:</label>
        <input id="cms-custom-path" value={customPath} onChange={(event) => setCustomPath(event.target.value)}
          placeholder="/шлях-сторінки" style={{ minWidth: 190, padding: 12, borderRadius: 8, background: "#10263a", color: "white", border: "1px solid #3b617a" }} />
        <button type="button" onClick={() => {
          const nextPath = customPath.trim();
          if (nextPath.startsWith("/") && !nextPath.startsWith("//")) {
            setPath(nextPath); setSelected(null); setFrameReady(false);
          }
        }} style={{ padding: 12, borderRadius: 8, cursor: "pointer" }}>Відкрити</button>
        <span style={{ color: "#91b8d0", fontSize: 13 }}>
          {frameReady ? "Двічі натисніть на потрібний текст у попередньому перегляді. Він відкриється для редагування." : "Завантаження сторінки…"}
        </span>
      </div>

      <iframe ref={frame} title="Попередній перегляд сайту АКЦ" src={path}
        style={{ width: "100%", height: "min(72vh,850px)", background: "#020c15", border: "1px solid #42637b", borderRadius: 12 }} />

      {selected && (
        <section style={{ padding: 18, border: "1px solid #477394", borderRadius: 12, background: "#10263a" }}>
          <strong>Редагування прямо на сторінці</strong>
          <p style={{ fontSize: 12, color: "#9db9cb", overflowWrap: "anywhere" }}>{selected.key}</p>
          <textarea aria-label="Новий текст" value={value} onChange={(event) => setValue(event.target.value)} rows={4}
            style={{ width: "100%", padding: 12, background: "#051626", color: "white", border: "1px solid #547c98", borderRadius: 8 }} />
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

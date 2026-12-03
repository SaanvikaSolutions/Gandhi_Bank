import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bold, Code, Eye, Heading2, Heading3, Italic, Link2, List, ListOrdered, Redo2, Underline, Undo2 } from "lucide-react";

interface DynamicEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}

const formats = [
  { command: "bold", label: "Bold", icon: Bold },
  { command: "italic", label: "Italic", icon: Italic },
  { command: "underline", label: "Underline", icon: Underline },
  { command: "insertUnorderedList", label: "Bullet list", icon: List },
  { command: "insertOrderedList", label: "Numbered list", icon: ListOrdered },
  { command: "formatBlock", argument: "h2", label: "Heading 2", icon: Heading2 },
  { command: "formatBlock", argument: "h3", label: "Heading 3", icon: Heading3 },
  { command: "formatBlock", argument: "p", label: "Paragraph" },
];

export function DynamicEditor({ value, onChange, placeholder = "Write description here…", required = false }: DynamicEditorProps) {
  const editor = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [showHtml, setShowHtml] = useState(false);
  const [active, setActive] = useState<string[]>([]);
  const [link, setLink] = useState<string>();
  const [linkError, setLinkError] = useState("");
  const linkInput = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    if (editor.current && editor.current.innerHTML !== value) editor.current.innerHTML = value || "";
  }, [value, showHtml]);

  useEffect(() => {
    const readSelection = () => {
      const selection = window.getSelection();
      if (!editor.current || !selection?.rangeCount || !editor.current.contains(selection.anchorNode)) return;
      savedRange.current = selection.getRangeAt(0).cloneRange();
      const block = document.queryCommandValue("formatBlock").toLowerCase();
      setActive(formats.filter(item => item.argument ? block === item.argument : document.queryCommandState(item.command)).map(item => item.label));
    };
    document.addEventListener("selectionchange", readSelection);
    return () => document.removeEventListener("selectionchange", readSelection);
  }, []);

  function write() {
    if (editor.current) onChange(editor.current.innerHTML);
  }

  function restoreSelection() {
    if (!editor.current) return;
    editor.current.focus();
    const selection = window.getSelection();
    if (selection && savedRange.current && editor.current.contains(savedRange.current.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(savedRange.current);
    }
  }

  function execute(command: string, argument?: string) {
    restoreSelection();
    document.execCommand(command, false, argument);
    write();
  }

  function insertLink() {
    if (!link?.trim()) { setLinkError("Enter a link URL."); return; }
    try {
      const url = new URL(link.trim(), window.location.origin);
      if (!["https:", "http:", "mailto:", "tel:"].includes(url.protocol)) throw new Error("Invalid protocol");
      const address = link.trim();
      const href = /^\/(?!\/)|^#/.test(address) && url.origin === window.location.origin ? address : url.href;
      restoreSelection();
      const selection = window.getSelection();
      if (selection?.isCollapsed) {
        const element = document.createElement("a");
        element.setAttribute("href", href);
        element.textContent = address;
        document.execCommand("insertHTML", false, element.outerHTML);
      } else {
        document.execCommand("createLink", false, href);
      }
      write();
      setLink(undefined);
      setLinkError("");
    } catch {
      setLinkError("Use an HTTP, HTTPS, email, or phone link.");
    }
  }

  return <div className="admin-surface overflow-hidden">
    <div className="admin-editor-toolbar" role="group" aria-label="Text formatting">
      {formats.map(({ command, argument, label, icon: Icon }) => <button key={label} type="button" className="admin-icon-button"
        aria-label={label} title={label} aria-pressed={!showHtml && active.includes(label)} disabled={showHtml}
        onMouseDown={event => event.preventDefault()} onClick={() => execute(command, argument)}>
        {Icon ? <Icon size={16} aria-hidden="true" /> : "P"}
      </button>)}
      <button type="button" className="admin-icon-button" title="Undo" aria-label="Undo" disabled={showHtml} onMouseDown={event => event.preventDefault()} onClick={() => execute("undo")}><Undo2 size={16} /></button>
      <button type="button" className="admin-icon-button" title="Redo" aria-label="Redo" disabled={showHtml} onMouseDown={event => event.preventDefault()} onClick={() => execute("redo")}><Redo2 size={16} /></button>
      <button type="button" className="admin-icon-button" title="Insert link" aria-label="Insert link" disabled={showHtml} aria-expanded={link !== undefined}
        onMouseDown={event => event.preventDefault()} onClick={() => {
          setLink("");
          setLinkError("");
          window.requestAnimationFrame(() => linkInput.current?.focus());
        }}><Link2 size={16} /></button>
      <button type="button" className="admin-button admin-button-outline" onClick={() => { setShowHtml(!showHtml); setLink(undefined); }}>
        {showHtml ? <Eye size={15} aria-hidden="true" /> : <Code size={15} aria-hidden="true" />}{showHtml ? "Visual mode" : "HTML mode"}
      </button>
    </div>
    {link !== undefined && <div className="admin-record-tools px-3">
      <label className="admin-field">Link URL<input ref={linkInput} className="admin-control" value={link} onChange={event => setLink(event.target.value)}
        onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); insertLink(); } }} /></label>
      <button type="button" className="admin-button admin-button-primary" onClick={insertLink}>Insert</button>
      <button type="button" className="admin-button admin-button-outline" onClick={() => { setLink(undefined); restoreSelection(); }}>Cancel</button>
      {linkError && <p role="alert" className="text-sm text-red-800">{linkError}</p>}
    </div>}
    {showHtml ? <textarea className="admin-control admin-mono min-h-64 rounded-none border-0" aria-label="HTML source" aria-required={required || undefined} value={value} onChange={event => onChange(event.target.value)} />
      : <div ref={editor} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Description"
          aria-required={required || undefined} className="admin-rich-text prose max-w-none" data-placeholder={placeholder} onInput={write} />}
  </div>;
}

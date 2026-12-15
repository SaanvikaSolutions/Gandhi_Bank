import { AdminText } from "./AdminLanguage";
import { useEffect, useId, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { AdminFieldLabel } from "./AdminPrimitives";

export function AdminFileDrop({ label, value, onChange, kind = "pdf", disabled = false, required = false }: {
  label: string; value: File | null; onChange: (value: File | null) => void; kind?: "pdf" | "image"; disabled?: boolean; required?: boolean;
}) {
  const id = useId();
  const [failure, setFailure] = useState("");
  const [validating, setValidating] = useState(false);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const version = useRef(0);

  useEffect(() => () => { version.current += 1; }, []);

  async function choose(file?: File) {
    const selection = ++version.current;
    setFailure("");
    setValidating(false);
    onChange(null);
    if (input.current) input.current.value = "";
    if (!file) return;
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      setFailure("Choose a file between 1 byte and 10 MB.");
      return;
    }
    if (kind === "image") {
      if (!/\.(jpe?g|png|gif|webp|avif)$/i.test(file.name)) setFailure("Choose a JPG, PNG, GIF, WebP, or AVIF image.");
      else onChange(file);
      return;
    }
    setValidating(true);
    try {
      const pdf = /\.pdf$/i.test(file.name) && await file.slice(0, 5).text() === "%PDF-";
      if (selection !== version.current) return;
      if (pdf) onChange(file);
      else setFailure("Choose a valid PDF file.");
    } catch {
      if (selection === version.current) setFailure("This file couldn’t be read.");
    } finally {
      if (selection === version.current) setValidating(false);
    }
  }

  return <div className="admin-file-drop" data-dragging={dragging}
    onDragOver={event => { event.preventDefault(); if (!disabled) setDragging(true); }}
    onDragLeave={() => setDragging(false)}
    onDrop={event => {
      event.preventDefault();
      setDragging(false);
      if (!disabled) void choose(event.dataTransfer.files[0]);
    }}>
    <Upload size={20} aria-hidden="true" />
    <label className="admin-field" htmlFor={id}><AdminFieldLabel required={required}>{label}</AdminFieldLabel></label>
    <p className="text-sm text-[var(--admin-muted)]" id={id + "-help"}>Drop a {kind === "pdf" ? "PDF" : "file"} here or choose one. Up to 10 MB.</p>
    <input ref={input} type="file" id={id} className="admin-control" disabled={disabled}
      aria-describedby={id + "-help"} aria-required={required || undefined} aria-invalid={Boolean(failure)} accept={kind === "pdf" ? ".pdf,application/pdf" : "image/jpeg,image/png,image/gif,image/webp,image/avif"}
      onChange={event => void choose(event.target.files?.[0])} />
    {validating && <p role="status" className="text-sm"><AdminText text={"Checking PDF…"} /></p>}
    {failure && <p role="alert" className="text-sm text-red-800">{failure}</p>}
    {value && <div className="admin-header-actions text-sm">
      <strong className="min-w-0 break-all">{value.name}</strong><span>{(value.size / 1024).toFixed(1)} KB</span>
      <button type="button" disabled={disabled} className="admin-button admin-button-outline" onClick={() => void choose()}><AdminText text={"Remove selected file"} /></button>
    </div>}
  </div>;
}

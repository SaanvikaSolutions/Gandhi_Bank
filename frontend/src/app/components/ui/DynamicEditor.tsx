import React, { useRef, useEffect, useState } from "react";
import { Bold, Italic, Underline, List, ListOrdered, Heading2, Heading3, Code, Eye, RefreshCw } from "lucide-react";

interface DynamicEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function DynamicEditor({ value, onChange, placeholder = "Write description here..." }: DynamicEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showHtml, setShowHtml] = useState(false);
  const [htmlValue, setHtmlValue] = useState(value);
  const isSelfChanging = useRef(false);

  // Sync internal states when value changes from outside
  useEffect(() => {
    if (isSelfChanging.current) {
      isSelfChanging.current = false;
      return;
    }
    setHtmlValue(value);
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const executeCommand = (command: string, arg: string = "") => {
    document.execCommand(command, false, arg);
    handleContentChange();
  };

  const handleContentChange = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      isSelfChanging.current = true;
      setHtmlValue(html);
      onChange(html);
    }
  };

  const handleHtmlChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setHtmlValue(val);
    isSelfChanging.current = true;
    onChange(val);
    if (editorRef.current) {
      editorRef.current.innerHTML = val;
    }
  };

  // Prevent default key behaviors for standard editor clean-up if needed
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      // Allow default enter behavior but we can clean up if desired.
    }
  };

  return (
    <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-sm focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
      {/* Toolbar */}
      <div className="bg-slate-50 border-b border-slate-200 p-2 flex flex-wrap gap-1 items-center justify-between">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => executeCommand("bold")}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition"
            title="Bold"
            disabled={showHtml}
          >
            <Bold size={16} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("italic")}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition"
            title="Italic"
            disabled={showHtml}
          >
            <Italic size={16} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("underline")}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition"
            title="Underline"
            disabled={showHtml}
          >
            <Underline size={16} />
          </button>

          <span className="w-[1px] h-6 bg-slate-200 mx-1"></span>

          <button
            type="button"
            onClick={() => executeCommand("insertUnorderedList")}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition"
            title="Bullet List"
            disabled={showHtml}
          >
            <List size={16} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("insertOrderedList")}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition"
            title="Numbered List"
            disabled={showHtml}
          >
            <ListOrdered size={16} />
          </button>

          <span className="w-[1px] h-6 bg-slate-200 mx-1"></span>

          <button
            type="button"
            onClick={() => executeCommand("formatBlock", "<h2>")}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition font-bold text-xs flex items-center gap-0.5"
            title="Heading 2"
            disabled={showHtml}
          >
            <Heading2 size={16} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("formatBlock", "<h3>")}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition font-bold text-xs flex items-center gap-0.5"
            title="Heading 3"
            disabled={showHtml}
          >
            <Heading3 size={16} />
          </button>
          <button
            type="button"
            onClick={() => executeCommand("formatBlock", "<p>")}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-700 transition text-xs font-semibold"
            title="Paragraph"
            disabled={showHtml}
          >
            P
          </button>

          <span className="w-[1px] h-6 bg-slate-200 mx-1"></span>

          <button
            type="button"
            onClick={() => {
              if (editorRef.current) {
                editorRef.current.innerHTML = "";
                handleContentChange();
              }
            }}
            className="p-1.5 rounded hover:bg-slate-200 text-red-500 transition"
            title="Clear All"
            disabled={showHtml}
          >
            <RefreshCw size={14} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowHtml(!showHtml)}
          className={`px-3 py-1 text-xs rounded font-medium flex items-center gap-1.5 transition ${
            showHtml ? "bg-blue-600 text-white" : "bg-slate-200 hover:bg-slate-300 text-slate-700"
          }`}
        >
          {showHtml ? (
            <>
              <Eye size={12} />
              <span>Visual Mode</span>
            </>
          ) : (
            <>
              <Code size={12} />
              <span>HTML Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Editor Body */}
      <div className="relative min-h-[250px]">
        {showHtml ? (
          <textarea
            value={htmlValue}
            onChange={handleHtmlChange}
            className="w-full min-h-[250px] p-4 font-mono text-sm border-0 focus:ring-0 focus:outline-none bg-slate-900 text-slate-100 resize-y"
            placeholder="Write HTML here..."
          />
        ) : (
          <div
            ref={editorRef}
            contentEditable
            onInput={handleContentChange}
            onKeyDown={handleKeyDown}
            className="w-full min-h-[250px] p-4 focus:outline-none prose max-w-none prose-slate"
            style={{ minHeight: "250px" }}
            {...({ placeholder } as any)}
          />
        )}
      </div>
    </div>
  );
}

import React, { useRef, useEffect } from "react";

export default function TextEditor({ value = "", onChange }) {
  const editorRef = useRef(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const current = el.innerHTML || "";
    if ((value || "") !== current) el.innerHTML = value || "";
  }, [value]);

  const exec = (command, arg = null) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, arg);
  };

  const handleInput = () => {
    const el = editorRef.current;
    if (!el) return;
    onChange?.(el.innerHTML);
  };

  return (
    <div className="border border-gray-300 rounded-md focus-within:ring-2 focus-within:ring-blue-500 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-1 border-b border-gray-200 bg-gray-50 p-1">
        <button type="button" onClick={() => exec("bold")} className="px-2 py-1 text-xs rounded border hover:bg-gray-200">B</button>
        <select onChange={(e) => exec("fontSize", e.target.value)} className="px-2 py-1 text-xs rounded border" defaultValue="3">
          <option value="2">Small</option>
          <option value="3">Normal</option>
          <option value="4">Large</option>
          <option value="5">Larger</option>
          <option value="6">Huge</option>
        </select>
        <span className="mx-1 h-5 w-px bg-gray-300" />
        <button type="button" onClick={() => exec("justifyLeft")} className="px-2 py-1 text-xs rounded border hover:bg-gray-200">Left</button>
        <button type="button" onClick={() => exec("justifyCenter")} className="px-2 py-1 text-xs rounded border hover:bg-gray-200">Center</button>
        <button type="button" onClick={() => exec("justifyRight")} className="px-2 py-1 text-xs rounded border hover:bg-gray-200">Right</button>
      </div>

      {/* Editor: fixed height + scroll */}
      <div
        ref={editorRef}
        contentEditable
        dir="ltr"
        className="h-[240px] overflow-y-auto p-3 text-sm focus:outline-none"
        onInput={handleInput}
        suppressContentEditableWarning
        data-placeholder="Enter description..."
      />

      <style>{`
        [contenteditable][data-placeholder]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af; /* gray-400 */
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}

"use client";

import React, { useEffect, useRef } from "react";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Underline,
} from "lucide-react";

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const exec = (cmd: string, val?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertLink = () => {
    const url = window.prompt("Masukkan URL tautan (https://...):");
    if (url) exec("createLink", url);
  };

  const insertImage = () => {
    const url = window.prompt("Masukkan URL gambar (https://...):");
    if (url) exec("insertImage", url);
  };

  const tools = [
    { icon: Bold, label: "Tebal", action: () => exec("bold") },
    { icon: Italic, label: "Miring", action: () => exec("italic") },
    { icon: Underline, label: "Garis Bawah", action: () => exec("underline") },
    {
      icon: Heading2,
      label: "Judul Bagian (H2)",
      action: () => exec("formatBlock", "H2"),
    },
    {
      icon: Heading3,
      label: "Subjudul (H3)",
      action: () => exec("formatBlock", "H3"),
    },
    {
      icon: List,
      label: "Daftar Poin",
      action: () => exec("insertUnorderedList"),
    },
    {
      icon: ListOrdered,
      label: "Daftar Bernomor",
      action: () => exec("insertOrderedList"),
    },
    {
      icon: Quote,
      label: "Kutipan",
      action: () => exec("formatBlock", "BLOCKQUOTE"),
    },
    { icon: Link2, label: "Sisipkan Tautan", action: insertLink },
    { icon: ImagePlus, label: "Sisipkan Gambar", action: insertImage },
  ];

  return (
    <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2">
        {tools.map((t, idx) => {
          const Icon = t.icon;
          return (
            <button
              key={idx}
              type="button"
              title={t.label}
              onClick={t.action}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-700 hover:bg-white hover:text-[#1E88E5] hover:shadow-xs transition cursor-pointer"
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className="article-prose min-h-[260px] max-h-[500px] overflow-y-auto p-4 outline-none"
      />
    </div>
  );
}

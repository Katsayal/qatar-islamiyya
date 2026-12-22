"use client";

import { Bold, Heading2, Italic, Link2, List, ListOrdered } from "lucide-react";
import type { RefObject } from "react";

type Props = {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  body: string;
  onChange: (body: string) => void;
};

const toolClass =
  "inline-flex size-9 items-center justify-center rounded-md border bg-card text-foreground hover:bg-muted";

export function PostFormatToolbar({ textareaRef, body, onChange }: Props) {
  function replaceSelection(before: string, after = "", fallback = "text") {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = body.slice(start, end) || fallback;
    const next = body.slice(0, start) + before + selected + after + body.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  function prefixLines(prefix: string) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const lineStart = body.lastIndexOf("\n", start - 1) + 1;
    const lineEndIndex = body.indexOf("\n", end);
    const lineEnd = lineEndIndex === -1 ? body.length : lineEndIndex;
    const lines = body.slice(lineStart, lineEnd).split("\n").map((line) => `${prefix}${line}`).join("\n");
    const next = body.slice(0, lineStart) + lines + body.slice(lineEnd);
    onChange(next);
  }

  return (
    <div className="flex flex-wrap gap-1.5 rounded-t-lg border border-b-0 bg-muted/40 p-2">
      <button type="button" className={toolClass} title="Bold" aria-label="Bold" onClick={() => replaceSelection("**", "**")}>
        <Bold className="size-4" />
      </button>
      <button type="button" className={toolClass} title="Italic" aria-label="Italic" onClick={() => replaceSelection("*", "*")}>
        <Italic className="size-4" />
      </button>
      <button type="button" className={toolClass} title="Heading" aria-label="Heading" onClick={() => prefixLines("## ")}>
        <Heading2 className="size-4" />
      </button>
      <button type="button" className={toolClass} title="Bullet list" aria-label="Bullet list" onClick={() => prefixLines("- ")}>
        <List className="size-4" />
      </button>
      <button type="button" className={toolClass} title="Numbered list" aria-label="Numbered list" onClick={() => prefixLines("1. ")}>
        <ListOrdered className="size-4" />
      </button>
      <button type="button" className={toolClass} title="Link" aria-label="Link" onClick={() => replaceSelection("[", "](https://)", "link text")}>
        <Link2 className="size-4" />
      </button>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

interface Props {
  value: string;
  onChange: (html: string) => void;
  invalid?: boolean;
}

const Icon = ({ children }: { children: React.ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

const icons = {
  bold: <path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />,
  italic: (
    <>
      <line x1="19" x2="10" y1="4" y2="4" />
      <line x1="14" x2="5" y1="20" y2="20" />
      <line x1="15" x2="9" y1="4" y2="20" />
    </>
  ),
  bullet: (
    <>
      <line x1="8" x2="21" y1="6" y2="6" />
      <line x1="8" x2="21" y1="12" y2="12" />
      <line x1="8" x2="21" y1="18" y2="18" />
      <line x1="3" x2="3.01" y1="6" y2="6" />
      <line x1="3" x2="3.01" y1="12" y2="12" />
      <line x1="3" x2="3.01" y1="18" y2="18" />
    </>
  ),
  ordered: (
    <>
      <line x1="10" x2="21" y1="6" y2="6" />
      <line x1="10" x2="21" y1="12" y2="12" />
      <line x1="10" x2="21" y1="18" y2="18" />
      <path d="M4 6h1v4" />
      <path d="M4 10h2" />
      <path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
    </>
  ),
  quote: (
    <>
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
      <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
    </>
  ),
  link: (
    <>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </>
  ),
  undo: (
    <>
      <path d="M3 7v6h6" />
      <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
    </>
  ),
  redo: (
    <>
      <path d="M21 7v6h-6" />
      <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
    </>
  ),
};

function Btn({
  label,
  on,
  disabled,
  onClick,
  children,
}: {
  label: string;
  on?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={on}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep the text selection while clicking
      onClick={onClick}
      className="grid size-9 place-items-center rounded-sm font-sans text-sm font-semibold text-muted transition-colors hover:bg-ink/5 hover:text-ink disabled:pointer-events-none disabled:opacity-35 aria-pressed:bg-accent/10 aria-pressed:text-accent"
    >
      {children}
    </button>
  );
}

const Divider = () => <span className="mx-1.5 h-5 w-px bg-rule" aria-hidden />;

export default function RichTextEditor({ value, onChange, invalid }: Props) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const linkInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true },
      }),
    ],
    content: value,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        class: "blog-prose min-h-80 px-5 py-4 focus:outline-none",
        "aria-label": "Post body",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  const state = editor
    ? {
        bold: editor.isActive("bold"),
        italic: editor.isActive("italic"),
        h2: editor.isActive("heading", { level: 2 }),
        h3: editor.isActive("heading", { level: 3 }),
        bullet: editor.isActive("bulletList"),
        ordered: editor.isActive("orderedList"),
        quote: editor.isActive("blockquote"),
        link: editor.isActive("link"),
        canUndo: editor.can().undo(),
        canRedo: editor.can().redo(),
        isEmpty: editor.isEmpty,
        words: editor.getText().trim().split(/\s+/).filter(Boolean).length,
      }
    : null;

  useEffect(() => {
    if (linkOpen) linkInputRef.current?.focus();
  }, [linkOpen]);

  if (!editor || !state) {
    return <div className="min-h-96 border border-rule bg-white/60" aria-busy="true" />;
  }

  const c = () => editor.chain().focus();

  const openLink = () => {
    setLinkUrl((editor.getAttributes("link").href as string | undefined) ?? "");
    setLinkOpen(true);
  };
  const closeLink = () => {
    setLinkOpen(false);
    editor.chain().focus().run();
  };
  const removeLink = () => {
    c().extendMarkRange("link").unsetLink().run();
    setLinkOpen(false);
  };
  const applyLink = () => {
    const raw = linkUrl.trim();
    if (!raw) return removeLink();
    const href = /^(https?:\/\/|mailto:)/i.test(raw) ? raw : `https://${raw}`;
    c().extendMarkRange("link").setLink({ href }).run();
    setLinkOpen(false);
  };

  const minutes = Math.max(1, Math.round(state.words / 220));

  return (
    <div
      className={`border bg-white/70 focus-within:ring-1 ${
        invalid
          ? "border-red-700 focus-within:ring-red-700/30"
          : "border-rule focus-within:border-accent focus-within:ring-accent/30"
      }`}
    >
      <div
        role="toolbar"
        aria-label="Formatting"
        className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-rule bg-paper px-2 py-1.5"
      >
        <Btn label="Bold (Ctrl+B)" on={state.bold} onClick={() => c().toggleBold().run()}>
          <Icon>{icons.bold}</Icon>
        </Btn>
        <Btn label="Italic (Ctrl+I)" on={state.italic} onClick={() => c().toggleItalic().run()}>
          <Icon>{icons.italic}</Icon>
        </Btn>
        <Divider />
        <Btn label="Heading" on={state.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>
          H2
        </Btn>
        <Btn label="Subheading" on={state.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>
          H3
        </Btn>
        <Divider />
        <Btn label="Bulleted list" on={state.bullet} onClick={() => c().toggleBulletList().run()}>
          <Icon>{icons.bullet}</Icon>
        </Btn>
        <Btn label="Numbered list" on={state.ordered} onClick={() => c().toggleOrderedList().run()}>
          <Icon>{icons.ordered}</Icon>
        </Btn>
        <Btn label="Quote" on={state.quote} onClick={() => c().toggleBlockquote().run()}>
          <Icon>{icons.quote}</Icon>
        </Btn>
        <Btn label="Link" on={state.link || linkOpen} onClick={openLink}>
          <Icon>{icons.link}</Icon>
        </Btn>
        <span className="flex-1" />
        <Btn label="Undo (Ctrl+Z)" disabled={!state.canUndo} onClick={() => c().undo().run()}>
          <Icon>{icons.undo}</Icon>
        </Btn>
        <Btn label="Redo (Ctrl+Shift+Z)" disabled={!state.canRedo} onClick={() => c().redo().run()}>
          <Icon>{icons.redo}</Icon>
        </Btn>
      </div>

      {linkOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-rule bg-white px-3 py-2 font-sans text-sm">
          <label htmlFor="link-url" className="text-muted">
            Link to
          </label>
          <input
            id="link-url"
            ref={linkInputRef}
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              } else if (e.key === "Escape") {
                e.preventDefault();
                closeLink();
              }
            }}
            placeholder="https://example.com"
            className="min-w-0 flex-1 border border-rule bg-white px-2.5 py-1.5 focus:border-accent"
          />
          <button
            type="button"
            onClick={applyLink}
            className="bg-accent px-3 py-1.5 text-paper hover:opacity-90"
          >
            Apply
          </button>
          {state.link && (
            <button type="button" onClick={removeLink} className="px-2 py-1.5 text-red-700 hover:underline">
              Remove link
            </button>
          )}
          <button type="button" onClick={closeLink} className="px-2 py-1.5 text-muted hover:text-ink">
            Cancel
          </button>
        </div>
      )}

      <div
        className="relative cursor-text"
        onClick={(e) => {
          if (e.target === e.currentTarget) editor.chain().focus("end").run();
        }}
      >
        {state.isEmpty && (
          <p className="pointer-events-none absolute left-5 top-4 text-muted/60">
            Start writing your story…
          </p>
        )}
        <EditorContent editor={editor} />
      </div>

      <div className="flex items-center justify-between border-t border-rule px-4 py-1.5 font-sans text-xs text-muted">
        <span>
          {state.words} {state.words === 1 ? "word" : "words"}
        </span>
        <span>{state.words > 0 ? `${minutes} min read` : "Select text to format it"}</span>
      </div>
    </div>
  );
}

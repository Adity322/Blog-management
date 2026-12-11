"use client";

import { useRef, useState, DragEvent } from "react";

interface Props {
  src: string | null;
  isNew: boolean;
  canUndoRemove: boolean;
  error?: string;
  maxMb: number;
  onPick: (file: File) => void;
  onRemove: () => void;
  onUndoRemove: () => void;
}

const Icon = ({ children }: { children: React.ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

export default function CoverImageField({
  src,
  isNew,
  canUndoRemove,
  error,
  maxMb,
  onPick,
  onRemove,
  onUndoRemove,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const open = () => inputRef.current?.click();

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onPick(file);
  };

  const dragProps = {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop,
  };

  const chip =
    "inline-flex items-center gap-1.5 rounded-sm bg-ink/85 px-3 py-1.5 font-sans text-sm text-paper backdrop-blur transition-colors hover:bg-ink";

  return (
    <div>
      <span
        id="cover-label"
        className="mb-2 block font-sans text-xs uppercase tracking-widest text-muted"
      >
        Cover image <span className="normal-case tracking-normal">(optional)</span>
      </span>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        aria-labelledby="cover-label"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = "";
        }}
      />

      {src ? (
        <div
          {...dragProps}
          className={`group relative h-56 w-full overflow-hidden border bg-white/60 ${
            dragging ? "border-accent" : "border-rule"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="Cover preview" className="h-full w-full object-cover" />
          {isNew && (
            <span className="absolute left-3 top-3 rounded-sm bg-accent px-2 py-0.5 font-sans text-xs text-paper">
              New image
            </span>
          )}
          <div className="absolute inset-x-3 bottom-3 flex justify-end gap-2">
            <button type="button" onClick={open} className={chip}>
              <Icon>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" x2="12" y1="3" y2="15" />
              </Icon>
              Replace
            </button>
            <button type="button" onClick={onRemove} className={chip}>
              <Icon>
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </Icon>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={open}
          {...dragProps}
          aria-describedby="cover-hint"
          className={`flex h-44 w-full flex-col items-center justify-center gap-2 border-2 border-dashed px-6 text-center transition-colors ${
            dragging
              ? "border-accent bg-accent/5"
              : error
                ? "border-red-700 bg-white/40"
                : "border-rule bg-white/40 hover:border-accent hover:bg-white/70"
          }`}
        >
          <span className="grid size-11 place-items-center rounded-full bg-accent/10 text-accent">
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </span>
          <span className="text-base text-ink">
            <span className="text-accent underline underline-offset-4">Click to upload</span> or drag
            and drop
          </span>
          <span id="cover-hint" className="font-sans text-sm text-muted">
            JPG, PNG or WEBP · up to {maxMb} MB
          </span>
        </button>
      )}

      {canUndoRemove && !src && (
        <button
          type="button"
          onClick={onUndoRemove}
          className="mt-2 text-base text-accent underline-offset-4 hover:underline"
        >
          Keep the current cover instead
        </button>
      )}
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}

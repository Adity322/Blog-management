"use client";

import { useEffect, useRef, useState } from "react";
import { useToast } from "@/context/ToastContext";

export default function DeleteDialog({
  blogId,
  title,
  onClose,
  onDeleted,
}: {
  blogId: number;
  title: string;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/blogs/${blogId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast("Post deleted");
      onDeleted();
    } catch {
      setError("Could not delete the post. Please try again.");
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="delete-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-3xl bg-paper p-7 text-ink shadow-2xl backdrop:bg-ink/40"
    >
      <h2 id="delete-title" className="text-2xl">Delete this post?</h2>
      <p className="mt-3 break-words text-muted">
        “{title}” will be removed permanently. This can’t be undone.
      </p>
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
      <div className="mt-7 flex justify-end gap-3">
        <button
          type="button"
          autoFocus
          onClick={onClose}
          disabled={busy}
          className="rounded-full bg-sand px-5 py-2.5 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          className="rounded-full bg-red-700 px-5 py-2.5 text-white disabled:opacity-60"
        >
          {busy ? "Deleting…" : "Delete"}
        </button>
      </div>
    </dialog>
  );
}

"use client";

import { useState, useMemo, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import RichTextEditor from "@/components/RichTextEditor";
import CoverImageField from "@/components/CoverImageField";
import { Blog } from "@/types/blog";
import { stripHtml, toEditorHtml } from "@/lib/html";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_MB = 10;
const MAX_BYTES = MAX_IMAGE_MB * 1024 * 1024;

export default function BlogForm({ blog }: { blog?: Blog }) {
  const router = useRouter();
  const editing = !!blog;

  const [title, setTitle] = useState(blog?.title ?? "");
  const [body, setBody] = useState(blog ? toEditorHtml(blog.description) : "");
  const [file, setFile] = useState<File | null>(null);
  const [removeExisting, setRemoveExisting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const shownImage = preview ?? (removeExisting ? null : blog?.image ?? null);

  const pickFile = (f: File) => {
    if (!ALLOWED.includes(f.type)) {
      setErrors((e) => ({ ...e, image: "Only JPG, PNG or WEBP images are allowed" }));
      return;
    }
    if (f.size > MAX_BYTES) {
      setErrors((e) => ({ ...e, image: `Image must be ${MAX_IMAGE_MB} MB or smaller` }));
      return;
    }
    setErrors((e) => ({ ...e, image: "" }));
    setFile(f);
    setRemoveExisting(false);
  };

  const removeCover = () => {
    setFile(null);
    setErrors((e) => ({ ...e, image: "" }));
    if (blog?.image) setRemoveExisting(true);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (title.trim().length < 3 || title.trim().length > 255)
      next.title = "Title must be 3 to 255 characters";
    if (stripHtml(body).length < 10) next.description = "Write at least 10 characters";
    return next;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    const clientErrors = validate();
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) return;

    const data = new FormData();
    data.append("title", title.trim());
    data.append("description", body);
    if (file) data.append("image", file);
    else if (removeExisting) data.append("remove_image", "true");

    setSubmitting(true);
    try {
      const res = await fetch(editing ? `/api/blogs/${blog!.id}` : "/api/blogs", {
        method: editing ? "PUT" : "POST",
        body: data,
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        router.push(`/blogs/${json.id}`);
        router.refresh();
        return;
      }
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (json.errors) setErrors(json.errors);
      setFormError(json.message ?? (json.errors ? "" : "Could not save the post."));
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const err = (k: string) =>
    errors[k] && <p className="mt-1.5 text-sm text-red-700">{errors[k]}</p>;

  return (
    <section className="mx-auto max-w-3xl pt-10">
      <h1 className="text-4xl">
        {editing ? (
          <>Edit your <em className="text-accent">post</em></>
        ) : (
          <>Write a <em className="text-accent">post</em></>
        )}
      </h1>

      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-7">
        <div>
          <label htmlFor="title" className="sr-only">Title</label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Post title"
            aria-invalid={!!errors.title}
            className="no-outline w-full border-0 border-b border-rule bg-transparent px-0 py-2 font-display text-3xl placeholder:text-muted/50 focus:border-accent"
          />
          {err("title")}
        </div>

        <CoverImageField
          src={shownImage}
          isNew={!!file}
          canUndoRemove={removeExisting && !!blog?.image}
          error={errors.image}
          maxMb={MAX_IMAGE_MB}
          onPick={pickFile}
          onRemove={removeCover}
          onUndoRemove={() => setRemoveExisting(false)}
        />

        <div>
          <span className="mb-2 block font-sans text-xs uppercase tracking-widest text-muted">
            Body
          </span>
          <RichTextEditor value={body} onChange={setBody} invalid={!!errors.description} />
          {err("description")}
        </div>

        {formError && <p role="alert" className="text-base text-red-700">{formError}</p>}

        {/* Stays at the bottom of the screen so Save is always reachable */}
        <div className="sticky bottom-0 -mx-6 flex items-center gap-6 border-t border-rule bg-paper/95 px-6 py-4 backdrop-blur">
          <button
            type="submit"
            disabled={submitting}
            className="bg-accent px-7 py-2.5 text-paper transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? "Saving…" : editing ? "Save changes" : "Publish"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

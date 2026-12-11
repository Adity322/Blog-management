"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Blog, BlogPage } from "@/types/blog";
import BlogCard from "@/components/BlogCard";

const PAGE_SIZE = 10;

interface Props {
  initial?: BlogPage;
  excludeUserId?: number;
  emptyText?: string;
}

export default function InfiniteBlogList({
  initial,
  excludeUserId,
  emptyText = "No articles yet.",
}: Props) {
  const [blogs, setBlogs] = useState<Blog[]>(initial?.items ?? []);
  const [cursor, setCursor] = useState<number | null>(initial?.nextCursor ?? null);
  const [done, setDone] = useState(initial ? initial.nextCursor === null : false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (busy.current || done) return;
    busy.current = true;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
      if (cursor) params.set("cursor", String(cursor));
      if (excludeUserId) params.set("exclude_user", String(excludeUserId));
      const res = await fetch(`/api/blogs?${params}`, { cache: "no-store" });
      if (!res.ok) throw new Error("request failed");
      const page: BlogPage = await res.json();

      setBlogs((prev) => {
        const seen = new Set(prev.map((b) => b.id));
        return [...prev, ...page.items.filter((b) => !seen.has(b.id))];
      });
      setCursor(page.nextCursor);
      setDone(page.nextCursor === null);
    } catch {
      setError("Could not load articles.");
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [cursor, done, excludeUserId]);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || done || error) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "400px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, done, error]);

  return (
    <>
      {blogs.length > 0 && (
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {blogs.map((blog, i) => (
            <BlogCard key={blog.id} blog={blog} priority={i === 0} />
          ))}
        </div>
      )}

      {done && blogs.length === 0 && <p className="mt-10 text-muted">{emptyText}</p>}

      {!done && <div ref={sentinel} aria-hidden className="h-px" />}

      <div role="status" aria-live="polite" className="py-10 text-center text-muted">
        {loading && "Loading more articles…"}
        {done && blogs.length > 0 && "You've reached the end."}
      </div>

      {error && (
        <div className="pb-10 text-center">
          <p role="alert" className="text-red-700">
            {error}
          </p>
          <button
            type="button"
            onClick={() => loadMore()}
            className="mt-3 rounded-full border border-rule px-6 py-2.5 transition-colors hover:border-accent hover:text-accent"
          >
            Try again
          </button>
        </div>
      )}
    </>
  );
}

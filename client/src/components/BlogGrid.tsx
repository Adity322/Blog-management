"use client";

import { useMemo, useState } from "react";
import { Blog } from "@/types/blog";
import BlogCard from "@/components/BlogCard";

// Posts have no categories yet, so the pills filter by author.
export default function BlogGrid({ blogs }: { blogs: Blog[] }) {
  const [active, setActive] = useState<string | null>(null);

  const authors = useMemo(() => {
    const counts = new Map<string, number>();
    blogs.forEach((b) => counts.set(b.author_name, (counts.get(b.author_name) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name]) => name);
  }, [blogs]);

  const shown = active ? blogs.filter((b) => b.author_name === active) : blogs;

  const pill = (label: string, value: string | null) => (
    <button
      key={label}
      type="button"
      onClick={() => setActive(value)}
      aria-pressed={active === value}
      className="rounded-full bg-sand px-6 py-3 text-lg transition-colors hover:bg-accent/10 aria-pressed:bg-accent aria-pressed:text-paper"
    >
      {label}
    </button>
  );

  return (
    <>
      {authors.length > 1 && (
        <div className="mt-10 flex flex-wrap gap-3" role="group" aria-label="Filter by author">
          {pill("All", null)}
          {authors.map((a) => pill(a, a))}
        </div>
      )}

      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((blog, i) => (
          <BlogCard key={blog.id} blog={blog} priority={i === 0} />
        ))}
      </div>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Blog } from "@/types/blog";
import { formatDate } from "@/lib/format";
import { stripHtml } from "@/lib/html";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [blogs, setBlogs] = useState<Blog[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/blogs/mine")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: Blog[]) => active && setBlogs(data))
      .catch(() => active && setError("Could not load your posts."));
    return () => {
      active = false;
    };
  }, [user]);

  const onDelete = async (id: number) => {
    if (!window.confirm("Delete this post permanently?")) return;
    const res = await fetch(`/api/blogs/${id}`, { method: "DELETE" });
    if (res.ok) setBlogs((b) => b && b.filter((x) => x.id !== id));
    else window.alert("Could not delete the post.");
  };

  if (loading || !user) return <p className="py-16 text-muted">Loading…</p>;

  return (
    <section className="py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl">
            My <em className="text-accent">posts</em>
          </h1>
          {blogs && (
            <p className="mt-2 text-muted">
              {blogs.length === 0
                ? "Nothing published yet"
                : `${blogs.length} ${blogs.length === 1 ? "post" : "posts"} published`}
            </p>
          )}
        </div>
        <Link
          href="/blogs/new"
          className="bg-accent px-6 py-2.5 text-paper transition-opacity hover:opacity-90"
        >
          Write a post
        </Link>
      </div>

      {error && <p role="alert" className="mt-10 text-red-700">{error}</p>}
      {!error && blogs === null && <p className="mt-10 text-muted">Loading…</p>}

      {blogs && blogs.length === 0 && (
        <div className="mt-10 border border-dashed border-rule bg-white/40 px-6 py-16 text-center">
          <p className="font-display text-2xl">Your first story starts here</p>
          <p className="mt-2 text-muted">Posts you write will show up on this page.</p>
          <Link
            href="/blogs/new"
            className="mt-6 inline-block bg-accent px-6 py-2.5 text-paper hover:opacity-90"
          >
            Write your first post
          </Link>
        </div>
      )}

      {blogs && blogs.length > 0 && (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {blogs.map((b) => {
            const text = stripHtml(b.description);
            const words = text ? text.split(/\s+/).length : 0;
            const minutes = Math.max(1, Math.round(words / 220));
            return (
              <li
                key={b.id}
                className="flex flex-col overflow-hidden border border-rule bg-white/60 transition-shadow hover:shadow-md"
              >
                <Link href={`/blogs/${b.id}`} aria-label={`Open ${b.title}`} className="block">
                  <div className="relative h-44 w-full bg-rule/40">
                    {b.image ? (
                      <Image
                        src={b.image}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 340px, (min-width: 640px) 45vw, 100vw"
                        className="object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden
                        className="absolute inset-0 grid place-items-center font-display text-6xl text-accent/30"
                      >
                        {b.title.trim().charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <p className="font-sans text-xs uppercase tracking-widest text-muted">
                    {formatDate(b.publish_date)} · {minutes} min read
                  </p>
                  <h2 className="mt-2 text-2xl">
                    <Link href={`/blogs/${b.id}`} className="hover:text-accent">
                      {b.title}
                    </Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 flex-1 text-base text-muted">{text}</p>

                  <div className="mt-5 flex items-center gap-5 border-t border-rule pt-4 text-base">
                    <Link
                      href={`/blogs/${b.id}/edit`}
                      className="text-accent underline-offset-4 hover:underline"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => onDelete(b.id)}
                      className="text-red-700 underline-offset-4 hover:underline"
                    >
                      Delete
                    </button>
                    <Link
                      href={`/blogs/${b.id}`}
                      className="ml-auto text-muted underline-offset-4 hover:text-ink hover:underline"
                    >
                      Read
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

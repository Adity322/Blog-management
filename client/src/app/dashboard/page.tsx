
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Blog } from "@/types/blog";
import { formatTimestamp } from "@/lib/format";
import { stripHtml } from "@/lib/html";
import DeleteDialog from "@/components/DeleteDialog";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [blogs, setBlogs] = useState<Blog[] | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<Blog | null>(null);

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

  if (loading || !user) {
    return <p className="py-16 text-muted">Loading…</p>;
  }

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
          className="rounded-full bg-accent px-6 py-2.5 text-paper transition-opacity hover:opacity-90"
        >
          Write a post
        </Link>
      </div>

      {error && (
        <p role="alert" className="mt-10 text-red-700">
          {error}
        </p>
      )}

      {!error && blogs === null && (
        <p className="mt-10 text-muted">Loading…</p>
      )}

      {blogs && blogs.length === 0 && (
        <div className="mt-10 rounded-[2rem] border border-dashed border-rule bg-sand px-6 py-16 text-center">
          <p className="font-display text-2xl">
            Your first story starts here
          </p>

          <p className="mt-2 text-muted">
            Posts you write will show up on this page.
          </p>

          <Link
            href="/blogs/new"
            className="mt-6 inline-block rounded-full bg-accent px-6 py-2.5 text-paper hover:opacity-90"
          >
            Write your first post
          </Link>
        </div>
      )}

      {blogs && blogs.length > 0 && (
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
          {blogs.map((b) => {
            const text = stripHtml(b.description);

            return (
              <li
                key={b.id}
                className="group flex flex-col rounded-[2rem] bg-sand p-5 transition-shadow duration-300 hover:shadow-xl hover:shadow-ink/5"
              >
                <Link
                  href={`/blogs/${b.id}`}
                  aria-label={`Open ${b.title}`}
                  className="block"
                >
                  <div className="relative h-44 w-full overflow-hidden rounded-3xl bg-accent/10">
                    {b.image ? (
                      <Image
                        src={b.image}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 340px, (min-width: 640px) 45vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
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

                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <p className="font-sans text-xs uppercase tracking-widest text-muted">
                    {formatTimestamp(b.created_at)}
                  </p>

                  <h2 className="mt-2 text-2xl">
                    <Link
                      href={`/blogs/${b.id}`}
                      className="hover:text-accent"
                    >
                      {b.title}
                    </Link>
                  </h2>

                  <p className="mt-2 line-clamp-3 flex-1 text-base text-muted">
                    {text}
                  </p>

                  <div className="mt-5 flex items-center gap-5 border-t border-rule pt-4 text-base">
                    <Link
                      href={`/blogs/${b.id}/edit`}
                      className="text-accent underline-offset-4 hover:underline"
                    >
                      Edit
                    </Link>

                    <button
                      onClick={() => setDeleting(b)}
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

      {deleting && (
        <DeleteDialog
          blogId={deleting.id}
          title={deleting.title}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            setBlogs(
              (list) => list && list.filter((x) => x.id !== deleting.id)
            );
            setDeleting(null);
          }}
        />
      )}
    </section>
  );
}

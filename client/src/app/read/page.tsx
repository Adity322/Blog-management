"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import BlogGrid from "@/components/BlogGrid";
import { Blog } from "@/types/blog";
export default function ReadArticlesPage() {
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
    fetch("/api/blogs", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: Blog[]) => active && setBlogs(data.filter((b) => b.user_id !== user.id)))
      .catch(() => active && setError("Could not load articles."));
    return () => {
      active = false;
    };
  }, [user]);
  if (loading || !user) return <p className="py-16 text-muted">Loading…</p>;
  return (
    <section className="py-10 md:py-14">
      <h1 className="text-4xl md:text-5xl">
        Read <em className="text-accent">articles</em>
      </h1>
      <p className="mt-2 text-muted">Writing from other authors.</p>

      {error && <p role="alert" className="mt-10 text-red-700">{error}</p>}
      {!error && blogs === null && <p className="mt-10 text-muted">Loading…</p>}
      {blogs?.length === 0 && (
        <p className="mt-10 text-muted">No articles from other authors yet.</p>
      )}
      {blogs && blogs.length > 0 && <BlogGrid blogs={blogs} />}
    </section>
  );
}

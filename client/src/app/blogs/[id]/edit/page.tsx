"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import BlogForm from "@/components/BlogForm";
import { Blog } from "@/types/blog";

export default function EditBlogPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    let active = true;
    fetch(`/api/blogs/${id}`)
      .then(async (r) => {
        if (r.status === 404) return active && setStatus("missing");
        if (!r.ok) return active && setStatus("error");
        const data: Blog = await r.json();
        if (active) {
          setBlog(data);
          setStatus("ready");
        }
      })
      .catch(() => active && setStatus("error"));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading || !user || status === "loading") return <p className="py-16 text-muted">Loading…</p>;
  if (status === "missing") return <p className="py-16 text-muted">This post doesn’t exist.</p>;
  if (status === "error" || !blog)
    return <p className="py-16 text-muted">Could not load this post. Please try again.</p>;
  if (blog.user_id !== user.id)
    return (
      <p className="py-16 text-muted">
        You can only edit your own posts.{" "}
        <Link href={`/blogs/${blog.id}`} className="text-accent underline-offset-4 hover:underline">
          Back to the post
        </Link>
      </p>
    );

  return <BlogForm blog={blog} />;
}

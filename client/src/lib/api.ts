import { Blog, BlogPage } from "@/types/blog";

const API_URL = process.env.API_URL || "http://localhost:5001";

export async function getBlogsPage(
  opts: { limit?: number; cursor?: number | null } = {}
): Promise<BlogPage> {
  const params = new URLSearchParams({ limit: String(opts.limit ?? 10) });
  if (opts.cursor) params.set("cursor", String(opts.cursor));
  const res = await fetch(`${API_URL}/api/blogs?${params}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load blogs");
  return res.json();
}

export async function getBlog(id: string): Promise<Blog | null> {
  const res = await fetch(`${API_URL}/api/blogs/${id}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load blog");
  return res.json();
}

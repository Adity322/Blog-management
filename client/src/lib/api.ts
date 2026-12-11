import { Blog } from "@/types/blog";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

export async function getBlogs(): Promise<Blog[]> {
  const res = await fetch(`${API_URL}/api/blogs`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load blogs");
  return res.json();
}

export async function getBlog(id: string): Promise<Blog | null> {
  const res = await fetch(`${API_URL}/api/blogs/${id}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load blog");
  return res.json();
}
export function formatDate(value: string): string {
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${d} ${months[m - 1]} ${y}`;
}
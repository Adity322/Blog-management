import Link from "next/link";
import { getBlogs } from "@/lib/api";
import BlogCard from "@/components/BlogCard";

export default async function HomePage() {
  const blogs = await getBlogs();

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">All Posts</h1>
      {blogs.length === 0 ? (
        <p className="text-gray-600">
          No posts yet.{" "}
          <Link href="/blogs/new" className="text-blue-600 underline">
            Create the first one
          </Link>
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {blogs.map((blog) => (
            <BlogCard key={blog.id} blog={blog} />
          ))}
        </div>
      )}
    </>
  );
}
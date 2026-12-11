import Link from "next/link";
import { getBlogs } from "@/lib/api";
import BlogGrid from "@/components/BlogGrid";

export default async function HomePage() {
  const blogs = await getBlogs();

  return (
    <section className="pb-8 pt-12 md:pt-20">
      <h1 className="text-6xl md:text-8xl">
        <span className="text-accent">Stories</span> &amp; Ideas
      </h1>
      <p className="mt-6 max-w-2xl text-xl text-muted">
        Fresh writing from our community of authors. Read freely, and register to publish your own.
      </p>

      {blogs.length === 0 ? (
        <div className="mt-12 rounded-[2rem] bg-sand px-6 py-20 text-center">
          <p className="text-3xl">No posts yet</p>
          <p className="mt-2 text-lg text-muted">Be the first to write something.</p>
          <Link
            href="/blogs/new"
            className="mt-8 inline-block rounded-full bg-accent px-7 py-3 text-lg text-paper hover:opacity-90"
          >
            Write a post
          </Link>
        </div>
      ) : (
        <BlogGrid blogs={blogs} />
      )}
    </section>
  );
}

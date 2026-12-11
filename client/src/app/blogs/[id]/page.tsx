import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlog } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { isHtml } from "@/lib/html";
import OwnerActions from "@/components/OwnerActions";
import { readMinutes } from "@/components/BlogCard";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blog = await getBlog(id);
  if (!blog) notFound();

  return (
    <article className="mx-auto max-w-3xl py-10 md:py-14">
      <Link href="/" className="text-base text-accent underline-offset-4 hover:underline">
        ← Back to all posts
      </Link>

      <p className="mt-8 text-sm text-muted">
        {blog.author_name} · {formatDate(blog.publish_date)} · {readMinutes(blog.description)} min read
      </p>
      <h1 className="mt-3 text-4xl md:text-6xl">{blog.title}</h1>
      <OwnerActions blogId={blog.id} ownerId={blog.user_id} />

      {blog.image && (
        <div className="relative mt-8 h-72 w-full overflow-hidden rounded-3xl sm:h-[28rem]">
          <Image
            src={blog.image}
            alt={blog.title}
            fill
            sizes="(min-width: 768px) 768px, 100vw"
            className="object-cover"
            priority
          />
        </div>
      )}

      {isHtml(blog.description) ? (
        <div
          className="blog-prose mt-10 text-lg"
          // Sanitized on the server (sanitize-html) before it is stored.
          dangerouslySetInnerHTML={{ __html: blog.description }}
        />
      ) : (
        <p className="mt-10 whitespace-pre-line text-lg">{blog.description}</p>
      )}
    </article>
  );
}

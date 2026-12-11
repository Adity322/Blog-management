import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlog, getBlogsPage } from "@/lib/api";
import { Blog } from "@/types/blog";
import { formatTimestamp } from "@/lib/format";
import { isHtml } from "@/lib/html";
import BackLink from "@/components/BackLink";
import OwnerActions from "@/components/OwnerActions";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blog = await getBlog(id);
  if (!blog) notFound();
  const more = (await getBlogsPage({ limit: 5 }).catch(() => ({ items: [] as Blog[] }))).items
    .filter((b) => b.id !== blog.id)
    .slice(0, 4);

  return (
    <div className="py-8 md:py-10">
      <BackLink />

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="min-w-0 rounded-[1.75rem] bg-sand p-4 md:p-6">
          <div className="rounded-2xl bg-paper p-5 md:p-8">
            <h1 className="break-words text-3xl md:text-4xl">{blog.title}</h1>
            <p className="mt-4 text-sm text-muted">
              By <span className="font-semibold text-ink">{blog.author_name}</span> ·{" "}
              {formatTimestamp(blog.created_at)}
            </p>

            {blog.image && (
              <div className="relative mt-6 aspect-video w-full overflow-hidden rounded-2xl">
                <Image
                  src={blog.image}
                  alt={blog.title}
                  fill
                  sizes="(min-width: 1024px) 700px, 100vw"
                  className="object-cover"
                  priority
                />
              </div>
            )}

            {isHtml(blog.description) ? (
              <div
                className="blog-prose mt-8 break-words text-lg"
                dangerouslySetInnerHTML={{ __html: blog.description }}
              />
            ) : (
              <p className="mt-8 whitespace-pre-line break-words text-lg">{blog.description}</p>
            )}
          </div>
        </article>

        <aside className="min-w-0 space-y-6 lg:sticky lg:top-24">
          <OwnerActions blogId={blog.id} ownerId={blog.user_id} title={blog.title} />
          {more.length > 0 && (
            <div className="rounded-[1.75rem] bg-sand p-5">
              <h2 className="text-xl">More articles</h2>
              <ul className="mt-4 space-y-3">
                {more.map((b) => (
                  <li key={b.id}>
                    <Link href={`/blogs/${b.id}`} className="group block rounded-2xl bg-paper p-4">
                      <p className="line-clamp-2 break-words font-medium group-hover:text-accent">{b.title}</p>
                      <p className="mt-1 text-sm text-muted">
                        {b.author_name} · {formatTimestamp(b.created_at)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

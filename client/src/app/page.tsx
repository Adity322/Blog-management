
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { getBlogsPage } from "@/lib/api";
import { stripHtml } from "@/lib/html";
import { Blog } from "@/types/blog";
import { formatTimestamp } from "@/lib/format";
import BlogCard from "@/components/BlogCard";
import MoreBlogsButton from "@/components/MoreBlogsButton";

function Cover({
  blog,
  sizes,
  className,
  priority = false,
}: {
  blog: Blog;
  sizes: string;
  className: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-accent/10 ${className}`}>
      {blog.image ? (
        <Image
          src={blog.image}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="serif absolute inset-0 grid place-items-center text-7xl text-accent/30"
        >
          {blog.title.trim().charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function Byline({ blog }: { blog: Blog }) {
  return (
    <p className="text-sm text-muted">
      By{" "}
      <span className="font-semibold text-ink">
        {blog.author_name}
      </span>{" "}
      · {formatTimestamp(blog.created_at)}
    </p>
  );
}

function SectionHead({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div className="mb-6 mt-14">
      <h2 className="serif text-3xl md:text-4xl">{title}</h2>
      <p className="mt-2 text-muted">{text}</p>
    </div>
  );
}

export default async function HomePage() {
  const [{ items: blogs, nextCursor }, cookieStore] = await Promise.all([
    getBlogsPage({ limit: 4 }),
    cookies(),
  ]);
  const hasSession = cookieStore.has("token");
  const hasMore = nextCursor !== null;

  const [featured, ...rest] = blogs;
  const fresh = rest.slice(0, 3);

  return (
    <>
      <section className="grid items-center gap-10 border-b border-rule py-12 md:grid-cols-[1.1fr_.9fr] md:py-16">
        <div>
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-accent">
            <span aria-hidden className="h-px w-6 bg-accent" />
            A journal for curious minds
          </p>

          <h1 className="serif mt-6 text-6xl lg:text-8xl">
            Ideas worth
            <br />
            <em className="text-accent">sharing.</em>
          </h1>

          <p className="mt-6 max-w-md text-lg text-muted">
            Fresh writing from our community of authors. Read freely, and
            register to publish your own.
          </p>

          <p className="serif mt-4 italic text-muted">
            Read slowly. Think deeply.
          </p>
        </div>

        <Image
          src="/reader.jpg"
          alt="A person sitting on the floor, reading a newspaper"
          width={1100}
          height={1375}
          priority
          sizes="(min-width: 768px) 440px, 100vw"
          className="mx-auto h-auto w-full max-w-md rounded-[2rem]"
        />
      </section>
      {!featured && (
        <div className="mt-12 rounded-2xl bg-sand px-6 py-20 text-center">
          <p className="serif text-3xl">No posts yet</p>

          <Link
            href="/blogs/new"
            className="mt-8 inline-block rounded-full bg-accent px-7 py-3 text-paper hover:bg-accent/90"
          >
            Write a post
          </Link>
        </div>
      )}
      {featured && (
        <section>
          <SectionHead
            title="Latest story"
            text="The newest piece from our authors."
          />

          <Link
            href={`/blogs/${featured.id}`}
            className="group grid overflow-hidden rounded-[2rem] bg-sand transition-shadow duration-300 hover:shadow-xl hover:shadow-ink/5 md:grid-cols-[1.15fr_.85fr]"
          >
            <div className="p-5">
  <Cover
    blog={featured}
    priority
    sizes="(min-width: 768px) 560px, 100vw"
    className="min-h-64 rounded-3xl md:min-h-96"
  />
</div>

            <div className="flex min-w-0 flex-col justify-center p-7 md:p-10">
              <h3 className="serif line-clamp-3 break-words text-3xl md:text-4xl group-hover:text-accent">
                {featured.title}
              </h3>

              <p className="mb-6 mt-4 line-clamp-3 text-muted">
                {stripHtml(featured.description)}
              </p>

              <Byline blog={featured} />
            </div>
          </Link>
        </section>
      )}
      {fresh.length > 0 && (
        <section>
          <SectionHead
            title="Freshly written"
            text="New perspectives from our community."
          />

          <div className="grid gap-8 md:grid-cols-3 md:gap-6">
            {fresh.map((blog) => (
              <Link
                key={blog.id}
                href={`/blogs/${blog.id}`}
                className="group flex h-full min-w-0 flex-col rounded-[2rem] bg-sand p-5 transition-shadow duration-300 hover:shadow-xl hover:shadow-ink/5"
              >
                <Cover
                  blog={blog}
                  sizes="(min-width: 768px) 320px, 100vw"
                  className="h-56 rounded-3xl"
                />

                <h3 className="serif mt-4 line-clamp-2 min-h-[2lh] break-words text-2xl group-hover:text-accent">
                  {blog.title}
                </h3>

                <p className="my-3 line-clamp-3 min-h-[3lh] break-words text-muted">
                  {stripHtml(blog.description)}
                </p>

                <Byline blog={blog} />
              </Link>
            ))}
          </div>
        </section>
      )}
      {hasMore && (
        <section>
          <SectionHead
            title="All stories"
            text="The newest posts. There is plenty more to read."
          />

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {blogs.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <MoreBlogsButton hasSession={hasSession} />
          </div>
        </section>
      )}
    </>
  );
}

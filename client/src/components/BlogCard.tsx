import Image from "next/image";
import Link from "next/link";
import { Blog } from "@/types/blog";
import { stripHtml } from "@/lib/html";

export const readMinutes = (html: string): number => {
  const text = stripHtml(html);
  const words = text ? text.split(/\s+/).length : 0;
  return Math.max(1, Math.round(words / 220));
};

export default function BlogCard({ blog, priority = false }: { blog: Blog; priority?: boolean }) {
  return (
    <Link
      href={`/blogs/${blog.id}`}
      className="group flex h-full flex-col rounded-[2rem] bg-sand p-5 transition-shadow duration-300 hover:shadow-xl hover:shadow-ink/5"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-accent/10">
        {blog.image ? (
          <Image
            src={blog.image}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1280px) 360px, (min-width: 768px) 45vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <span
            aria-hidden
            className="absolute inset-0 grid place-items-center text-7xl font-medium text-accent/30"
          >
            {blog.title.trim().charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-6">
        <p className="text-sm text-muted">
          {blog.author_name} · {readMinutes(blog.description)} min read
        </p>
        <h2 className="mt-3 line-clamp-3 text-2xl md:text-[1.75rem]">{blog.title}</h2>
        <p className="mt-3 line-clamp-3 text-lg text-muted">{stripHtml(blog.description)}</p>
        <span className="mt-auto flex items-center gap-2 pt-8 text-lg text-accent">
          Read article
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          >
            <path d="M7 17 17 7" />
            <path d="M8 7h9v9" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

import Image from "next/image";
import Link from "next/link";
import { Blog } from "@/types/blog";
import { formatDate } from "@/lib/format";

export default function BlogCard({ blog }: { blog: Blog }) {
  return (
    <Link
      href={`/blogs/${blog.id}`}
      className="overflow-hidden rounded-lg border bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="relative h-48 w-full">
        <Image src={blog.image} alt={blog.title} fill className="object-cover" />
      </div>
      <div className="p-4">
        <p className="text-xs text-gray-500">{formatDate(blog.publish_date)}</p>
        <h2 className="mt-1 text-lg font-semibold text-gray-900">{blog.title}</h2>
        <p className="mt-2 line-clamp-3 text-sm text-gray-600">{blog.description}</p>
      </div>
    </Link>
  );
}
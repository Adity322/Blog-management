import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlog } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const blog = await getBlog(id);
  if (!blog) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/" className="text-sm text-blue-600 hover:underline">
        ← Back to all posts
      </Link>
      <div className="relative mt-4 h-72 w-full overflow-hidden rounded-lg sm:h-96">
        <Image src={blog.image} alt={blog.title} fill className="object-cover" priority />
      </div>
      <p className="mt-6 text-sm text-gray-500">{formatDate(blog.publish_date)}</p>
      <h1 className="mt-1 text-3xl font-bold text-gray-900">{blog.title}</h1>
      <p className="mt-4 whitespace-pre-line text-gray-700">{blog.description}</p>
    </article>
  );
}
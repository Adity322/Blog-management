import { getBlogsPage } from "@/lib/api";
import InfiniteBlogList from "@/components/InfiniteBlogList";

export const metadata = { title: "Stories · Blog Management" };

export default async function StoriesPage() {
  const initial = await getBlogsPage({ limit: 10 });

  return (
    <section className="py-10 md:py-14">
      <h1 className="text-4xl md:text-5xl">
        All <em className="text-accent">stories</em>
      </h1>
      <p className="mt-2 text-muted">Read freely. Register to publish your own.</p>

      <InfiniteBlogList initial={initial} emptyText="No stories yet." />
    </section>
  );
}

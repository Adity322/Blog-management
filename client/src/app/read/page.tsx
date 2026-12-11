"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import InfiniteBlogList from "@/components/InfiniteBlogList";

export default function ReadArticlesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <p className="py-16 text-muted">Loading…</p>;

  return (
    <section className="py-10 md:py-14">
      <h1 className="text-4xl md:text-5xl">
        Read <em className="text-accent">articles</em>
      </h1>
      <p className="mt-2 text-muted">Writing from other authors.</p>

      <InfiniteBlogList
        key={user.id}
        excludeUserId={user.id}
        emptyText="No articles from other authors yet."
      />
    </section>
  );
}

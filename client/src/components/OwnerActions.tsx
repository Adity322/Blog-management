"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function OwnerActions({ blogId, ownerId }: { blogId: number; ownerId: number }) {
  const { user } = useAuth();
  const router = useRouter();
  if (!user || user.id !== ownerId) return null;

  const onDelete = async () => {
    if (!window.confirm("Delete this post permanently?")) return;
    const res = await fetch(`/api/blogs/${blogId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    } else {
      window.alert("Could not delete the post.");
    }
  };

  return (
    <div className="mt-4 flex gap-5 text-base">
      <Link href={`/blogs/${blogId}/edit`} className="text-accent underline-offset-4 hover:underline">
        Edit post
      </Link>
      <button onClick={onDelete} className="text-red-700 underline-offset-4 hover:underline">
        Delete
      </button>
    </div>
  );
}

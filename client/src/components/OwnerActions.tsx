"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import DeleteDialog from "@/components/DeleteDialog";

export default function OwnerActions({
  blogId,
  ownerId,
  title,
}: {
  blogId: number;
  ownerId: number;
  title: string;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  if (!user || user.id !== ownerId) return null;

  return (
    <div className="grid gap-3 rounded-[1.75rem] bg-sand p-5">
      <Link href={`/blogs/${blogId}/edit`} className="rounded-full bg-accent px-6 py-3 text-center text-paper hover:opacity-90">
        Edit post
      </Link>
      <button onClick={() => setConfirming(true)} className="rounded-full bg-paper px-6 py-3 text-red-700 hover:bg-red-50">
        Delete
      </button>
      {confirming && (
        <DeleteDialog
          blogId={blogId}
          title={title}
          onClose={() => setConfirming(false)}
          onDeleted={() => {
            router.push("/dashboard");
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

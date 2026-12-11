"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function BackLink() {
  const { user } = useAuth();
  return (
    <Link
      href={user ? "/read" : "/"}
      className="text-base text-accent underline-offset-4 hover:underline"
    >
      {user ? "← Back to articles" : "← Back to all posts"}
    </Link>
  );
}

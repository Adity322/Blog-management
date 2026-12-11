"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
export default function MoreBlogsButton({ hasSession }: { hasSession: boolean }) {
  const { user, loading } = useAuth();
  const loggedIn = loading ? hasSession : !!user;

  return (
    <Link
      href={loggedIn ? "/read" : "/stories"}
      className="inline-block rounded-full bg-accent px-8 py-3 text-paper transition-colors hover:bg-accent/90"
    >
      More blogs
    </Link>
  );
}

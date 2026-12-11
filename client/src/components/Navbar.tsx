"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className="text-muted transition-colors hover:text-ink aria-[current=page]:text-ink"
    >
      {label}
    </Link>
  );

  const onLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-5xl flex-wrap items-baseline justify-between gap-x-6 gap-y-2 px-6 py-6">
        <Link href="/" className="font-display text-2xl font-medium italic tracking-tight">
          Blog Management
        </Link>

        <nav aria-label="Main" className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-base">
          {navLink("/blogs", "Essays")}
          {!loading && user && (
            <>
              {navLink("/dashboard", "My posts")}
              {navLink("/blogs/new", "Write")}
              <span className="text-muted">·</span>
              <span className="text-ink">{user.name}</span>
              <button
                onClick={onLogout}
                className="text-accent underline-offset-4 hover:underline"
              >
                Log out
              </button>
            </>
          )}
          {!loading && !user && (
            <>
              {navLink("/login", "Log in")}
              <Link
                href="/register"
                className="text-accent underline-offset-4 hover:underline"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
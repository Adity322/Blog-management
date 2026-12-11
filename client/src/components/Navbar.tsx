"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const pill = "rounded-full px-4 py-2 font-medium leading-none transition-colors";
  const primary = `${pill} bg-accent text-paper hover:bg-accent/90`;
  const outline = `${pill} border border-rule text-ink hover:border-accent hover:text-accent`;

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={`${pill} text-muted hover:bg-sand hover:text-ink aria-[current=page]:bg-sand aria-[current=page]:text-ink`}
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
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-4">
        <Link href="/" className="text-2xl font-semibold tracking-tight">
          Blog Management
        </Link>

        <nav aria-label="Main" className="flex flex-wrap items-center gap-2 text-base">
          {navLink("/", "Home")}
          {!loading && user && (
            <>
              {navLink("/read", "Read articles")}
              {navLink("/dashboard", "My posts")}
              {navLink("/blogs/new", "Write")}
              <span aria-hidden className="mx-1 hidden h-5 w-px bg-rule sm:block" />
              <span className="px-2 text-ink">{user.name}</span>
              <button
                onClick={onLogout}
                className={outline}
              >
                Log out
              </button>
            </>
          )}
          {!loading && !user && (
            <>
              <Link href="/login" className={outline}>
                Log in
              </Link>
              <Link href="/register" className={primary}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const Svg = ({ children }: { children: React.ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

const icons = {
  home: (
    <>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </>
  ),
  read: (
    <>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </>
  ),
  posts: (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
      <path d="M10 9H8" />
    </>
  ),
  write: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </>
  ),
  menu: (
    <>
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </>
  ),
  close: (
    <>
      <line x1="6" x2="18" y1="6" y2="18" />
      <line x1="18" x2="6" y1="6" y2="18" />
    </>
  ),
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/read" ? pathname === "/read" || /^\/blogs\/\d+$/.test(pathname) : pathname === href;

  const onLogout = async () => {
    setOpen(false);
    await logout();
    router.push("/");
    router.refresh();
  };

  const item = (href: string, label: string, icon: React.ReactNode) => (
    <Link
      href={href}
      onClick={() => setOpen(false)}
      aria-current={isActive(href) ? "page" : undefined}
      className="flex items-center gap-3 rounded-sm px-3 py-2.5 text-muted transition-colors hover:bg-ink/5 hover:text-ink aria-[current=page]:bg-accent/10 aria-[current=page]:text-accent"
    >
      <Svg>{icon}</Svg>
      <span>{label}</span>
    </Link>
  );

  const nav = (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {item("/", "Home", icons.home)}
      {item("/read", "Read articles", icons.read)}
      {item("/dashboard", "My posts", icons.posts)}
      {item("/blogs/new", "Write", icons.write)}
    </nav>
  );

  const account = (
    <div className="border-t border-rule p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-sans text-sm text-paper">
          {user?.name?.trim().charAt(0).toUpperCase() || "·"}
        </span>
        <div className="min-w-0">
          <p className="truncate leading-tight">{user?.name ?? "\u00a0"}</p>
          <p className="truncate font-sans text-xs text-muted">{user?.email ?? "\u00a0"}</p>
        </div>
      </div>
      <button
        onClick={onLogout}
        className="mt-3 flex w-full items-center gap-2 px-1 py-1.5 text-muted transition-colors hover:text-ink"
      >
        <Svg>{icons.logout}</Svg>
        Log out
      </button>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-rule md:flex">
        <Link
          href="/"
          className="block px-6 py-7 text-2xl font-semibold tracking-tight"
        >
          Blog Management
        </Link>
        <div className="flex-1 overflow-y-auto px-3">{nav}</div>
        {account}
      </aside>
      {open && (
        <div
          className="fixed inset-0 z-10 bg-ink/30 md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}
      <header className="sticky top-0 z-20 border-b border-rule bg-paper md:hidden">
        <div className="flex items-center justify-between px-5 py-3">
          <Link href="/" className="text-xl font-semibold tracking-tight">
            Blog Management
          </Link>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center text-ink"
          >
            <Svg>{open ? icons.close : icons.menu}</Svg>
          </button>
        </div>
        {open && (
          <div className="absolute inset-x-0 top-full border-b border-rule bg-paper shadow-lg">
            <div className="px-3 py-3">{nav}</div>
            <div className="flex items-center gap-3 border-t border-rule px-5 py-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-sans text-sm text-paper">
                {user?.name?.trim().charAt(0).toUpperCase() || "·"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate leading-tight">{user?.name}</p>
                <p className="truncate font-sans text-xs text-muted">{user?.email}</p>
              </div>
              <button
                onClick={onLogout}
                className="flex items-center gap-2 text-muted transition-colors hover:text-ink"
              >
                <Svg>{icons.logout}</Svg>
                Log out
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

"use client";
import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
export default function AppShell({
  children,
  hasSession,
}: {
  children: ReactNode;
  hasSession: boolean;
}) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const showSidebar = pathname !== "/" && (loading ? hasSession : !!user);

  if (showSidebar) {
    return (
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-6xl flex-1 px-6 md:px-10">{children}</main>
          <Footer wide />
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6">{children}</main>
      <Footer />
    </>
  );
}

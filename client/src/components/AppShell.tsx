"use client";

import { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";

// Logged-in users get a sidebar and a wider content area; visitors keep the top bar.
// `hasSession` comes from the server (is there a login cookie?) so the right layout
// shows straight away instead of flashing the top bar first.
export default function AppShell({
  children,
  hasSession,
}: {
  children: ReactNode;
  hasSession: boolean;
}) {
  const { user, loading } = useAuth();
  const showSidebar = loading ? hasSession : !!user;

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
      <main className="mx-auto w-full max-w-5xl flex-1 px-6">{children}</main>
      <Footer />
    </>
  );
}

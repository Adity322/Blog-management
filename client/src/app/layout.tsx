import type { Metadata } from "next";
import { cookies } from "next/headers";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import AppShell from "@/components/AppShell";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Blog Management: stories and ideas on every topic",
  description: "Read stories and ideas, or register to write and manage your own posts.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const hasSession = (await cookies()).has("token");
  return (
    <html lang="en" className={dmSans.variable}>
      <body className="flex min-h-screen flex-col">
        <AuthProvider>
          <ToastProvider>
            <AppShell hasSession={hasSession}>{children}</AppShell>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
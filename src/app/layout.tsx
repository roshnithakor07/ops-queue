import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ops Queue",
  description: "Request triage and assignment",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
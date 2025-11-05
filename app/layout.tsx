import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GMB Dashboard - Improve Your Local SEO",
  description: "Manage your Google My Business profile and complete tasks to improve local search visibility",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

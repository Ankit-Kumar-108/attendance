import type { Metadata } from "next";
import { Providers } from "@/components/providers/session-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "AttendEase - Department Attendance System",
  description: "Offline-first department attendance and academic monitoring system",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased font-sans">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

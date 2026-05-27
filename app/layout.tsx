import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LIVE Comment Desk",
  description: "Turn live comments into calm, readable catch-up scripts.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

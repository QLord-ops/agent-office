import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aionex AI Office",
  description: "Pixel office dashboard for AI workflow orchestration"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

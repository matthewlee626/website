import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const PPNikkeiMaru = localFont({
  src: "./fonts/PPNikkeiMaru-Regular.otf",
  variable: "--font-nikkei-maru",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.matthewlee.xyz"),
  title: "matthew lee",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={PPNikkeiMaru.variable}>
      <body className="antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}

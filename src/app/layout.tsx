import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "ARYANS PORTFOLIO — Aryan Lokare",
  description:
    "Interactive terminal portfolio of Aryan Lokare, Software Developer building full-stack products and AI agents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} dark h-full antialiased`}>
      <body className="min-h-full bg-[#201d1d] text-[#fdfcfc] font-mono selection:bg-[#007aff]/30 selection:text-[#fdfcfc]">
        {children}
      </body>
    </html>
  );
}

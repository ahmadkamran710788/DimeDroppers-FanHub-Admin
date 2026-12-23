import type { Metadata } from "next";
import { Fredoka, Geist_Mono, Inter, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/context/auth";
import { QueryProvider } from "@/context/query-client";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const sofia = Sofia_Sans_Extra_Condensed({
  variable: "--font-sofia",
  subsets: ["latin"],
  // 900: the initials on a recognition card's giver avatar.
  weight: ["800", "900"],
});

// The recognition award badge ("PLAYER OF THE GAME"), as in the fan app. Not preloaded: only Recognition uses it.
const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["700"],
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dime Droppers Fan Hub Admin",
  description: "Fan Hub setup and management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${sofia.variable} ${fredoka.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black text-white">
        <QueryProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </QueryProvider>
        <Toaster position="top-right" />
      </body>
    </html>
  );
}

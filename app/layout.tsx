import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AnonChat — Talk to Strangers Anonymously",
  description:
    "Private, anonymous one-on-one chat with random strangers. No account. No history. No trace.",
  openGraph: {
    title: "AnonChat",
    description: "Anonymous stranger chat. No account required.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-surface-0 text-text-primary antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}

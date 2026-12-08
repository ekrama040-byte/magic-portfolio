import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SoundProvider } from "@/components/SoundProvider";
import SoundWidget from "@/components/SoundWidget";

const satoshi = localFont({
  src: "./fonts/Satoshi-Variable.woff2",
  weight: "300 900",
  style: "normal",
  variable: "--font-satoshi",
  display: "swap",
});

const psychedelic = localFont({
  src: "./fonts/Psychedelic.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-psychedelic",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://your-portfolio.vercel.app";

export const metadata: Metadata = {
  title: "Design, technology & a little magic · Maryl Gonzalez",
  description:
    "Human by design. Magic by code. Product Designer & Design Engineer turning complex ideas into digital experiences that feel beautifully simple.",
  openGraph: {
    images: [{ url: "https://marylgonzalez.com/opengraph-image" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [{ url: "https://marylgonzalez.com/opengraph-image" }],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${satoshi.variable} ${psychedelic.variable}`}
    >
      <body className="bg-[#1c142c] font-sans text-[#f3ebff] antialiased bg-grain">
        <SoundProvider>
          {children}
          <SoundWidget />
        </SoundProvider>
      </body>
    </html>
  );
}
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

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

export const metadata: Metadata = {
  title: "Design, technology & a little magic · Maryl Gonzalez",
  description: "Human by design. Magic by code.",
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
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
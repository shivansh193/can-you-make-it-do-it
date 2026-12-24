import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Can You Make It Do It? — AI Security Education Game",
  description: "A daily challenge game that teaches AI security by letting you discover how AI instructions can be circumvented. Learn defensive AI prompting through hands-on experience.",
  keywords: ["AI security", "prompt injection", "AI education", "cybersecurity", "CTF", "AI safety"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased scan-line`}
      >
        {children}
      </body>
    </html>
  );
}

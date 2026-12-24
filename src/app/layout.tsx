import type { Metadata } from "next";
import localFont from "next/font/local";
import { Space_Mono, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  variable: "--font-space-mono",
  weight: ["400", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "cymidi — AI Security Education",
  description: "A daily challenge game that teaches AI security by letting you discover how AI instructions can be circumvented.",
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    title: 'cymidi — Can you break an AI\'s rules?',
    description: 'A daily AI security challenge. Find the weakness. Learn the defense. The Wordle of AI security.',
    type: 'website',
    siteName: 'cymidi',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'cymidi — Can you break an AI\'s rules?',
    description: 'A daily AI security challenge. Find the weakness. Learn the defense.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${spaceMono.variable} ${jetbrainsMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}

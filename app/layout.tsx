import type { Metadata } from "next";
import { Special_Elite, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const display = Special_Elite({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Disparition — Escape Game",
  description:
    "Une personne a disparu. Retrouvez-la avant qu'il ne soit trop tard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

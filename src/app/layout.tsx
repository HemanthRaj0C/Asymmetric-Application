import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Admin | Club Asymmetric",
  description: "Administration console for Club Asymmetric",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${geistSans.variable} ${geistMono.variable} font-outfit antialiased min-h-screen flex flex-col relative bg-background text-foreground`}>
        <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
          <div className="absolute w-[60vw] h-[60vw] -top-1/3 -left-1/4 rounded-full blur-3xl opacity-30 bg-brand" />
          <div className="absolute w-[50vw] h-[50vw] top-1/2 left-2/3 -translate-x-1/2 rounded-full blur-3xl opacity-20 bg-cyan-300" />
          <div className="absolute w-[70vw] h-[70vw] top-[120%] -left-1/3 rounded-full blur-3xl opacity-10 bg-amber-300" />
        </div>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClientToaster } from "@/components/ui/ClientToaster";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "White Market",
  description: "A modern marketplace for everyone",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col bg-white text-black`}>
        <Navbar />
        <main className="flex-grow">
          {children}
        </main>
        <Footer />
        <ClientToaster />
      </body>
    </html>
  );
}

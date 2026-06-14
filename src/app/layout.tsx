import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";
import { Agentation } from "agentation";
import { AIProvider } from "@/contexts/ai-context";
import { AIToggle } from "@/features/chat/components/ai-toggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SectionAI — Shopify Section Generator",
  description: "Generate beautiful Shopify sections with AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col">
        {/* AIProvider wraps everything so every page shares the same toggle state */}
        <AIProvider>
          <TooltipProvider>{children}</TooltipProvider>

          {/* Floating toggle — visible on all pages */}
          <AIToggle />
        </AIProvider>

        {process.env.NODE_ENV === "development" && <Agentation />}
      </body>
    </html>
  );
}

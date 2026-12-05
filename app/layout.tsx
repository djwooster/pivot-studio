import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pivot Studio — Apps, Portals & Automations That Grow Your Business",
  description:
    "We build the apps, client portals, and automations that bring you more customers and take the admin off your plate, so you can grow without hiring.",
  openGraph: {
    title: "Pivot Studio — Apps, Portals & Automations That Grow Your Business",
    description:
      "More customers, less admin, growth without hiring.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0a0a0a] text-white`}
      >
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}

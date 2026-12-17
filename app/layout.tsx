import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Crystal People", template: "%s | Crystal People" },
  description: "Monthly performance check-ins for the Crystal Group team.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full scheme-light`}>
      <body className="flex min-h-full flex-col bg-white font-sans text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}

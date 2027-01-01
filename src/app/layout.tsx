import type { Metadata } from "next";
import { Fraunces, Inter, Kalam } from "next/font/google";
import MotionProvider from "@/components/MotionProvider";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const kalam = Kalam({
  variable: "--font-kalam",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "BriefReady — know what your client has said",
  description:
    "Paste a client message and get back a brief that never presents a guess as a fact.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${kalam.variable} h-full antialiased`}
    >
      <body className="min-h-full min-w-[1280px] bg-ivory text-emerald">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

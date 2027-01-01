import type { Metadata } from "next";
import { Fraunces, Inter, Space_Grotesk } from "next/font/google";
import MotionProvider from "@/components/MotionProvider";
import TransitionProvider from "@/components/transition/TransitionProvider";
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

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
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
      className={`${fraunces.variable} ${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full min-w-[1280px] bg-ivory text-emerald">
        <MotionProvider>
          <TransitionProvider>{children}</TransitionProvider>
        </MotionProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Syne, Space_Grotesk, JetBrains_Mono, Baloo_2 } from "next/font/google";
import "./globals.css";

const syne = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const baloo2 = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["800"],
});

export const metadata: Metadata = {
  title: "Banao! & Co. | Technology That Makes Your Business Better",
  description:
    "Creative technology and digital solutions agency. We make technology simple: web, mobile apps, AI & automation, data analytics, and integrations.",
  keywords: [
    "Banao & Co",
    "creative technology agency",
    "web development",
    "app development",
    "AI automation",
    "data analytics",
    "business software",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} ${baloo2.variable} scroll-smooth antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;var seen=sessionStorage.getItem('banao_intro_seen')==='1';document.documentElement.dataset.intro=(!rm&&!seen)?'play':'skip';}catch(e){document.documentElement.dataset.intro='play';}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#F3ECE1] text-[#1A2C30] font-sans selection:bg-[#D0E86E] selection:text-[#1A2C30] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}

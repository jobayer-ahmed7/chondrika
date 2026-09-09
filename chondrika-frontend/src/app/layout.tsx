// For adding custom fonts with other frameworks, see:
// https://tailwindcss.com/docs/font-family
import type { Metadata } from "next";
import {
  Inter,
  Playfair_Display,
  Lora,
  JetBrains_Mono,
  Hind_Siliguri,
} from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { GoogleTagManager } from "@next/third-parties/google";
import AuthProvider from "@/providers/AuthProvider";
import MetaPixel from "@/components/shared/MetaPixel";
import NextTopLoader from "nextjs-toploader";

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const fontSerif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
});

const fontLora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

const fontBengali = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
});

export const metadata: Metadata = {
  title: "Chondrika",
  description: "Saree selling E-commerce website",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" data-scroll-behavior="smooth">
      <body
        className={`${fontSans.variable} ${fontSerif.variable} ${fontLora.variable} ${fontMono.variable} ${fontBengali.variable} antialiased bg-background`}
      >
        <NextTopLoader
          color="#C9A55A"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={250}
          shadow="0 0 10px #800020,0 0 5px #D4AF37"
        /> 
        {process.env.NEXT_PUBLIC_GTM_ID && (
          <GoogleTagManager gtmId={process.env.NEXT_PUBLIC_GTM_ID} />
        )}
        <MetaPixel />
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster position="top-right"/>
      </body>
    </html>
  );
}

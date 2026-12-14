import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store-context";
import { RibbonHeader } from "@/components/RibbonHeader";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { ToastNotice } from "@/components/ToastNotice";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  variable: "--font-editorial",
  display: "swap",
});

export const metadata: Metadata = {
  title: "WYCON Cosmetics Mongolia — Italian Beauty Atelier | Албан ёсны дэлгүүр",
  description:
    "Мэргэжлийн нүүр будалт болон арьс арчилгааны Италийн WYCON Cosmetics брэндийн Монгол дахь албан ёсны дижитал дэлгүүр.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={`${manrope.variable} ${cormorant.variable}`}>
      <body>
        <StoreProvider>
          <RibbonHeader />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <SearchOverlay />
          <ToastNotice />
        </StoreProvider>
      </body>
    </html>
  );
}

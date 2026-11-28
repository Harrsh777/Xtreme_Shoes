import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { GlobalToast } from "@/components/store/GlobalToast";
import { AuthModal } from "@/components/auth/AuthModal";
import { VisitorModal } from "@/components/store/VisitorModal";
import { DpdpConsentBanner } from "@/components/store/DpdpConsentBanner";

export const metadata: Metadata = {
  title: "Xtreme Shoes — Formals to sneakers, straight out of the box",
  description:
    "Nike, Adidas, Puma and the best local labels. Formals, casuals, sports shoes, sneakers and sandals with cash on delivery and 7-day size exchange.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <StoreProvider>
            <Navbar />
            <main id="app">{children}</main>
            <Footer />
            <CartDrawer />
            <GlobalToast />
            <AuthModal />
            <VisitorModal />
            <DpdpConsentBanner />
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

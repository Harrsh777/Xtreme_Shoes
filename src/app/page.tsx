"use client";

import { useState } from "react";
import { AnnouncementBar } from "@/components/store/AnnouncementBar";
import { Navbar } from "@/components/store/Navbar";
import { HeroBanner } from "@/components/store/HeroBanner";
import { BrandStrip } from "@/components/store/BrandStrip";
import { CategoryGrid } from "@/components/store/CategoryGrid";
import { FeaturedProducts } from "@/components/store/FeaturedProducts";
import { DealsCountdown } from "@/components/store/DealsCountdown";
import { TrustStrip } from "@/components/store/TrustStrip";
import { CartDrawer } from "@/components/store/CartDrawer";
import { Footer } from "@/components/store/Footer";
import { VisitorModal } from "@/components/store/VisitorModal";
import { CartItem, Product } from "@/types";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { requireAuth } = useAuth();
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  // Lazy state initialization from localStorage
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("xtreme_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("xtreme_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleWishlist = (productId: string) => {
    requireAuth(() => {
      setWishlistIds((prev) => {
        const next = prev.includes(productId)
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
        localStorage.setItem("xtreme_wishlist", JSON.stringify(next));
        return next;
      });
    }, "Sign up with your name, email & phone to like and save shoes to your wishlist");
  };

  const handleAddToCart = (product: Product, size: string, color: string) => {
    requireAuth(() => {
      const variantId = `${product.id}-${size}-${color}`;
      setCartItems((prev) => {
        const existing = prev.find((item) => item.variantId === variantId);
        let updated: CartItem[];
        if (existing) {
          updated = prev.map((item) =>
            item.variantId === variantId ? { ...item, quantity: item.quantity + 1 } : item
          );
        } else {
          const newItem: CartItem = {
            id: `cart-${Date.now()}`,
            productId: product.id,
            variantId,
            name: product.name,
            brand: product.brand,
            slug: product.slug,
            image: product.images[0],
            color,
            size,
            unitPricePaise: product.basePricePaise,
            unitMrpPaise: product.compareAtPricePaise || product.basePricePaise,
            quantity: 1,
            maxStock: 5,
          };
          updated = [...prev, newItem];
        }
        localStorage.setItem("xtreme_cart", JSON.stringify(updated));
        return updated;
      });
      setCartDrawerOpen(true);
    }, "Sign up with your name, email & phone to add this pair to your cart");
  };

  const handleUpdateQty = (variantId: string, delta: number) => {
    setCartItems((prev) => {
      const updated = prev
        .map((item) => {
          if (item.variantId === variantId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
      localStorage.setItem("xtreme_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveItem = (variantId: string) => {
    setCartItems((prev) => {
      const updated = prev.filter((item) => item.variantId !== variantId);
      localStorage.setItem("xtreme_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const totalCartCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* 1. Global Announcement Bar */}
      <AnnouncementBar />

      {/* 2. Sticky Navbar with Search, Wishlist, Account and Cart triggers */}
      <Navbar
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartDrawerOpen(true)}
      />

      {/* Main Storefront Landing Sections */}
      <main className="flex-1">
        {/* 3. Hero Showcase Banner */}
        <HeroBanner />

        {/* 4. Brand Recognition Strip */}
        <BrandStrip />

        {/* 5. Shop by Category Matrix */}
        <CategoryGrid />

        {/* 6. Signature Footwear Drops & Trending Releases (Gated by Auth) */}
        <FeaturedProducts
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onAddToCart={handleAddToCart}
        />

        {/* 7. Flash Clearance Deals with Live Ticking Clock */}
        <DealsCountdown />

        {/* 8. Trust Value Propositions */}
        <TrustStrip />
      </main>

      {/* 9. Footwear Destination Footer */}
      <Footer />

      {/* 10. Interactive Slide-Out Cart Drawer */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
      />

      {/* 11. 10-Second Welcome Lead Capture Modal */}
      <VisitorModal />
    </div>
  );
}

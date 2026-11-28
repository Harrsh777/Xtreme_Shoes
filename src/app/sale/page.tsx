import React from "react";
import type { Metadata } from "next";
import { PRODUCTS, StoreProduct } from "@/data/mock-products";
import { ProductListingView } from "@/components/store/ProductListingView";

export const metadata: Metadata = {
  title: "Season Footwear Sale — Up to 25% Off | Xtreme Shoes",
  description:
    "Explore discounted Nike, Adidas, Puma, Agra Leather Co. formals and sandals. Limited-time deals with cash on delivery and 7-day exchange.",
  openGraph: {
    title: "Season Footwear Sale — Xtreme Shoes",
    description: "Up to 25% off authenticated sneakers, running shoes, and handcrafted formals.",
  },
};

export default function SalePage() {
  const saleProducts: StoreProduct[] = PRODUCTS.filter((p) => p.off >= 15);

  return (
    <div>
      {/* Top Sale Banner */}
      <div
        style={{
          background: "var(--ink)",
          color: "#fff",
          padding: "36px var(--gut)",
          textAlign: "center",
          borderBottom: "2px solid var(--tag)",
        }}
      >
        <span
          style={{
            display: "inline-block",
            padding: "4px 12px",
            borderRadius: "999px",
            background: "var(--tag)",
            color: "#fff",
            fontSize: "12px",
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: "12px",
          }}
        >
          Limited Time Offers
        </span>
        <h1 className="display" style={{ fontSize: "clamp(36px, 6vw, 64px)", margin: "0 0 10px" }}>
          Winter 2026 Season Sale
        </h1>
        <p style={{ maxWidth: "600px", margin: "0 auto", color: "var(--tissue)", opacity: 0.9, fontSize: "16px" }}>
          Up to 25% off authentic running shoes, leather derbies, retro sneakers and sandals. Free delivery over ₹999.
        </p>
      </div>

      <ProductListingView
        title="On Sale Pairs"
        subtitle="Every pair below is discounted at 15% to 29% off MRP."
        initialProducts={saleProducts}
        isSaleOnly={true}
      />
    </div>
  );
}

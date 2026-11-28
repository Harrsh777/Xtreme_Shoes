"use client";

import { useState } from "react";
import { MOCK_PRODUCTS } from "@/data/mock-products";
import { ProductCard } from "./ProductCard";
import { Product } from "@/types";

interface FeaturedProductsProps {
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
}

type TabCategory = "all" | "new" | "men" | "sports";

export function FeaturedProducts({
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}: FeaturedProductsProps) {
  const [activeTab, setActiveTab] = useState<TabCategory>("all");

  const filteredProducts = MOCK_PRODUCTS.filter((p) => {
    if (activeTab === "new") return p.isNewArrival;
    if (activeTab === "men") return p.gender === "men";
    if (activeTab === "sports") return p.category.includes("Sports");
    return true;
  });

  const tabs: { id: TabCategory; label: string }[] = [
    { id: "all", label: "All Styles" },
    { id: "new", label: "New Drops" },
    { id: "men", label: "Men's Collection" },
    { id: "sports", label: "Running & Training" },
  ];

  return (
    <section id="featured" className="py-20 bg-neutral-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-600 block mb-2">
              Signature Releases
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-neutral-950 uppercase">
              Trending & Best Sellers
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? "bg-neutral-950 text-white shadow-sm"
                    : "bg-white text-neutral-600 border border-neutral-200 hover:border-neutral-400"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

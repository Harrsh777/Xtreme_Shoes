"use client";

import { useState } from "react";
import { Product } from "@/types";
import { formatINR, calculateDiscountPercentage } from "@/lib/money";
import { Heart, Star, ShoppingBag, Check } from "lucide-react";

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  const [selectedColor] = useState(product.colors[0]?.name || "Standard");
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]?.label || "UK 8");
  const [addedAnimation, setAddedAnimation] = useState(false);

  const discountPercent = calculateDiscountPercentage(
    product.compareAtPricePaise,
    product.basePricePaise
  );

  const handleAdd = () => {
    onAddToCart(product, selectedSize, selectedColor);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  return (
    <div className="group bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
      {/* Top Image Container */}
      <div className="relative aspect-square overflow-hidden bg-neutral-100">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          {discountPercent > 0 && (
            <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-600 text-white shadow-sm">
              {discountPercent}% OFF
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-neutral-900 text-white shadow-sm">
              NEW
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={() => onToggleWishlist(product.id)}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition shadow-sm ${
            isWishlisted
              ? "bg-rose-50 text-rose-600"
              : "bg-white/80 backdrop-blur-md text-neutral-600 hover:text-black"
          }`}
          aria-label="Add to wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-rose-600" : ""}`} />
        </button>

        {/* Quick Size Pills Overlay on Hover */}
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition duration-300 bg-white/95 backdrop-blur-md p-2 rounded-2xl flex items-center justify-center gap-1.5 shadow-md">
          <span className="text-[10px] font-bold text-neutral-400 uppercase mr-1">Size:</span>
          {product.sizes.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSize(s.label)}
              className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
                selectedSize === s.label
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
              }`}
            >
              {s.label.replace("UK ", "")}
            </button>
          ))}
        </div>
      </div>

      {/* Details Container */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-extrabold text-amber-600 uppercase tracking-wider">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 text-neutral-600 font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{product.rating}</span>
              <span className="text-neutral-400">({product.reviewCount})</span>
            </div>
          </div>

          <h3 className="font-bold text-neutral-900 text-base leading-snug line-clamp-2">
            {product.name}
          </h3>
        </div>

        {/* Pricing & Add to Cart */}
        <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
          <div>
            <div className="text-lg font-black text-neutral-950">
              {formatINR(product.basePricePaise)}
            </div>
            {product.compareAtPricePaise && (
              <div className="text-xs text-neutral-400 line-through">
                {formatINR(product.compareAtPricePaise)}
              </div>
            )}
          </div>

          <button
            onClick={handleAdd}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 transition ${
              addedAnimation
                ? "bg-emerald-600 text-white"
                : "bg-neutral-900 hover:bg-neutral-800 text-white shadow-sm"
            }`}
          >
            {addedAnimation ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { X, Trash2, Plus, Minus, ArrowRight, Tag } from "lucide-react";
import { CartItem } from "@/types";
import { formatINR } from "@/lib/money";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (variantId: string, delta: number) => void;
  onRemoveItem: (variantId: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
}: CartDrawerProps) {
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");

  if (!isOpen) return null;

  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.unitPricePaise * item.quantity,
    0
  );

  // Free shipping threshold: ₹999 = 99900 paise
  const freeShippingThreshold = 99900;
  const isFreeShipping = subtotalPaise >= freeShippingThreshold || items.length === 0;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotalPaise);
  const shippingPaise = isFreeShipping ? 0 : 9900; // Flat ₹99

  // Coupon discount: 10% if code is XTREME10
  const couponDiscountPaise = couponApplied ? Math.floor(subtotalPaise * 0.1) : 0;
  const grandTotalPaise = subtotalPaise - couponDiscountPaise + shippingPaise;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim().toUpperCase() === "XTREME10") {
      setCouponApplied(true);
      setCouponError("");
    } else {
      setCouponError("Invalid coupon code. Try XTREME10");
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-neutral-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between">
          {/* Drawer Header */}
          <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight text-neutral-900">
                Your Shopping Bag
              </h2>
              <span className="text-xs text-neutral-500 font-medium">
                {items.length} {items.length === 1 ? "item" : "items"} selected
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-black rounded-full hover:bg-neutral-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="bg-neutral-50 px-6 py-3 border-b border-neutral-200">
            {isFreeShipping ? (
              <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                <span>🎉 Congratulations! You unlocked FREE Express Shipping!</span>
              </div>
            ) : (
              <div>
                <div className="text-xs font-semibold text-neutral-700 flex justify-between">
                  <span>Add {formatINR(amountNeededForFreeShipping)} more for FREE Shipping</span>
                  <span className="font-bold">{Math.round((subtotalPaise / freeShippingThreshold) * 100)}%</span>
                </div>
                <div className="w-full h-1.5 bg-neutral-200 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (subtotalPaise / freeShippingThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 divide-y divide-neutral-100">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto text-2xl">
                  👟
                </div>
                <h3 className="font-bold text-neutral-800">Your bag is empty</h3>
                <p className="text-xs text-neutral-400 max-w-xs mx-auto">
                  Explore our premium footwear collection and add your favorite pairs.
                </p>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-black text-white text-xs font-bold rounded-2xl"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.variantId} className="py-4 flex gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded-2xl bg-neutral-100 shrink-0 border border-neutral-200"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                          {item.brand}
                        </span>
                        <button
                          onClick={() => onRemoveItem(item.variantId)}
                          className="text-neutral-400 hover:text-rose-600 transition"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h4 className="text-xs font-bold text-neutral-900 line-clamp-1">{item.name}</h4>
                      <p className="text-[11px] text-neutral-500 mt-0.5">
                        Size: {item.size} • Color: {item.color}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-neutral-200 rounded-xl bg-neutral-50">
                        <button
                          onClick={() => onUpdateQty(item.variantId, -1)}
                          className="p-1 text-neutral-600 hover:text-black"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQty(item.variantId, 1)}
                          className="p-1 text-neutral-600 hover:text-black"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-black text-neutral-950">
                          {formatINR(item.unitPricePaise * item.quantity)}
                        </span>
                        {item.unitMrpPaise > item.unitPricePaise && (
                          <span className="text-[10px] text-neutral-400 line-through block">
                            {formatINR(item.unitMrpPaise * item.quantity)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Drawer Footer & Checkout */}
          {items.length > 0 && (
            <div className="p-6 border-t border-neutral-200 bg-neutral-50 space-y-4">
              {/* Coupon Form */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter coupon (e.g. XTREME10)"
                    className="w-full bg-white border border-neutral-300 rounded-xl pl-9 pr-3 py-2 text-xs uppercase font-semibold focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-900 text-white text-xs font-bold rounded-xl hover:bg-neutral-800 transition"
                >
                  Apply
                </button>
              </form>
              {couponApplied && (
                <div className="text-xs text-emerald-600 font-bold flex items-center justify-between">
                  <span>Coupon XTREME10 applied! (10% OFF)</span>
                  <button onClick={() => setCouponApplied(false)} className="underline text-neutral-500">
                    Remove
                  </button>
                </div>
              )}
              {couponError && <p className="text-xs text-rose-600 font-medium">{couponError}</p>}

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-neutral-600 border-t border-neutral-200 pt-3">
                <div className="flex justify-between">
                  <span>Item Subtotal</span>
                  <span className="font-semibold text-neutral-900">{formatINR(subtotalPaise)}</span>
                </div>
                {couponDiscountPaise > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Coupon Discount</span>
                    <span>- {formatINR(couponDiscountPaise)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Estimated Shipping</span>
                  <span className="font-semibold text-neutral-900">
                    {shippingPaise === 0 ? "FREE" : formatINR(shippingPaise)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-black text-neutral-950 border-t border-neutral-200 pt-2">
                  <span>Total Payable</span>
                  <span>{formatINR(grandTotalPaise)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={() => alert("Proceeding to Razorpay / COD Secure Checkout flow...")}
                className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black rounded-2xl transition flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 text-sm"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

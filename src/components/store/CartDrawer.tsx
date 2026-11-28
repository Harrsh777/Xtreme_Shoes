"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { getProductBySlug, getImageUrl, formatINR, SIZES } from "@/data/mock-products";

export function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cart,
    updateQty,
    removeFromCart,
    cartTotals,
  } = useStore();

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isCartOpen) {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, closeCart]);

  // Lock body scroll when open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  let totalMrp = 0;
  cart.forEach((it) => {
    const p = getProductBySlug(it.slug);
    if (p) totalMrp += p.mrp * it.qty;
  });
  const totalSavings = totalMrp - cartTotals.sub + cartTotals.couponDiscount;
  const deliveryPercent = Math.min(100, ((cartTotals.sub - cartTotals.couponDiscount) / 999) * 100);

  return (
    <>
      <div className="scrim on" onClick={closeCart} aria-hidden="true" />
      <aside
        className="drawer on"
        aria-label="Your bag"
        aria-hidden="false"
        role="dialog"
      >
        <div className="drawer-head">
          <h2>Your bag ({cartTotals.count})</h2>
          <button
            className="icon-btn"
            onClick={closeCart}
            aria-label="Close bag"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {cart.length > 0 ? (
          <>
            <div className="ship-bar">
              {cartTotals.thresholdRemaining > 0 ? (
                <span>
                  Add <b>{formatINR(cartTotals.thresholdRemaining)}</b> more for free delivery
                </span>
              ) : (
                <span>
                  <b>Free delivery</b> unlocked on this order!
                </span>
              )}
              <div className="track">
                <div
                  className="fill"
                  style={{ width: `${deliveryPercent}%` }}
                />
              </div>
            </div>

            <div className="drawer-items">
              {cart.map((item, idx) => {
                const prod = getProductBySlug(item.slug);
                if (!prod) return null;
                const colorway = prod.colors[item.ci] || prod.colors[0];
                const imgUrl = getImageUrl(colorway.imgs[0], 240);
                const pSizes = (prod.sizes || SIZES) as readonly number[];
                const sizeIndex = pSizes.indexOf(item.size);
                const maxStock = sizeIndex > -1 ? prod.stock[sizeIndex] : 5;

                return (
                  <div key={`${item.slug}-${item.ci}-${item.size}-${idx}`} className="line-item">
                    <Link
                      href={`/p/${prod.slug}`}
                      className="li-img"
                      onClick={closeCart}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgUrl}
                        alt={`${prod.name} ${colorway.n}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </Link>
                    <div>
                      <h3 style={{ margin: "0 0 2px" }}>{prod.name}</h3>
                      <p style={{ margin: "0 0 2px", color: "var(--muted)", fontSize: "14px" }}>
                        {prod.brand}
                      </p>
                      <p style={{ margin: "0 0 8px", fontSize: "14px" }}>
                        {colorway.n}, UK {item.size}
                      </p>
                      <div className="qty" aria-label="Quantity">
                        <button
                          onClick={() => updateQty(item.slug, item.ci, item.size, item.qty - 1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <output>{item.qty}</output>
                        <button
                          onClick={() => {
                            if (item.qty < maxStock && item.qty < 5) {
                              updateQty(item.slug, item.ci, item.size, item.qty + 1);
                            }
                          }}
                          disabled={item.qty >= maxStock || item.qty >= 5}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="li-right">
                      <b>{formatINR(prod.price * item.qty)}</b>
                      {prod.mrp > prod.price && (
                        <s style={{ color: "var(--muted)", fontSize: "13px" }}>
                          {formatINR(prod.mrp * item.qty)}
                        </s>
                      )}
                      <button
                        className="linkbtn"
                        onClick={() => removeFromCart(item.slug, item.ci, item.size)}
                        style={{ marginTop: "auto" }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="drawer-foot">
              <div className="sum-row">
                <span>Subtotal</span>
                <span>{formatINR(cartTotals.sub)}</span>
              </div>
              {cartTotals.couponDiscount > 0 && (
                <div className="sum-row" style={{ color: "var(--ok)" }}>
                  <span>Coupon XTREME10 (10% off)</span>
                  <span>−{formatINR(cartTotals.couponDiscount)}</span>
                </div>
              )}
              <div className="sum-row">
                <span>Delivery</span>
                <span>{cartTotals.shipping ? formatINR(cartTotals.shipping) : "Free"}</span>
              </div>
              <div className="sum-row total">
                <span>Total</span>
                <span>{formatINR(cartTotals.total)}</span>
              </div>
              <Link
                href="/checkout"
                className="btn block"
                onClick={closeCart}
                style={{ marginTop: "12px" }}
              >
                Proceed to Checkout
              </Link>
              {totalSavings > 0 && (
                <p
                  style={{
                    margin: "8px 0 0",
                    textAlign: "center",
                    fontSize: "13px",
                    color: "var(--muted)",
                  }}
                >
                  You saved {formatINR(totalSavings)} on MRP
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="drawer-empty" style={{ padding: "48px 24px", textAlign: "center" }}>
            <p style={{ fontSize: "20px", fontWeight: 700, margin: "0 0 8px" }}>
              Your bag is empty
            </p>
            <p style={{ color: "var(--muted)", margin: "0 0 24px" }}>
              Pick a pair from our shelves and it’ll show up here.
            </p>
            <Link
              href="/#shelf"
              className="btn"
              onClick={closeCart}
            >
              Browse shoes
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}

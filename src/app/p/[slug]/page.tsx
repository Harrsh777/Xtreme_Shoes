"use client";

import React, { useState, use, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getProductBySlug,
  PRODUCTS,
  SIZES,
  getImageUrl,
  formatINR,
} from "@/data/mock-products";
import { useStore } from "@/context/StoreContext";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const router = useRouter();
  const { slug } = use(params);
  const { addToCart, toggleWish, isWishlisted } = useStore();

  const product = getProductBySlug(slug);

  const [colorIndex, setColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [activeView, setActiveView] = useState(0);
  const [pincode, setPincode] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);

  // Delivery date estimation: 3 business days from today
  const deliveryDateString = useMemo(() => {
    const d = new Date();
    let daysToAdd = 3;
    while (daysToAdd > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) daysToAdd--; // Skip Sundays
    }
    return d.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  }, []);

  // Recommendations: same cat or brand
  const recommendations = useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter((p) => p.slug !== product.slug)
      .map((p) => {
        let score = 0;
        if (p.cat === product.cat) score += 3;
        if (p.brand === product.brand) score += 2;
        score -= Math.abs(p.price - product.price) / 5000;
        return { p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.p);
  }, [product]);

  if (!product) {
    return (
      <div className="wrap notfound" style={{ padding: "80px 20px", textAlign: "center" }}>
        <h1 className="display" style={{ fontSize: "clamp(56px,8vw,110px)", margin: "0 0 16px" }}>
          This shelf is empty
        </h1>
        <p style={{ fontSize: "18px", color: "var(--muted)", margin: "0 0 32px" }}>
          We couldn&apos;t find that pair. It may have sold out or the link may be wrong.
        </p>
        <Link href="/" className="btn">
          Back to the shop
        </Link>
      </div>
    );
  }

  const activeColor = product.colors[colorIndex] || product.colors[0];
  const allImages = activeColor.imgs;
  const currentImg = allImages[activeView % allImages.length] || allImages[0];
  const isSaved = isWishlisted(product.slug);

  const productSizes = product.sizes || (SIZES as readonly number[]);
  const selectedSizeIndex = selectedSize ? productSizes.indexOf(selectedSize) : -1;
  const currentStock = selectedSizeIndex > -1 ? product.stock[selectedSizeIndex] : 5;

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[1-9]\d{5}$/.test(pincode.trim())) {
      setPincodeStatus("Enter a valid 6-digit pincode, e.g. 208007 or 110001.");
      return;
    }
    setPincodeStatus(`Delivers to ${pincode} by ${deliveryDateString}. Cash on delivery available.`);
  };

  const handleAdd = (redirectCheckout = false) => {
    if (!selectedSize) {
      setSizeError(true);
      const el = document.getElementById("sizeSection");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    addToCart(product.slug, colorIndex, selectedSize, qty);
    if (redirectCheckout) {
      router.push("/checkout");
    }
  };

  return (
    <div className="wrap" style={{ paddingTop: "24px", paddingBottom: "64px" }}>
      {/* Breadcrumb */}
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/c/${product.gender}`}>
          {product.gender.toUpperCase()}
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/c/${product.gender}/${product.cat.toLowerCase()}`}>
          {product.cat}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="pdp-grid">
        {/* Media Stage */}
        <div className="pdp-media">
          <div
            className="pdp-stage"
            style={{ backgroundColor: product.tint || "#F2ECE4" }}
            aria-roledescription="product viewer"
          >
            <div className="pdp-shoe">
              <div className="view">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImageUrl(currentImg, 1100)}
                  alt={`${product.name} in ${activeColor.n}`}
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </div>
            </div>
            <p className="drag-hint">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M8 8 4 12l4 4M16 8l4 4-4 4M4 12h16" />
              </svg>
              Tap thumbnails for all angles
            </p>
          </div>

          <div className="thumbs" role="tablist" aria-label="Views">
            {allImages.map((imgId, idx) => (
              <button
                key={imgId + idx}
                type="button"
                className="thumb"
                role="tab"
                aria-selected={idx === activeView}
                onClick={() => setActiveView(idx)}
                aria-label={`View ${idx + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImageUrl(imgId, 240)}
                  alt={`${product.name} view ${idx + 1}`}
                />
                <span>Angle {idx + 1}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="pdp-info">
          <p className="pdp-brand">{product.brand}</p>
          <h1 className="pdp-name">{product.name}</h1>

          <p className="rating">
            <span className="stars" aria-hidden="true">
              {"★".repeat(Math.floor(product.rating))}
            </span>
            {product.rating} out of 5 from {product.reviews} verified reviews
          </p>

          <div className="pdp-price">
            <strong>{formatINR(product.price)}</strong>
            {product.mrp > product.price && (
              <>
                <s>MRP {formatINR(product.mrp)}</s>
                <span className="save">
                  You save {formatINR(product.mrp - product.price)} ({product.off}%)
                </span>
              </>
            )}
          </div>
          <p className="tax">Inclusive of all taxes</p>

          {/* Colorways */}
          <fieldset style={{ border: "none", padding: 0, margin: "0 0 20px" }}>
            <legend style={{ fontSize: "14px", fontWeight: 600, marginBottom: "8px" }}>
              Colour: <span style={{ fontWeight: 400 }}>{activeColor.n}</span>
            </legend>
            <div className="swatches" role="radiogroup" aria-label="Colour">
              {product.colors.map((c, i) => (
                <button
                  key={c.n}
                  type="button"
                  className="swatch"
                  role="radio"
                  aria-checked={i === colorIndex}
                  onClick={() => {
                    setColorIndex(i);
                    setActiveView(0);
                  }}
                  aria-label={c.n}
                >
                  <i style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          </fieldset>

          {/* Sizes */}
          <fieldset
            id="sizeSection"
            style={{ border: "none", padding: 0, margin: "0 0 20px" }}
          >
            <legend style={{ fontSize: "14px", fontWeight: 600, marginBottom: "8px" }}>
              Size (UK){" "}
              <Link
                href="/size-guide"
                className="linkbtn"
                style={{ fontWeight: 500, fontSize: "13px", marginLeft: "8px" }}
              >
                Size guide & Fit notes →
              </Link>
            </legend>
            <div className="sizes" role="radiogroup" aria-label="Size">
              {productSizes.map((sz, i) => {
                const stock = product.stock[i];
                const isSelected = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    className="size"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={stock === 0}
                    onClick={() => {
                      setSelectedSize(sz);
                      setSizeError(false);
                      setQty(1);
                    }}
                    aria-label={`UK ${sz} ${stock === 0 ? "Sold out" : `${stock} left`}`}
                  >
                    {sz}
                    {stock > 0 && stock <= 2 && (
                      <span className="low" aria-hidden="true">
                        {stock} left
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Brand-Specific Fit Note */}
            <div
              style={{
                marginTop: "10px",
                padding: "8px 12px",
                background: "var(--tissue)",
                borderRadius: "8px",
                fontSize: "13px",
                color: "var(--ink)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <span style={{ color: "var(--kraft-d)", fontWeight: 700 }}>💡 Fit note:</span>
              <span>
                {product.brand === "Nike"
                  ? "Nike runs slightly narrow. If you are between sizes, go half a size up."
                  : product.brand === "Adidas"
                  ? "Adidas fits true to Indian UK sizing with a roomy toe box."
                  : product.brand === "Agra Leather Co."
                  ? "Hand-lasted cow leather. Fits snug initially and stretches ~2mm to mould to your foot shape within 3 wears."
                  : product.brand === "Kolhapur Craft"
                  ? "Vegetable-tanned leather moulds to your foot within 1 week of wear."
                  : product.brand === "Converse"
                  ? "Canvas builds fit roomy. If between sizes, choose the smaller size."
                  : "Fits true to standard Indian UK sizing."}
              </span>
            </div>

            {sizeError && (
              <p style={{ color: "var(--tag, #E0392B)", fontSize: "14px", marginTop: "8px" }}>
                Please select your UK size before adding to bag.
              </p>
            )}
          </fieldset>

          {/* Quantity & Buy CTAs */}
          <div className="buy-row">
            <div className="qty" aria-label="Quantity">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <output>{qty}</output>
              <button
                type="button"
                onClick={() => {
                  if (qty < currentStock && qty < 5) setQty((q) => q + 1);
                }}
                disabled={qty >= currentStock || qty >= 5}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => handleAdd(false)}
            >
              Add to bag
            </button>
            <button
              type="button"
              className="btn red buy-now"
              onClick={() => handleAdd(true)}
            >
              Buy now
            </button>
            <button
              type="button"
              className="wish-lg"
              aria-pressed={isSaved}
              onClick={() => toggleWish(product.slug)}
              aria-label="Save to wishlist"
            >
              <svg
                viewBox="0 0 24 24"
                fill={isSaved ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
              </svg>
            </button>
          </div>

          {/* Pincode Delivery Checker */}
          <div className="deliver">
            <label htmlFor="pin">Check estimated delivery</label>
            <form onSubmit={handlePincodeCheck}>
              <input
                id="pin"
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode"
              />
              <button className="btn ghost" type="submit">
                Check
              </button>
            </form>
            {pincodeStatus && (
              <p
                style={{
                  marginTop: "8px",
                  fontSize: "14px",
                  color: pincodeStatus.startsWith("Enter") ? "var(--tag)" : "var(--ok)",
                }}
              >
                {pincodeStatus}
              </p>
            )}
          </div>

          {/* Offer Banner */}
          <div className="offer">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--kraft-d)"
              strokeWidth="2"
            >
              <path d="M3 12V4h8l10 10-8 8L3 12Z" />
              <circle cx="7.5" cy="8.5" r="1.5" />
            </svg>
            <span>
              Use coupon code <code>XTREME10</code> at checkout for flat 10% off. Free delivery over ₹999.
            </span>
          </div>

          {/* Details Accordion */}
          <details open>
            <summary>About this pair</summary>
            <div className="d-body">
              <p style={{ marginTop: 0 }}>{product.desc}</p>
              <ul>
                {product.feats.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          </details>

          <details>
            <summary>Care instructions</summary>
            <div className="d-body">
              <p style={{ margin: 0 }}>{product.care}</p>
            </div>
          </details>

          <details>
            <summary>Delivery and exchange policy</summary>
            <div className="d-body">
              <p style={{ margin: 0 }}>
                Free delivery on orders over ₹999, otherwise ₹99. Cash on delivery available up to
                ₹5,000. Exchange for another size within 7 days if the pair is unworn and in its
                original box.
              </p>
            </div>
          </details>
        </div>
      </div>

      {/* Verified Reviews Section */}
      <ProductReviewsSection
        slug={product.slug}
        productName={product.name}
        brand={product.brand}
        rating={product.rating}
        reviewCount={product.reviews}
        availableSizes={productSizes}
      />

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <section className="wrap sec" aria-labelledby="recT" style={{ marginTop: "48px" }}>
          <div className="sec-head">
            <h2 id="recT">You might also like</h2>
          </div>
          <div className="grid">
            {recommendations.map((p) => {
              const saved = isWishlisted(p.slug);
              return (
                <article key={p.slug} className="card">
                  <Link href={`/p/${p.slug}`}>
                    <div className="card-stage">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getImageUrl(p.colors[0].imgs[0], 520)}
                        alt={p.name}
                        loading="lazy"
                      />
                    </div>
                    <div className="card-body">
                      <p className="card-brand">{p.brand}</p>
                      <h3>{p.name}</h3>
                      <p className="price">
                        <b>{formatINR(p.price)}</b>
                        {p.mrp > p.price && <s>{formatINR(p.mrp)}</s>}
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    className="wish"
                    aria-pressed={saved}
                    onClick={() => toggleWish(p.slug)}
                    aria-label={`Save ${p.name}`}
                  >
                    <svg viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
                      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
                    </svg>
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Mobile Sticky Add to Bag */}
      <div className="mobile-buy">
        <div>
          <b>{formatINR(product.price)}</b>
          <br />
          <small>{selectedSize ? `UK ${selectedSize}` : "Choose size"}</small>
        </div>
        <button type="button" className="btn" onClick={() => handleAdd(false)}>
          Add to bag
        </button>
      </div>
    </div>
  );
}

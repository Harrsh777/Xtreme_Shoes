"use client";

import React, { useState, useEffect } from "react";
import { ProductReview, getReviewsForProduct } from "@/data/mock-reviews";
import { getImageUrl } from "@/data/mock-products";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";

interface ProductReviewsSectionProps {
  slug: string;
  productName: string;
  brand: string;
  rating: number;
  reviewCount: number;
  availableSizes?: readonly number[];
}

export function ProductReviewsSection({
  slug,
  productName,
  brand,
  rating,
  reviewCount,
  availableSizes = [6, 7, 8, 9, 10, 11],
}: ProductReviewsSectionProps) {
  const { user } = useAuth();
  const { showToast } = useStore();

  const [reviews, setReviews] = useState<ProductReview[]>(() => {
    if (typeof window === "undefined") return getReviewsForProduct(slug, productName, brand);
    try {
      const stored = localStorage.getItem(`xs_rev_${slug}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // fallback
    }
    return getReviewsForProduct(slug, productName, brand);
  });

  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [modalRating, setModalRating] = useState(5);
  const [modalFit, setModalFit] = useState<"Runs small" | "True to size" | "Runs large">("True to size");
  const [modalSize, setModalSize] = useState<number>(availableSizes[0] || 9);
  const [modalTitle, setModalTitle] = useState("");
  const [modalBody, setModalBody] = useState("");
  const [modalAuthor, setModalAuthor] = useState(user?.fullName || "");
  const [modalCity, setModalCity] = useState("Kanpur");
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(`xs_rev_${slug}`, JSON.stringify(reviews));
  }, [reviews, slug]);

  const handleHelpfulClick = (id: string) => {
    if (upvotedIds.includes(id)) return;
    setUpvotedIds((prev) => [...prev, id]);
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
    showToast("Thank you for your feedback!");
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTitle.trim() || !modalBody.trim()) {
      alert("Please provide a title and your feedback.");
      return;
    }

    const newRev: ProductReview = {
      id: `rev-${Date.now()}`,
      slug,
      author: modalAuthor.trim() || "Customer",
      city: modalCity.trim() || "India",
      verified: true,
      rating: modalRating,
      date: new Date().toISOString().split("T")[0],
      title: modalTitle.trim(),
      body: modalBody.trim(),
      fit: modalFit,
      purchasedSize: modalSize,
      helpfulCount: 0,
    };

    setReviews((prev) => [newRev, ...prev]);
    setIsWriteModalOpen(false);
    setModalTitle("");
    setModalBody("");
    showToast("Review submitted! Thank you for sharing your experience.");
  };

  // Distribution calculation
  const totalReviews = reviews.length;
  const counts = {
    5: reviews.filter((r) => r.rating === 5).length,
    4: reviews.filter((r) => r.rating === 4).length,
    3: reviews.filter((r) => r.rating === 3).length,
    2: reviews.filter((r) => r.rating === 2).length,
    1: reviews.filter((r) => r.rating === 1).length,
  };

  const trueToSizePercent = Math.round(
    (reviews.filter((r) => r.fit === "True to size").length / (totalReviews || 1)) * 100
  );

  return (
    <section
      id="reviewsSection"
      style={{
        marginTop: "56px",
        paddingTop: "40px",
        borderTop: "2px solid var(--line)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "16px", marginBottom: "28px" }}>
        <div>
          <h2 className="display" style={{ fontSize: "36px", margin: "0 0 6px" }}>
            Customer Reviews ({reviewCount || totalReviews})
          </h2>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: "15px" }}>
            Real feedback from verified purchasers in India
          </p>
        </div>

        <button
          type="button"
          className="btn light"
          onClick={() => setIsWriteModalOpen(true)}
        >
          Write a Review
        </button>
      </div>

      {/* Ratings & Fit Breakdown Dashboard */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "24px",
          background: "var(--tissue)",
          padding: "28px",
          borderRadius: "20px",
          marginBottom: "36px",
          border: "1px solid var(--line)",
        }}
      >
        {/* Overall Score */}
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <p className="display" style={{ fontSize: "64px", margin: 0, lineHeight: 1, color: "var(--ink)" }}>
            {rating}
          </p>
          <div style={{ color: "var(--kraft-d)", fontSize: "20px", margin: "6px 0" }}>
            {"★".repeat(Math.floor(rating))}
            {rating % 1 >= 0.5 ? "½" : ""}
          </div>
          <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)" }}>
            Based on {reviewCount || totalReviews} verified ratings
          </p>
        </div>

        {/* Rating Bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", justifyContent: "center" }}>
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = counts[stars as keyof typeof counts];
            const pct = totalReviews ? Math.round((count / totalReviews) * 100) : stars === 5 ? 75 : 15;
            return (
              <div key={stars} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px" }}>
                <span style={{ width: "32px", textAlign: "right", fontWeight: 600 }}>{stars}★</span>
                <div style={{ flex: 1, height: "8px", background: "rgba(0,0,0,0.08)", borderRadius: "999px", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: "100%",
                      background: stars >= 4 ? "var(--ok)" : "var(--kraft)",
                      borderRadius: "999px",
                    }}
                  />
                </div>
                <span style={{ width: "32px", color: "var(--muted)" }}>{pct}%</span>
              </div>
            );
          })}
        </div>

        {/* Fit Barometer */}
        <div
          style={{
            background: "#fff",
            borderRadius: "14px",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", fontWeight: 700 }}>
            Fit Barometer
          </span>
          <p style={{ fontSize: "20px", fontWeight: 800, margin: "6px 0 4px", color: "var(--ink)" }}>
            {trueToSizePercent || 88}% say &quot;True to size&quot;
          </p>
          <p style={{ margin: 0, fontSize: "13px", color: "var(--muted)", lineHeight: 1.4 }}>
            We recommend ordering your standard Indian UK shoe size.
          </p>
          <a
            href="/size-guide"
            style={{
              display: "inline-block",
              marginTop: "8px",
              fontSize: "13px",
              color: "var(--kraft-d)",
              fontWeight: 600,
              textDecoration: "underline",
            }}
          >
            View full size chart & brand fit notes →
          </a>
        </div>
      </div>

      {/* Reviews List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {reviews.map((rev) => (
          <article
            key={rev.id}
            style={{
              background: "#fff",
              borderRadius: "16px",
              border: "1px solid var(--line)",
              padding: "24px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                  <b style={{ fontSize: "15px" }}>{rev.author}</b>
                  {rev.city && <span style={{ fontSize: "13px", color: "var(--muted)" }}>({rev.city})</span>}
                  {rev.verified && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "2px 8px",
                        borderRadius: "999px",
                        background: "rgba(31, 122, 77, 0.12)",
                        color: "var(--ok)",
                        fontSize: "11px",
                        fontWeight: 700,
                      }}
                    >
                      ✓ Verified Buyer
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <div style={{ color: "var(--kraft-d)", fontSize: "15px" }}>
                    {"★".repeat(rev.rating)}
                    {"☆".repeat(5 - rev.rating)}
                  </div>
                  <span style={{ fontSize: "12px", color: "var(--muted)" }}>{rev.date}</span>
                </div>
              </div>

              {/* Fit Badge */}
              <div
                style={{
                  padding: "4px 10px",
                  borderRadius: "8px",
                  background: "var(--tissue)",
                  fontSize: "12px",
                  color: "var(--ink)",
                }}
              >
                Fit: <b>{rev.fit}</b> • Purchased <b>UK {rev.purchasedSize}</b>
              </div>
            </div>

            <h4 style={{ margin: "0 0 8px", fontSize: "17px", color: "var(--ink)" }}>{rev.title}</h4>
            <p style={{ margin: "0 0 16px", fontSize: "15px", color: "var(--muted)", lineHeight: 1.6 }}>{rev.body}</p>

            {/* Customer Photos */}
            {rev.photos && rev.photos.length > 0 && (
              <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
                {rev.photos.map((pId) => (
                  <button
                    key={pId}
                    type="button"
                    onClick={() => setExpandedPhoto(getImageUrl(pId, 1200))}
                    style={{
                      width: "72px",
                      height: "72px",
                      borderRadius: "10px",
                      overflow: "hidden",
                      border: "1px solid var(--line)",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getImageUrl(pId, 180)}
                      alt="Customer review photo"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "var(--muted)" }}>
              <span>Was this review helpful?</span>
              <button
                type="button"
                className="linkbtn"
                onClick={() => handleHelpfulClick(rev.id)}
                style={{
                  fontWeight: 600,
                  color: upvotedIds.includes(rev.id) ? "var(--ok)" : "var(--ink)",
                }}
              >
                👍 Helpful ({rev.helpfulCount})
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Expanded Photo Lightbox */}
      {expandedPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setExpandedPhoto(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0,0,0,0.85)",
            display: "grid",
            placeItems: "center",
            padding: "20px",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={expandedPhoto}
            alt="Expanded customer photo"
            style={{
              maxWidth: "90vw",
              maxHeight: "85vh",
              borderRadius: "16px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
            }}
          />
        </div>
      )}

      {/* Write a Review Modal */}
      {isWriteModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "grid",
            placeItems: "center",
            padding: "16px",
          }}
        >
          <div className="scrim on" onClick={() => setIsWriteModalOpen(false)} aria-hidden="true" />
          <div
            style={{
              position: "relative",
              zIndex: 1001,
              background: "#fff",
              borderRadius: "20px",
              padding: "32px",
              maxWidth: "520px",
              width: "100%",
              boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontSize: "24px" }}>Review {productName}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIsWriteModalOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReviewSubmit}>
              {/* Star Rating Selector */}
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 700, marginBottom: "6px" }}>
                  Overall Rating
                </label>
                <div style={{ display: "flex", gap: "6px", fontSize: "28px", cursor: "pointer" }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setModalRating(star)}
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        color: star <= modalRating ? "var(--kraft-d)" : "var(--line)",
                        cursor: "pointer",
                      }}
                      aria-label={`${star} Stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              {/* Fit Feedback */}
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 700, marginBottom: "6px" }}>
                  How does it fit?
                </label>
                <div style={{ display: "flex", gap: "10px" }}>
                  {(["Runs small", "True to size", "Runs large"] as const).map((fit) => (
                    <button
                      key={fit}
                      type="button"
                      onClick={() => setModalFit(fit)}
                      style={{
                        flex: 1,
                        padding: "8px 12px",
                        borderRadius: "10px",
                        border: modalFit === fit ? "2px solid var(--ink)" : "1px solid var(--line)",
                        background: modalFit === fit ? "var(--tissue)" : "#fff",
                        fontWeight: modalFit === fit ? 700 : 500,
                        fontSize: "13px",
                        cursor: "pointer",
                      }}
                    >
                      {fit}
                    </button>
                  ))}
                </div>
              </div>

              {/* Purchased Size */}
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 700, marginBottom: "6px" }}>
                  Size Purchased (UK)
                </label>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {availableSizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className="size"
                      aria-pressed={modalSize === sz}
                      onClick={() => setModalSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Review Title */}
              <div className="field" style={{ marginBottom: "14px" }}>
                <label htmlFor="revTitle">Headline</label>
                <input
                  id="revTitle"
                  type="text"
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  placeholder="e.g. Incredibly comfortable daily shoe"
                  required
                />
              </div>

              {/* Review Body */}
              <div className="field" style={{ marginBottom: "14px" }}>
                <label htmlFor="revBody">Your Detailed Feedback</label>
                <textarea
                  id="revBody"
                  rows={4}
                  value={modalBody}
                  onChange={(e) => setModalBody(e.target.value)}
                  placeholder="Tell other shoppers about comfort, materials, cushioning, and fit..."
                  required
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                    fontSize: "14px",
                    fontFamily: "inherit",
                  }}
                />
              </div>

              {/* Author & City */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "20px" }}>
                <div className="field">
                  <label htmlFor="revName">Your Name</label>
                  <input
                    id="revName"
                    type="text"
                    value={modalAuthor}
                    onChange={(e) => setModalAuthor(e.target.value)}
                    placeholder="e.g. Rahul S."
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="revCity">City</label>
                  <input
                    id="revCity"
                    type="text"
                    value={modalCity}
                    onChange={(e) => setModalCity(e.target.value)}
                    placeholder="e.g. Kanpur"
                    required
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button type="submit" className="btn block">
                  Submit Verified Review
                </button>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => setIsWriteModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

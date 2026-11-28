"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/data/mock-products";

export default function ReturnsPage() {
  const { orders } = useStore();
  const [queryInput, setQueryInput] = useState("");
  const [searched, setSearched] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<(typeof orders)[0] | null>(null);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    const clean = queryInput.trim().toUpperCase();
    const found = orders.find(
      (o) =>
        o.no.toUpperCase() === clean ||
        o.addr.name.toLowerCase().includes(queryInput.toLowerCase()) ||
        o.addr.phone?.includes(queryInput)
    );
    setSelectedOrder(found || null);
  };

  return (
    <div className="wrap" style={{ paddingTop: "36px", paddingBottom: "80px", maxWidth: "980px" }}>
      {/* Breadcrumb */}
      <nav className="crumbs" aria-label="Breadcrumb" style={{ marginBottom: "20px" }}>
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Returns, Exchange & Refunds</span>
      </nav>

      {/* Hero Header */}
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <span
          style={{
            display: "inline-block",
            padding: "4px 12px",
            borderRadius: "999px",
            background: "rgba(31, 122, 77, 0.12)",
            color: "var(--ok)",
            fontSize: "12px",
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: "12px",
          }}
        >
          Zero Hassle Policy
        </span>
        <h1 className="display" style={{ fontSize: "clamp(36px, 6vw, 64px)", margin: "0 0 12px", lineHeight: 1 }}>
          7-Day Doorstep Returns & Exchange
        </h1>
        <p style={{ maxWidth: "620px", margin: "0 auto", fontSize: "16px", color: "var(--muted)", lineHeight: 1.6 }}>
          Wrong size? Not quite right? We arrange free doorstep pickup from your address across India and process exchanges or full refunds promptly.
        </p>
      </div>

      {/* Interactive Return & Refund Status Checker */}
      <section
        style={{
          background: "var(--tissue)",
          borderRadius: "24px",
          padding: "36px 28px",
          marginBottom: "48px",
          border: "1px solid var(--line)",
        }}
      >
        <h2 style={{ fontSize: "24px", margin: "0 0 8px" }}>Track Return Pickup & Refund Status</h2>
        <p style={{ margin: "0 0 20px", color: "var(--muted)", fontSize: "14px" }}>
          Enter your order number (e.g. <b>XS-2026-433580</b>) to check courier pickup and refund processing.
        </p>

        <form onSubmit={handleLookup} style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
          <input
            type="text"
            placeholder="Order number (e.g. XS-2026-433580) or mobile"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            style={{
              flex: "1 1 280px",
              padding: "12px 16px",
              borderRadius: "12px",
              border: "1px solid var(--line)",
              fontSize: "15px",
            }}
            required
          />
          <button type="submit" className="btn">
            Track Return / Refund
          </button>
        </form>

        {searched && selectedOrder ? (
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "24px",
              border: "1px solid var(--line)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
              <div>
                <b style={{ fontSize: "18px" }}>Order {selectedOrder.no}</b>
                <span style={{ fontSize: "13px", color: "var(--muted)", marginLeft: "8px" }}>
                  Delivering to: {selectedOrder.addr.name}, {selectedOrder.addr.city}
                </span>
              </div>
              <span
                style={{
                  padding: "4px 10px",
                  borderRadius: "999px",
                  background: "rgba(31, 122, 77, 0.12)",
                  color: "var(--ok)",
                  fontSize: "12px",
                  fontWeight: 700,
                }}
              >
                7-Day Exchange Eligible
              </span>
            </div>

            {/* Stepper */}
            <div style={{ margin: "24px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
                <div
                  style={{
                    position: "absolute",
                    top: "12px",
                    left: "20px",
                    right: "20px",
                    height: "3px",
                    background: "var(--line)",
                    zIndex: 0,
                  }}
                />
                {[
                  { step: "Return Requested", done: true, time: "Completed" },
                  { step: "Doorstep Pickup", done: true, time: "Delhivery Scheduled" },
                  { step: "Inspection at Hub", done: false, time: "Kanpur Central Hub" },
                  { step: "Refund / Exchange", done: false, time: "1–2 days post-pickup" },
                ].map((st, i) => (
                  <div key={st.step} style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
                    <div
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "50%",
                        background: st.done ? "var(--ok)" : "var(--paper)",
                        border: `2px solid ${st.done ? "var(--ok)" : "var(--line)"}`,
                        color: st.done ? "#fff" : "var(--muted)",
                        fontSize: "12px",
                        fontWeight: 700,
                        display: "grid",
                        placeItems: "center",
                        margin: "0 auto 6px",
                      }}
                    >
                      {i + 1}
                    </div>
                    <span style={{ fontSize: "12px", fontWeight: 700, display: "block" }}>{st.step}</span>
                    <small style={{ fontSize: "11px", color: "var(--muted)" }}>{st.time}</small>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--line)", paddingTop: "16px" }}>
              <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)" }}>
                Refund Amount: <b>{formatINR(selectedOrder.total)}</b> ({selectedOrder.pay.toUpperCase()})
              </p>
              <Link href="/account?tab=orders" className="linkbtn" style={{ fontSize: "14px" }}>
                Manage in My Account →
              </Link>
            </div>
          </div>
        ) : searched ? (
          <div style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid var(--line)", textAlign: "center" }}>
            <p style={{ color: "var(--muted)", margin: "0 0 12px" }}>
              No active return request found for &quot;{queryInput}&quot;. You can request a size exchange or return directly from your Account page.
            </p>
            <Link href="/account?tab=orders" className="btn sm">
              View Your Orders
            </Link>
          </div>
        ) : null}
      </section>

      {/* Policy & Refund Timelines Grid */}
      <section style={{ marginBottom: "56px" }}>
        <h2 style={{ fontSize: "28px", margin: "0 0 20px" }}>Refund Timelines by Payment Method</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid var(--line)" }}>
            <span style={{ fontSize: "24px" }}>⚡</span>
            <h3 style={{ margin: "10px 0 6px", fontSize: "18px" }}>UPI Payments</h3>
            <b style={{ color: "var(--ok)", fontSize: "14px" }}>24 to 48 Hours</b>
            <p style={{ margin: "8px 0 0", fontSize: "14px", color: "var(--muted)", lineHeight: 1.5 }}>
              Refund is reversed directly back to your original UPI VPA (Google Pay, PhonePe, Paytm) upon courier pickup scan.
            </p>
          </div>

          <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid var(--line)" }}>
            <span style={{ fontSize: "24px" }}>💳</span>
            <h3 style={{ margin: "10px 0 6px", fontSize: "18px" }}>Credit & Debit Cards</h3>
            <b style={{ color: "var(--ok)", fontSize: "14px" }}>3 to 5 Business Days</b>
            <p style={{ margin: "8px 0 0", fontSize: "14px", color: "var(--muted)", lineHeight: 1.5 }}>
              Credited directly to the issuing card statement. Bank ARN reference code sent via SMS.
            </p>
          </div>

          <div style={{ background: "#fff", borderRadius: "16px", padding: "24px", border: "1px solid var(--line)" }}>
            <span style={{ fontSize: "24px" }}>💵</span>
            <h3 style={{ margin: "10px 0 6px", fontSize: "18px" }}>Cash on Delivery (COD)</h3>
            <b style={{ color: "var(--ok)", fontSize: "14px" }}>Instant UPI or Bank Transfer</b>
            <p style={{ margin: "8px 0 0", fontSize: "14px", color: "var(--muted)", lineHeight: 1.5 }}>
              When booking return pickup, you provide your UPI ID or Bank Account IFSC. Transferred within 24 hours of pickup.
            </p>
          </div>
        </div>
      </section>

      {/* Conditions for 7-Day Exchange */}
      <section style={{ marginBottom: "56px" }}>
        <h2 style={{ fontSize: "28px", margin: "0 0 16px" }}>Return & Exchange Requirements</h2>
        <div style={{ background: "#fff", borderRadius: "16px", padding: "28px", border: "1px solid var(--line)" }}>
          <ul style={{ paddingLeft: "20px", margin: 0, fontSize: "15px", lineHeight: 1.8, color: "var(--ink)" }}>
            <li>
              <b>7-Day Window</b>: Requests must be placed within 7 calendar days of delivery.
            </li>
            <li>
              <b>Unworn Condition</b>: Shoes must be tried on indoors on carpet or clean tiles. Pairs with scuffed soles or street dirt cannot be accepted.
            </li>
            <li>
              <b>Original Packaging</b>: Brand box, tissue paper wrapping, tags, and spare laces must be included.
            </li>
            <li>
              <b>Simultaneous Exchange</b>: For size exchanges, the courier delivers your new size and collects the unworn pair in a single doorstep visit.
            </li>
          </ul>
        </div>
      </section>

      {/* Support Box */}
      <div
        style={{
          background: "var(--ink)",
          color: "#fff",
          borderRadius: "20px",
          padding: "32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
        }}
      >
        <div>
          <h3 className="display" style={{ fontSize: "32px", margin: "0 0 6px" }}>
            Need help with a pickup?
          </h3>
          <p style={{ margin: 0, color: "var(--tissue)", opacity: 0.85, fontSize: "15px" }}>
            Our Kanpur customer care team is available on WhatsApp and phone Monday through Saturday.
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <a
            href="https://wa.me/919876543210?text=Hi%20Xtreme%20Shoes,%20I%20need%20help%20with%20a%20return%20or%20exchange."
            target="_blank"
            rel="noopener noreferrer"
            className="btn light"
          >
            WhatsApp Support
          </a>
          <a href="tel:+919876543210" className="btn line">
            Call 98765 43210
          </a>
        </div>
      </div>
    </div>
  );
}

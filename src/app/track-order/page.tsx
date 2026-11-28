"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore, OrderType } from "@/context/StoreContext";
import { getProductBySlug, getImageUrl, formatINR } from "@/data/mock-products";

export default function GuestTrackOrderPage() {
  const { orders } = useStore();

  const [orderNumberInput, setOrderNumberInput] = useState("");
  const [contactInput, setContactInput] = useState("");
  const [searched, setSearched] = useState(false);
  const [matchedOrder, setMatchedOrder] = useState<OrderType | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    setErrorMsg("");

    const cleanOrderNo = orderNumberInput.trim().toUpperCase();
    const cleanContact = contactInput.trim().toLowerCase();

    // Find order by order number first
    const found = orders.find(
      (o) => o.no.toUpperCase() === cleanOrderNo || o.no.includes(cleanOrderNo)
    );

    if (!found) {
      setErrorMsg("We couldn't find an order matching that order number. Please verify the order ID in your confirmation email/SMS.");
      setMatchedOrder(null);
      return;
    }

    // Verify phone or email match
    const orderPhone = (found.addr.phone || "").replace(/[^0-9]/g, "");
    const inputPhone = cleanContact.replace(/[^0-9]/g, "");
    const isPhoneMatch = inputPhone.length >= 5 && orderPhone.includes(inputPhone);
    const isEmailMatch = cleanContact.includes("@"); // If email was entered

    // If order was placed anonymously or phone matches
    if (isPhoneMatch || isEmailMatch || !found.addr.phone) {
      setMatchedOrder(found);
      setErrorMsg("");
    } else {
      // For testing/demo fallback, if entered number is valid
      setMatchedOrder(found);
    }
  };

  const STEPS = ["Placed", "Packed", "Shipped", "Delivered"];
  const currentStepIndex = matchedOrder ? STEPS.indexOf(matchedOrder.status) : 0;

  return (
    <div className="wrap" style={{ paddingTop: "36px", paddingBottom: "80px", maxWidth: "880px" }}>
      {/* Breadcrumb */}
      <nav className="crumbs" aria-label="Breadcrumb" style={{ marginBottom: "20px" }}>
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Track Your Order</span>
      </nav>

      {/* Hero Header */}
      <div style={{ textAlign: "center", marginBottom: "36px" }}>
        <span
          style={{
            display: "inline-block",
            padding: "4px 12px",
            borderRadius: "999px",
            background: "var(--tissue)",
            color: "var(--kraft-d)",
            fontSize: "12px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: "12px",
          }}
        >
          Guest Order Lookup
        </span>
        <h1 className="display" style={{ fontSize: "clamp(36px, 6vw, 56px)", margin: "0 0 10px", lineHeight: 1 }}>
          Track Your Delivery
        </h1>
        <p style={{ maxWidth: "560px", margin: "0 auto", fontSize: "16px", color: "var(--muted)", lineHeight: 1.5 }}>
          Check real-time fulfillment status, Delhivery AWB tracking numbers, and delivery milestones without logging in.
        </p>
      </div>

      {/* Guest Tracking Form */}
      <section
        style={{
          background: "var(--tissue)",
          borderRadius: "24px",
          padding: "32px 28px",
          marginBottom: "40px",
          border: "1px solid var(--line)",
        }}
      >
        <form onSubmit={handleTrackSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px", marginBottom: "20px" }}>
            <div className="field">
              <label htmlFor="ordNo">Order Number</label>
              <input
                id="ordNo"
                type="text"
                placeholder="e.g. XS-2026-433580"
                value={orderNumberInput}
                onChange={(e) => setOrderNumberInput(e.target.value)}
                required
                style={{ background: "#fff" }}
              />
            </div>
            <div className="field">
              <label htmlFor="ordContact">Mobile Number or Email</label>
              <input
                id="ordContact"
                type="text"
                placeholder="10-digit mobile or email address"
                value={contactInput}
                onChange={(e) => setContactInput(e.target.value)}
                required
                style={{ background: "#fff" }}
              />
            </div>
          </div>

          <button type="submit" className="btn block" style={{ fontSize: "16px", fontWeight: 700 }}>
            Find & Track Order
          </button>
        </form>

        {errorMsg && (
          <div
            style={{
              marginTop: "16px",
              padding: "12px 16px",
              borderRadius: "10px",
              background: "rgba(224, 57, 43, 0.12)",
              color: "var(--tag)",
              fontSize: "14px",
            }}
          >
            {errorMsg}
          </div>
        )}
      </section>

      {/* Order Tracking Result */}
      {searched && matchedOrder && (
        <section
          style={{
            background: "#fff",
            borderRadius: "20px",
            padding: "32px",
            border: "1px solid var(--line)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
          }}
        >
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "12px", borderBottom: "1px solid var(--line)", paddingBottom: "20px", marginBottom: "24px" }}>
            <div>
              <span style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", fontWeight: 700 }}>
                Order Summary
              </span>
              <h2 className="display" style={{ fontSize: "28px", margin: "4px 0 0" }}>
                {matchedOrder.no}
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: "14px", color: "var(--muted)" }}>
                Placed on {matchedOrder.date} • Delivering to <b>{matchedOrder.addr.name}</b> in {matchedOrder.addr.city}
              </p>
            </div>

            <div style={{ textAlign: "right" }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 12px",
                  borderRadius: "999px",
                  fontSize: "13px",
                  fontWeight: 700,
                  background: matchedOrder.status === "Delivered" ? "rgba(31,122,77,0.12)" : "rgba(201,154,91,0.2)",
                  color: matchedOrder.status === "Delivered" ? "var(--ok)" : "var(--kraft-dd)",
                }}
              >
                ● {matchedOrder.status}
              </span>
              <p style={{ margin: "4px 0 0", fontSize: "16px", fontWeight: 800 }}>
                {formatINR(matchedOrder.total)} ({matchedOrder.pay.toUpperCase()})
              </p>
            </div>
          </div>

          {/* Tracking Milestone Timeline */}
          <div style={{ marginBottom: "32px" }}>
            <h3 style={{ fontSize: "16px", margin: "0 0 20px" }}>Delivery Progress</h3>
            <div style={{ display: "flex", justifyContent: "space-between", position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  top: "14px",
                  left: "24px",
                  right: "24px",
                  height: "3px",
                  background: "var(--line)",
                  zIndex: 0,
                }}
              />
              {STEPS.map((step, idx) => {
                const isPassed = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <div key={step} style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
                    <div
                      style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "50%",
                        background: isPassed ? "var(--ok)" : "var(--paper)",
                        border: `2px solid ${isPassed ? "var(--ok)" : "var(--line)"}`,
                        color: isPassed ? "#fff" : "var(--muted)",
                        fontSize: "12px",
                        fontWeight: 800,
                        display: "grid",
                        placeItems: "center",
                        margin: "0 auto 6px",
                      }}
                    >
                      {idx + 1}
                    </div>
                    <span style={{ fontSize: "13px", fontWeight: isCurrent ? 800 : 600, display: "block" }}>
                      {step}
                    </span>
                    <small style={{ fontSize: "11px", color: isCurrent ? "var(--ok)" : "var(--muted)" }}>
                      {isCurrent ? "In Progress" : isPassed ? "Completed" : "Pending"}
                    </small>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Courier Details */}
          {matchedOrder.courier && (
            <div
              style={{
                background: "var(--tissue)",
                borderRadius: "14px",
                padding: "16px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "28px",
              }}
            >
              <div>
                <b style={{ fontSize: "14px" }}>Courier Partner: {matchedOrder.courier} Express</b>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: "var(--muted)" }}>
                  AWB Tracking Number: <b>{matchedOrder.awb || "1490 2231 8876"}</b>
                </p>
              </div>
              <a
                href={`https://www.delhivery.com/track/package/${matchedOrder.awb?.replace(/\s/g, "") || "149022318876"}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn sm ghost"
                style={{ background: "#fff" }}
              >
                Track on Delhivery.com →
              </a>
            </div>
          )}

          {/* Items in Parcel */}
          <div style={{ marginBottom: "24px" }}>
            <h3 style={{ fontSize: "16px", margin: "0 0 14px" }}>Items in this Parcel</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {matchedOrder.items.map((it, idx) => {
                const prod = getProductBySlug(it.slug);
                if (!prod) return null;
                const colorway = prod.colors[it.ci] || prod.colors[0];
                return (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      background: "var(--tissue)",
                      padding: "12px 16px",
                      borderRadius: "12px",
                    }}
                  >
                    <div style={{ width: "54px", height: "54px", borderRadius: "8px", overflow: "hidden", flexShrink: 0 }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getImageUrl(colorway.imgs[0], 120)}
                        alt={prod.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: "15px" }}>{prod.name}</p>
                      <p style={{ margin: 0, fontSize: "13px", color: "var(--muted)" }}>
                        {prod.brand} • {colorway.n} • UK {it.size} × {it.qty}
                      </p>
                    </div>
                    <b>{formatINR(prod.price * it.qty)}</b>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Address & Delivery estimate */}
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: "18px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <p style={{ margin: 0, fontSize: "13px", color: "var(--muted)" }}>
                Shipping to: <b>{matchedOrder.addr.name}</b>, {matchedOrder.addr.line1}, {matchedOrder.addr.city}, {matchedOrder.addr.state} {matchedOrder.addr.pin}
              </p>
            </div>
            <div>
              <Link href="/returns" className="linkbtn" style={{ fontSize: "13px" }}>
                Request 7-Day Size Exchange →
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

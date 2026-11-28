"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import {
  getProductBySlug,
  getImageUrl,
  formatINR,
  INDIAN_STATES,
  SIZES,
} from "@/data/mock-products";

type AccountTab = "overview" | "orders" | "wishlist" | "addresses" | "profile";

function AccountContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as AccountTab) || "overview";

  const { user, signup, logout } = useAuth();
  const {
    orders,
    wish,
    addresses,
    toggleWish,
    addToCart,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);

  // Sign in form state (if user is not signed in)
  const [siName, setSiName] = useState("");
  const [siEmail, setSiEmail] = useState("");
  const [siPhone, setSiPhone] = useState("");
  const [siError, setSiError] = useState("");
  const [siLoading, setSiLoading] = useState(false);

  // Address modal / form state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrName, setAddrName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrLine2, setAddrLine2] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrPincode, setAddrPincode] = useState("");
  const [addrState, setAddrState] = useState("Uttar Pradesh");
  const [addrDef, setAddrDef] = useState(false);

  // Size exchange modal state
  const [exchangeOrderNo, setExchangeOrderNo] = useState<string | null>(null);
  const [exchangeReason, setExchangeReason] = useState("Too small");
  const [newSizeSelected, setNewSizeSelected] = useState<number>(9);

  // Invoice modal state
  const [invoiceOrderNo, setInvoiceOrderNo] = useState<string | null>(null);

  // Sign In / Sign Up handler
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siName.trim() || !siEmail.trim() || !siPhone.trim()) {
      setSiError("Please fill in your name, email, and mobile number.");
      return;
    }
    setSiLoading(true);
    setSiError("");
    try {
      await signup(siName.trim(), siEmail.trim(), siPhone.trim());
      showToast(`Welcome back, ${siName.trim()}!`);
    } catch {
      setSiError("Failed to sign in. Please try again.");
    } finally {
      setSiLoading(false);
    }
  };

  // If unauthenticated, render the sign in / registration view
  if (!user) {
    return (
      <section className="wrap signin" style={{ padding: "64px 20px" }}>
        <div className="signin-card" style={{ maxWidth: "480px", margin: "0 auto" }}>
          <h1 className="display" style={{ fontSize: "40px", margin: "0 0 12px" }}>
            Customer Sign In
          </h1>
          <p style={{ color: "var(--muted)", margin: "0 0 24px", lineHeight: 1.5 }}>
            Access your orders, track deliveries, save pairs to your wishlist, and check out faster.
            Enter your details below to continue.
          </p>

          <form onSubmit={handleSignIn} noValidate>
            {siError && (
              <div
                style={{
                  background: "rgba(224, 57, 43, 0.15)",
                  color: "var(--tag)",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  marginBottom: "16px",
                }}
              >
                {siError}
              </div>
            )}

            <div className="field" style={{ marginBottom: "14px" }}>
              <label htmlFor="siName">Full Name</label>
              <input
                id="siName"
                type="text"
                placeholder="Rahul Sharma"
                value={siName}
                onChange={(e) => setSiName(e.target.value)}
                required
              />
            </div>

            <div className="field" style={{ marginBottom: "14px" }}>
              <label htmlFor="siEmail">Email Address</label>
              <input
                id="siEmail"
                type="email"
                placeholder="you@email.com"
                value={siEmail}
                onChange={(e) => setSiEmail(e.target.value)}
                required
              />
            </div>

            <div className="field" style={{ marginBottom: "20px" }}>
              <label htmlFor="siPhone">Mobile Number</label>
              <input
                id="siPhone"
                type="tel"
                maxLength={10}
                placeholder="98765 43210"
                value={siPhone}
                onChange={(e) => setSiPhone(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={siLoading}
              className="btn block"
              style={{ fontSize: "16px", fontWeight: 700 }}
            >
              {siLoading ? "Signing In..." : "Sign In & Access Account"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const initials = user.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  const totalSavedMrp = orders.reduce((acc, ord) => {
    return (
      acc +
      ord.items.reduce((sum, item) => {
        const p = getProductBySlug(item.slug);
        return sum + (p ? Math.max(0, p.mrp - p.price) * item.qty : 0);
      }, 0)
    );
  }, 0);

  const activeOrder = orders.find((o) => o.status !== "Delivered");

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrName || !addrLine1 || !addrCity || !addrPincode) {
      alert("Please fill in all required address fields.");
      return;
    }

    addAddress({
      label: addrLabel,
      name: addrName,
      phone: addrPhone || user.phone,
      line1: addrLine1,
      line2: addrLine2,
      city: addrCity,
      state: addrState,
      pin: addrPincode,
      def: addrDef,
    });

    setShowAddAddress(false);
    setAddrName("");
    setAddrLine1("");
    setAddrLine2("");
    setAddrCity("");
    setAddrPincode("");
  };

  const handleExchangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Exchange request submitted for ${exchangeOrderNo}. Pickup arranged for UK ${newSizeSelected}.`);
    setExchangeOrderNo(null);
  };

  return (
    <section className="wrap acct" style={{ paddingTop: "32px", paddingBottom: "80px" }}>
      {/* Account Header */}
      <div className="acct-head">
        <div className="avatar" aria-hidden="true">
          {initials || "XS"}
        </div>
        <div>
          <h1 className="display" style={{ fontSize: "36px", margin: "0 0 4px", lineHeight: 1 }}>
            Hi, {user.fullName.split(" ")[0]}
          </h1>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: "14px" }}>
            {user.email} • {user.phone || "Verified Mobile"}
            <br />
            Member since {new Date().getFullYear()}
          </p>
        </div>
        <button
          type="button"
          className="btn ghost"
          onClick={() => {
            logout();
            showToast("You have been signed out");
          }}
          style={{ marginLeft: "auto" }}
        >
          Sign out
        </button>
      </div>

      {/* Account Body Grid */}
      <div className="acct-grid">
        {/* Left Navigation Tabs */}
        <nav className="acct-nav" aria-label="Account sections">
          {[
            { id: "overview", label: "Overview" },
            { id: "orders", label: "Orders", count: orders.length },
            { id: "wishlist", label: "Wishlist", count: wish.length },
            { id: "addresses", label: "Addresses", count: addresses.length },
            { id: "profile", label: "Profile" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={activeTab === tab.id ? "active" : ""}
              aria-current={activeTab === tab.id ? "page" : undefined}
              onClick={() => setActiveTab(tab.id as AccountTab)}
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "left",
                padding: "12px 16px",
                borderRadius: "10px",
                border: "none",
                background: activeTab === tab.id ? "var(--tissue)" : "transparent",
                fontWeight: activeTab === tab.id ? 700 : 500,
                color: "var(--ink)",
              }}
            >
              <span>{tab.label}</span>
              {tab.count != null && (
                <span
                  style={{
                    background: activeTab === tab.id ? "var(--ink)" : "var(--tissue)",
                    color: activeTab === tab.id ? "#fff" : "var(--muted)",
                    fontSize: "11px",
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: "999px",
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Right Main Tab Content */}
        <div className="acct-main">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div>
              <div className="ov-facts" style={{ marginBottom: "24px" }}>
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  style={{ textAlign: "left", background: "none", border: "none" }}
                >
                  <b>{orders.length}</b>
                  <span>orders placed</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("wishlist")}
                  style={{ textAlign: "left", background: "none", border: "none" }}
                >
                  <b>{wish.length}</b>
                  <span>pairs in wishlist</span>
                </button>
                <div>
                  <b>{formatINR(totalSavedMrp)}</b>
                  <span>saved on MRP so far</span>
                </div>
              </div>

              {/* Active delivery panel */}
              {activeOrder ? (
                <div className="panel" style={{ marginBottom: "24px" }}>
                  <div className="panel-head">
                    <h2>On its way</h2>
                    <span className="chip-st st-shipped">{activeOrder.status}</span>
                  </div>
                  <p className="muted" style={{ margin: "0 0 16px" }}>
                    Order <b>{activeOrder.no}</b>, placed on {activeOrder.date}.{" "}
                    {activeOrder.courier && `Via ${activeOrder.courier} (AWB: ${activeOrder.awb})`}
                  </p>
                  <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
                    {activeOrder.items.map((it, idx) => {
                      const prod = getProductBySlug(it.slug);
                      if (!prod) return null;
                      return (
                        <Link
                          key={idx}
                          href={`/p/${prod.slug}`}
                          className="o-item"
                          style={{ display: "flex", gap: "12px", alignItems: "center" }}
                        >
                          <span className="o-img" style={{ width: "60px", height: "60px", borderRadius: "8px", overflow: "hidden" }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={getImageUrl(prod.colors[it.ci]?.imgs[0] || prod.colors[0].imgs[0], 120)}
                              alt={prod.name}
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                          </span>
                          <span>
                            <b>{prod.name}</b>
                            <br />
                            <small>
                              {prod.brand}, UK {it.size} × {it.qty}
                            </small>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() => setActiveTab("orders")}
                  >
                    View order status
                  </button>
                </div>
              ) : (
                <div className="panel" style={{ marginBottom: "24px", textAlign: "center", padding: "32px 20px" }}>
                  <h2>No orders currently on the way</h2>
                  <p className="muted">When you place an order, live tracking steps will appear here.</p>
                  <Link href="/#shelf" className="btn sm">
                    Browse shelves
                  </Link>
                </div>
              )}

              {/* Wishlist Preview Panel */}
              <div className="panel" style={{ marginBottom: "24px" }}>
                <div className="panel-head">
                  <h2>Your Wishlist</h2>
                  <button
                    type="button"
                    className="linkbtn"
                    onClick={() => setActiveTab("wishlist")}
                  >
                    See all ({wish.length})
                  </button>
                </div>
                {wish.length > 0 ? (
                  <div className="mini-row">
                    {wish.slice(0, 4).map((slug) => {
                      const prod = getProductBySlug(slug);
                      if (!prod) return null;
                      return (
                        <Link
                          key={slug}
                          href={`/p/${prod.slug}`}
                          className="mini-card"
                        >
                          <span className="o-img">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={getImageUrl(prod.colors[0].imgs[0], 300)}
                              alt={prod.name}
                            />
                          </span>
                          <b>{prod.name}</b>
                          <small>{formatINR(prod.price)}</small>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <p className="muted">Tap the heart on any pair to save it here.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ORDERS */}
          {activeTab === "orders" && (
            <div>
              <div className="tab-head" style={{ marginBottom: "20px" }}>
                <h2 style={{ fontSize: "28px", margin: 0 }}>My Orders</h2>
              </div>

              {orders.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                  {orders.map((o) => {
                    const isDelivered = o.status === "Delivered";
                    return (
                      <article
                        key={o.no}
                        className="order"
                        style={{
                          background: "#fff",
                          borderRadius: "16px",
                          border: "1px solid var(--line)",
                          padding: "24px",
                        }}
                      >
                        <div className="order-top" style={{ marginBottom: "16px" }}>
                          <div>
                            <b style={{ fontSize: "16px" }}>{o.no}</b>
                            <small>Placed {o.date}</small>
                          </div>
                          <div>
                            <small>Total</small>
                            <b>{formatINR(o.total)}</b>
                          </div>
                          <div>
                            <small>Payment</small>
                            <b style={{ textTransform: "uppercase" }}>{o.pay}</b>
                          </div>
                          <span
                            className={`chip-st st-${o.status.toLowerCase()}`}
                            style={{
                              padding: "4px 10px",
                              borderRadius: "999px",
                              fontSize: "12px",
                              fontWeight: 700,
                              background: o.status === "Delivered" ? "rgba(31,122,77,0.15)" : "var(--tissue)",
                              color: o.status === "Delivered" ? "var(--ok)" : "var(--ink)",
                            }}
                          >
                            {o.status}
                          </span>
                        </div>

                        {/* Order items */}
                        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "16px" }}>
                          {o.items.map((it, idx) => {
                            const prod = getProductBySlug(it.slug);
                            if (!prod) return null;
                            const colorway = prod.colors[it.ci] || prod.colors[0];
                            return (
                              <div
                                key={idx}
                                style={{
                                  display: "flex",
                                  gap: "12px",
                                  alignItems: "center",
                                  background: "var(--tissue)",
                                  padding: "8px 12px",
                                  borderRadius: "12px",
                                }}
                              >
                                <div style={{ width: "48px", height: "48px", borderRadius: "6px", overflow: "hidden" }}>
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={getImageUrl(colorway.imgs[0], 100)}
                                    alt={prod.name}
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                  />
                                </div>
                                <div>
                                  <p style={{ margin: 0, fontWeight: 700, fontSize: "13px" }}>
                                    {prod.name}
                                  </p>
                                  <p style={{ margin: 0, fontSize: "12px", color: "var(--muted)" }}>
                                    {colorway.n} • UK {it.size} × {it.qty}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Address snapshot */}
                        <p style={{ fontSize: "13px", color: "var(--muted)", margin: "0 0 16px" }}>
                          Delivering to: {o.addr.name}, {o.addr.line1}, {o.addr.city}, {o.addr.state} {o.addr.pin}
                        </p>

                        {/* Action buttons */}
                        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => setInvoiceOrderNo(o.no)}
                          >
                            GST Invoice
                          </button>

                          {isDelivered && (
                            <button
                              type="button"
                              className="btn light sm"
                              onClick={() => setExchangeOrderNo(o.no)}
                            >
                              7-Day Size Exchange
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => {
                              o.items.forEach((it) => addToCart(it.slug, it.ci, it.size, 1));
                            }}
                          >
                            Buy Again
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "48px 20px" }}>
                  <p style={{ fontSize: "18px", color: "var(--muted)", margin: "0 0 16px" }}>
                    No orders placed yet.
                  </p>
                  <Link href="/#shelf" className="btn">
                    Start Shopping
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: WISHLIST */}
          {activeTab === "wishlist" && (
            <div>
              <div className="tab-head" style={{ marginBottom: "20px" }}>
                <h2 style={{ fontSize: "28px", margin: 0 }}>My Wishlist ({wish.length})</h2>
              </div>

              {wish.length > 0 ? (
                <div className="grid">
                  {wish.map((slug) => {
                    const prod = getProductBySlug(slug);
                    if (!prod) return null;
                    return (
                      <article key={slug} className="card">
                        <Link href={`/p/${prod.slug}`}>
                          <div className="card-stage">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={getImageUrl(prod.colors[0].imgs[0], 520)}
                              alt={prod.name}
                            />
                          </div>
                          <div className="card-body">
                            <p className="card-brand">{prod.brand}</p>
                            <h3>{prod.name}</h3>
                            <p className="price">
                              <b>{formatINR(prod.price)}</b>
                              {prod.mrp > prod.price && <s>{formatINR(prod.mrp)}</s>}
                            </p>
                          </div>
                        </Link>
                        <div style={{ padding: "0 16px 16px", display: "flex", gap: "8px" }}>
                          <button
                            type="button"
                            className="btn sm block"
                            onClick={() => {
                              addToCart(prod.slug, 0, 9, 1);
                              toggleWish(prod.slug);
                            }}
                          >
                            Move to Bag (UK 9)
                          </button>
                          <button
                            type="button"
                            className="btn ghost sm"
                            onClick={() => toggleWish(prod.slug)}
                            aria-label="Remove from wishlist"
                          >
                            Remove
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "48px 20px" }}>
                  <p style={{ fontSize: "18px", color: "var(--muted)", margin: "0 0 16px" }}>
                    Your wishlist is empty.
                  </p>
                  <Link href="/#shelf" className="btn">
                    Explore Sneakers & Formals
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ADDRESSES */}
          {activeTab === "addresses" && (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <h2 style={{ fontSize: "28px", margin: 0 }}>Saved Addresses</h2>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => setShowAddAddress(true)}
                >
                  + Add New Address
                </button>
              </div>

              {/* Add Address Form Modal */}
              {showAddAddress && (
                <div
                  style={{
                    background: "var(--tissue)",
                    borderRadius: "16px",
                    padding: "24px",
                    marginBottom: "24px",
                    border: "1px solid var(--line)",
                  }}
                >
                  <h3 style={{ margin: "0 0 16px" }}>Add New Delivery Address</h3>
                  <form onSubmit={handleSaveAddress}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                      <div className="field">
                        <label>Label</label>
                        <select
                          value={addrLabel}
                          onChange={(e) => setAddrLabel(e.target.value)}
                        >
                          <option value="Home">Home</option>
                          <option value="Work">Work</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="field">
                        <label>Full Name</label>
                        <input
                          type="text"
                          value={addrName}
                          onChange={(e) => setAddrName(e.target.value)}
                          placeholder="Recipient name"
                          required
                        />
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                      <div className="field">
                        <label>Mobile Number</label>
                        <input
                          type="tel"
                          value={addrPhone}
                          onChange={(e) => setAddrPhone(e.target.value)}
                          placeholder="10-digit number"
                        />
                      </div>
                      <div className="field">
                        <label>House / Flat / Building</label>
                        <input
                          type="text"
                          value={addrLine1}
                          onChange={(e) => setAddrLine1(e.target.value)}
                          placeholder="e.g. Flat 301, Tower 2"
                          required
                        />
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                      <div className="field">
                        <label>City</label>
                        <input
                          type="text"
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          placeholder="City"
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Pincode</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={addrPincode}
                          onChange={(e) => setAddrPincode(e.target.value)}
                          placeholder="6 digits"
                          required
                        />
                      </div>
                      <div className="field">
                        <label>State</label>
                        <select
                          value={addrState}
                          onChange={(e) => setAddrState(e.target.value)}
                        >
                          {INDIAN_STATES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "8px", margin: "16px 0" }}>
                      <input
                        type="checkbox"
                        id="addrDef"
                        checked={addrDef}
                        onChange={(e) => setAddrDef(e.target.checked)}
                      />
                      <label htmlFor="addrDef" style={{ fontSize: "14px" }}>
                        Make this my default shipping address
                      </label>
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button type="submit" className="btn sm">
                        Save Address
                      </button>
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => setShowAddAddress(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Address list */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    style={{
                      background: "#fff",
                      borderRadius: "16px",
                      border: addr.def ? "2px solid var(--ink)" : "1px solid var(--line)",
                      padding: "20px",
                      position: "relative",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          background: "var(--tissue)",
                        }}
                      >
                        {addr.label}
                      </span>
                      {addr.def && (
                        <span style={{ fontSize: "12px", color: "var(--ok)", fontWeight: 700 }}>
                          ✓ Default
                        </span>
                      )}
                    </div>
                    <p style={{ margin: "0 0 4px", fontWeight: 700 }}>{addr.name}</p>
                    <p style={{ margin: "0 0 12px", fontSize: "14px", color: "var(--muted)", lineHeight: 1.4 }}>
                      {addr.line1}
                      {addr.line2 ? `, ${addr.line2}` : ""}
                      <br />
                      {addr.city}, {addr.state} {addr.pin}
                      <br />
                      Phone: {addr.phone}
                    </p>
                    <div style={{ display: "flex", gap: "12px" }}>
                      {!addr.def && (
                        <button
                          type="button"
                          className="linkbtn"
                          onClick={() => setDefaultAddress(addr.id)}
                          style={{ fontSize: "13px" }}
                        >
                          Set as Default
                        </button>
                      )}
                      <button
                        type="button"
                        className="linkbtn"
                        onClick={() => deleteAddress(addr.id)}
                        style={{ fontSize: "13px", color: "var(--tag)" }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: PROFILE */}
          {activeTab === "profile" && (
            <div style={{ maxWidth: "500px" }}>
              <h2 style={{ fontSize: "28px", margin: "0 0 20px" }}>Personal Profile</h2>
              <div
                style={{
                  background: "#fff",
                  borderRadius: "16px",
                  border: "1px solid var(--line)",
                  padding: "24px",
                }}
              >
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                    Full Name
                  </label>
                  <p style={{ margin: "4px 0 0", fontSize: "16px", fontWeight: 600 }}>{user.fullName}</p>
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                    Email Address
                  </label>
                  <p style={{ margin: "4px 0 0", fontSize: "16px", fontWeight: 600 }}>{user.email}</p>
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                    Mobile Number
                  </label>
                  <p style={{ margin: "4px 0 0", fontSize: "16px", fontWeight: 600 }}>{user.phone || "Not set"}</p>
                </div>
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>
                    Account Tier
                  </label>
                  <p style={{ margin: "4px 0 0", fontSize: "16px", fontWeight: 600, color: "var(--kraft-d)" }}>
                    Verified Xtreme VIP Member
                  </p>
                </div>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => alert("Your account details are synchronized with our secure database.")}
                >
                  Edit Profile
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 7-Day Size Exchange Modal */}
      {exchangeOrderNo && (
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
          <div className="scrim on" onClick={() => setExchangeOrderNo(null)} aria-hidden="true" />
          <div
            style={{
              position: "relative",
              zIndex: 1001,
              background: "#fff",
              borderRadius: "20px",
              padding: "32px",
              maxWidth: "480px",
              width: "100%",
              boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
            }}
          >
            <h2 style={{ margin: "0 0 8px", fontSize: "24px" }}>
              7-Day Doorstep Size Exchange
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "14px", margin: "0 0 20px" }}>
              Order {exchangeOrderNo}. Our courier will deliver your replacement size and pick up the unworn pair simultaneously.
            </p>

            <form onSubmit={handleExchangeSubmit}>
              <div className="field" style={{ marginBottom: "16px" }}>
                <label>Reason for exchange</label>
                <select
                  value={exchangeReason}
                  onChange={(e) => setExchangeReason(e.target.value)}
                >
                  <option value="Too small">Too small / Tight fitting</option>
                  <option value="Too large">Too large / Loose fitting</option>
                  <option value="Wrong size delivered">Wrong size delivered</option>
                </select>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 600, marginBottom: "8px" }}>
                  Choose replacement size (UK)
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  {SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className="size"
                      aria-pressed={newSizeSelected === sz}
                      onClick={() => setNewSizeSelected(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <button type="submit" className="btn block">
                  Confirm Doorstep Exchange
                </button>
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => setExchangeOrderNo(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* GST Invoice Modal */}
      {invoiceOrderNo && (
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
          <div className="scrim on" onClick={() => setInvoiceOrderNo(null)} aria-hidden="true" />
          <div
            style={{
              position: "relative",
              zIndex: 1001,
              background: "#fff",
              borderRadius: "20px",
              padding: "32px",
              maxWidth: "540px",
              width: "100%",
              boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "16px" }}>
              <h2 style={{ margin: 0, fontSize: "24px" }}>GST Tax Invoice</h2>
              <span style={{ fontSize: "13px", color: "var(--muted)" }}>GSTIN: 09AAFCX1234F1Z5</span>
            </div>

            <p style={{ margin: "0 0 16px", fontSize: "14px", color: "var(--muted)" }}>
              Order No: <b>{invoiceOrderNo}</b> • Kanpur, Uttar Pradesh
            </p>

            <div style={{ background: "var(--tissue)", borderRadius: "12px", padding: "16px", marginBottom: "20px", fontSize: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <span>Billed To:</span>
                <b>{user.fullName}</b>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <span>Email & Phone:</span>
                <span>{user.email}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>CGST (9%) + SGST (9%):</span>
                <span>Included in price</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                type="button"
                className="btn block"
                onClick={() => {
                  window.print();
                }}
              >
                Print / Save PDF
              </button>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setInvoiceOrderNo(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap" style={{ padding: "64px 20px", textAlign: "center" }}>
          Loading account...
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}

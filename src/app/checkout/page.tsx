"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getProductBySlug,
  getImageUrl,
  formatINR,
  INDIAN_STATES,
} from "@/data/mock-products";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    cartTotals,
    applyCoupon,
    removeCoupon,
    coupon,
    addresses,
    placeOrder,
  } = useStore();
  const { user } = useAuth();

  const defaultAddr = addresses.find((a) => a.def) || addresses[0];

  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [name, setName] = useState(defaultAddr?.name || user?.fullName || "");
  const [line1, setLine1] = useState(defaultAddr?.line1 || "");
  const [line2, setLine2] = useState(defaultAddr?.line2 || "");
  const [city, setCity] = useState(defaultAddr?.city || "");
  const [pincode, setPincode] = useState(defaultAddr?.pin || "");
  const [state, setState] = useState(defaultAddr?.state || "Uttar Pradesh");
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "cod">("upi");

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (cart.length === 0) {
    return (
      <div className="wrap notfound" style={{ padding: "80px 20px", textAlign: "center" }}>
        <h1 className="display" style={{ fontSize: "clamp(56px,8vw,110px)", margin: "0 0 16px" }}>
          Your bag is empty
        </h1>
        <p style={{ fontSize: "18px", color: "var(--muted)", margin: "0 0 32px" }}>
          Add a pair from our shelves to check out.
        </p>
        <Link href="/" className="btn">
          Browse shoes
        </Link>
      </div>
    );
  }

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!email || !email.includes("@")) {
      errs.email = "Enter a valid email address.";
    }
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    if (cleanPhone.length < 10) {
      errs.phone = "Enter a 10-digit mobile number.";
    }
    if (!name || name.trim().length < 2) {
      errs.name = "Enter the recipient's full name.";
    }
    if (!line1 || line1.trim().length < 4) {
      errs.line1 = "Enter your house, flat, or building.";
    }
    if (!city || city.trim().length < 2) {
      errs.city = "Enter your city.";
    }
    if (!/^[1-9]\d{5}$/.test(pincode.trim())) {
      errs.pincode = "Enter a valid 6-digit pincode.";
    }
    if (!state) {
      errs.state = "Select your state.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput.trim());
    if (!res.success) {
      setCouponError(res.msg);
    } else {
      setCouponError("");
      setCouponInput("");
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setSubmitting(true);

    const res = await placeOrder({
      addr: {
        name: name.trim(),
        phone: phone.trim(),
        line1: line1.trim(),
        line2: line2.trim(),
        city: city.trim(),
        state,
        pin: pincode.trim(),
      },
      pay: paymentMethod,
    });

    setSubmitting(false);

    if (res.success && res.orderNumber) {
      router.push(`/order/${res.orderNumber}`);
    }
  };

  const handleUseSavedAddress = (addr: (typeof addresses)[0]) => {
    setName(addr.name);
    setPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2 || "");
    setCity(addr.city);
    setPincode(addr.pin);
    setState(addr.state);
  };

  return (
    <section className="wrap co" style={{ paddingTop: "24px", paddingBottom: "64px" }}>
      <h1 className="display" style={{ fontSize: "42px", margin: "0 0 24px" }}>
        Checkout
      </h1>

      <div className="co-grid">
        <form onSubmit={handleSubmitOrder} noValidate id="coForm">
          {/* Step 1: Contact */}
          <div className="co-sec">
            <h2>
              <span className="step">1</span>Contact Information
            </h2>
            <div className="fields">
              <div className={`field ${errors.email ? "invalid" : ""}`}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                />
                {errors.email && <p className="field-err">{errors.email}</p>}
              </div>

              <div className={`field ${errors.phone ? "invalid" : ""}`}>
                <label htmlFor="phone">Mobile number</label>
                <div className="pre">
                  <span>+91</span>
                  <input
                    id="phone"
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                    required
                  />
                </div>
                {errors.phone && <p className="field-err">{errors.phone}</p>}
              </div>
            </div>
            <p style={{ fontSize: "13px", color: "var(--muted)", margin: "12px 0 0" }}>
              We will send order confirmation, GST invoice and tracking updates here.
            </p>
          </div>

          {/* Step 2: Delivery Address */}
          <div className="co-sec">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                flexWrap: "wrap",
                marginBottom: "16px",
              }}
            >
              <h2 style={{ margin: 0 }}>
                <span className="step">2</span>Delivery address
              </h2>
              {addresses.length > 0 && (
                <div style={{ display: "flex", gap: "8px", fontSize: "13px" }}>
                  <span style={{ color: "var(--muted)" }}>Fill saved:</span>
                  {addresses.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      className="linkbtn"
                      onClick={() => handleUseSavedAddress(a)}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="fields">
              <div className={`field full ${errors.name ? "invalid" : ""}`}>
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Recipient full name"
                  required
                />
                {errors.name && <p className="field-err">{errors.name}</p>}
              </div>

              <div className={`field full ${errors.line1 ? "invalid" : ""}`}>
                <label htmlFor="line1">House, flat, or building</label>
                <input
                  id="line1"
                  type="text"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="e.g. Flat 402, Block B, Silver Palms"
                  required
                />
                {errors.line1 && <p className="field-err">{errors.line1}</p>}
              </div>

              <div className="field full">
                <label htmlFor="line2">
                  Area, street, or landmark <span>(optional)</span>
                </label>
                <input
                  id="line2"
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="e.g. Near Lal Bangla Market"
                />
              </div>

              <div className={`field ${errors.city ? "invalid" : ""}`}>
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Kanpur"
                  required
                />
                {errors.city && <p className="field-err">{errors.city}</p>}
              </div>

              <div className={`field ${errors.pincode ? "invalid" : ""}`}>
                <label htmlFor="pincode">Pincode</label>
                <input
                  id="pincode"
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="208007"
                  required
                />
                {errors.pincode && <p className="field-err">{errors.pincode}</p>}
              </div>

              <div className={`field full ${errors.state ? "invalid" : ""}`}>
                <label htmlFor="state">State</label>
                <select
                  id="state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                >
                  <option value="">Choose your state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {errors.state && <p className="field-err">{errors.state}</p>}
              </div>
            </div>
          </div>

          {/* Step 3: Payment */}
          <div className="co-sec">
            <h2>
              <span className="step">3</span>Payment Method
            </h2>
            <div className="pay-opts">
              <label className="pay">
                <input
                  type="radio"
                  name="pay"
                  value="upi"
                  checked={paymentMethod === "upi"}
                  onChange={() => setPaymentMethod("upi")}
                />
                <b>UPI (Google Pay, PhonePe, Paytm, QR)</b>
                <small>Instant checkout with zero transaction fees</small>
              </label>

              <label className="pay">
                <input
                  type="radio"
                  name="pay"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                />
                <b>Credit / Debit Card or Netbanking</b>
                <small>Visa, Mastercard, RuPay, and all major Indian banks</small>
              </label>

              <label className="pay">
                <input
                  type="radio"
                  name="pay"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  disabled={cartTotals.total > 5000}
                  onChange={() => setPaymentMethod("cod")}
                />
                <b>Cash on Delivery (COD)</b>
                <small>
                  {cartTotals.total > 5000
                    ? "COD available only for orders up to ₹5,000"
                    : "Pay with cash or UPI scan at your doorstep"}
                </small>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn red block"
            style={{ fontSize: "18px", padding: "16px 32px" }}
          >
            {submitting
              ? "Placing Order..."
              : paymentMethod === "cod"
              ? `Confirm & Place Order — ${formatINR(cartTotals.total)}`
              : `Proceed to Pay ${formatINR(cartTotals.total)}`}
          </button>
        </form>

        {/* Aside: Order Summary */}
        <aside className="summary" id="summary" aria-label="Order summary">
          <div style={{ padding: "24px" }}>
            <h2 style={{ fontSize: "22px", margin: "0 0 16px" }}>
              Order Summary ({cartTotals.count})
            </h2>

            {/* Line items list */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                maxHeight: "320px",
                overflowY: "auto",
                marginBottom: "20px",
                paddingRight: "4px",
              }}
            >
              {cart.map((item, i) => {
                const prod = getProductBySlug(item.slug);
                if (!prod) return null;
                const colorway = prod.colors[item.ci] || prod.colors[0];
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      gap: "12px",
                      alignItems: "center",
                      borderBottom: "1px solid var(--line)",
                      paddingBottom: "12px",
                    }}
                  >
                    <div
                      style={{
                        width: "56px",
                        height: "56px",
                        borderRadius: "8px",
                        overflow: "hidden",
                        flexShrink: 0,
                        background: "var(--tissue)",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getImageUrl(colorway.imgs[0], 120)}
                        alt={prod.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p
                        style={{
                          margin: 0,
                          fontWeight: 600,
                          fontSize: "14px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {prod.name}
                      </p>
                      <p style={{ margin: 0, fontSize: "12px", color: "var(--muted)" }}>
                        {colorway.n} • UK {item.size} • Qty {item.qty}
                      </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <b style={{ fontSize: "14px" }}>{formatINR(prod.price * item.qty)}</b>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Coupon code */}
            <form onSubmit={handleApplyCoupon} style={{ marginBottom: "18px" }}>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  placeholder="Coupon code (try XTREME10)"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  style={{
                    flex: 1,
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "1px solid var(--line)",
                    fontSize: "14px",
                  }}
                />
                <button type="submit" className="btn ghost sm" style={{ minHeight: "42px" }}>
                  Apply
                </button>
              </div>
              {couponError && (
                <p style={{ color: "var(--tag)", fontSize: "12px", marginTop: "4px" }}>
                  {couponError}
                </p>
              )}
            </form>

            {/* Totals */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div className="sum-row">
                <span>Items Subtotal</span>
                <span>{formatINR(cartTotals.sub)}</span>
              </div>

              {coupon && (
                <div className="sum-row" style={{ color: "var(--ok)" }}>
                  <span>
                    Coupon {coupon}{" "}
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="linkbtn"
                      style={{ fontSize: "12px", marginLeft: "4px" }}
                    >
                      (remove)
                    </button>
                  </span>
                  <span>−{formatINR(cartTotals.couponDiscount)}</span>
                </div>
              )}

              <div className="sum-row">
                <span>Standard Delivery</span>
                <span>{cartTotals.shipping === 0 ? "Free" : formatINR(cartTotals.shipping)}</span>
              </div>

              <div
                className="sum-row total"
                style={{
                  borderTop: "2px solid var(--line)",
                  paddingTop: "12px",
                  marginTop: "6px",
                  fontSize: "20px",
                }}
              >
                <span>Total Amount</span>
                <span>{formatINR(cartTotals.total)}</span>
              </div>
            </div>

            <div
              style={{
                marginTop: "20px",
                padding: "12px",
                background: "var(--tissue)",
                borderRadius: "10px",
                fontSize: "12px",
                color: "var(--muted)",
                lineHeight: 1.5,
              }}
            >
              🔒 256-bit encrypted secure checkout. Authentic distributor stock with 7-day doorstep size exchange.
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

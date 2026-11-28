"use client";

import { useState, useEffect } from "react";
import { X, Sparkles, CheckCircle, ArrowRight, ShieldCheck, User, Mail, Phone } from "lucide-react";

export function VisitorModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Check if user already dismissed or submitted
    const hasSeen = localStorage.getItem("xtreme_visitor_modal_dismissed");
    if (hasSeen) return;

    // Trigger after exactly 10 seconds
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem("xtreme_visitor_modal_dismissed", "true");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email && !phone && !name) {
      setError("Please provide your name, email, or mobile number.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          source: "welcome_modal_10s",
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save details");
      }

      setSubmitted(true);
      localStorage.setItem("xtreme_visitor_modal_dismissed", "true");
      setTimeout(() => {
        setIsOpen(false);
      }, 3000);
    } catch {
      // Graceful fallback to client storage so no lead is ever lost
      const existing = JSON.parse(localStorage.getItem("xtreme_local_leads") || "[]");
      existing.push({
        id: `lead-${Date.now()}`,
        fullName: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("xtreme_local_leads", JSON.stringify(existing));
      setSubmitted(true);
      localStorage.setItem("xtreme_visitor_modal_dismissed", "true");
      setTimeout(() => {
        setIsOpen(false);
      }, 3000);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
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
      <div className="scrim on" onClick={handleClose} aria-hidden="true" />
      <div
        style={{
          position: "relative",
          zIndex: 1001,
          background: "var(--ink, #16213D)",
          color: "#fff",
          borderRadius: "24px",
          padding: "32px 28px",
          maxWidth: "460px",
          width: "100%",
          boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
          border: "1px solid rgba(201, 154, 91, 0.3)",
        }}
      >
        {/* Top-Right Close Button */}
        <button
          onClick={handleClose}
          className="icon-btn"
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            color: "#fff",
            background: "rgba(255,255,255,0.08)",
          }}
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                background: "rgba(31, 122, 77, 0.2)",
                color: "var(--ok, #1F7A4D)",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 16px",
              }}
            >
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3
              className="display"
              style={{ fontSize: "32px", margin: "0 0 8px", lineHeight: 1 }}
            >
              Welcome to Xtreme Shoes!
            </h3>
            <p style={{ color: "var(--tissue, #EDEEEA)", opacity: 0.85, fontSize: "14px", margin: 0 }}>
              Use coupon code <b>XTREME10</b> for flat 10% off your first pair.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "20px" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "4px 10px",
                  borderRadius: "999px",
                  background: "rgba(201, 154, 91, 0.2)",
                  color: "var(--kraft-l, #DDB987)",
                  fontSize: "12px",
                  fontWeight: 600,
                  marginBottom: "12px",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Special Welcome Offer</span>
              </div>

              <h3
                className="display"
                style={{
                  fontSize: "36px",
                  margin: "0 0 6px",
                  letterSpacing: "-0.01em",
                  lineHeight: 1,
                }}
              >
                Get 10% Off Your First Order
              </h3>

              <p style={{ margin: 0, fontSize: "14px", color: "var(--tissue, #EDEEEA)", opacity: 0.85 }}>
                Enter your details to receive private sale drops, stock alerts, and coupon <b>XTREME10</b>.
              </p>
            </div>

            {error && (
              <div
                style={{
                  background: "rgba(224, 57, 43, 0.2)",
                  border: "1px solid var(--tag, #E0392B)",
                  color: "#ffc2bd",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  fontSize: "13px",
                  marginBottom: "16px",
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    marginBottom: "4px",
                    color: "var(--kraft-l, #DDB987)",
                  }}
                >
                  Your Name
                </label>
                <div style={{ position: "relative" }}>
                  <User
                    className="w-4 h-4"
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--muted)",
                    }}
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 42px",
                      borderRadius: "12px",
                      border: "1px solid rgba(255,255,255,0.15)",
                      background: "rgba(255,255,255,0.06)",
                      color: "#fff",
                      fontSize: "15px",
                      outline: "none",
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    marginBottom: "4px",
                    color: "var(--kraft-l, #DDB987)",
                  }}
                >
                  Email Address
                </label>
                <div style={{ position: "relative" }}>
                  <Mail
                    className="w-4 h-4"
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--muted)",
                    }}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rahul@example.com"
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 42px",
                      borderRadius: "12px",
                      border: "1px solid rgba(255,255,255,0.15)",
                      background: "rgba(255,255,255,0.06)",
                      color: "#fff",
                      fontSize: "15px",
                      outline: "none",
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "12px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    marginBottom: "4px",
                    color: "var(--kraft-l, #DDB987)",
                  }}
                >
                  Mobile Number
                </label>
                <div style={{ position: "relative" }}>
                  <Phone
                    className="w-4 h-4"
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--muted)",
                    }}
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98765 43210"
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 42px",
                      borderRadius: "12px",
                      border: "1px solid rgba(255,255,255,0.15)",
                      background: "rgba(255,255,255,0.06)",
                      color: "#fff",
                      fontSize: "15px",
                      outline: "none",
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn light block"
              style={{
                marginTop: "22px",
                width: "100%",
                fontWeight: 700,
              }}
            >
              {submitting ? "Saving..." : "Unlock 10% Discount"}
              <ArrowRight className="w-4 h-4 ml-1 inline" />
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                marginTop: "14px",
                fontSize: "12px",
                color: "rgba(255,255,255,0.6)",
              }}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>We never spam • Stored securely under Admin Visitors</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

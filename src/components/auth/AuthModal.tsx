"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { X, Sparkles, User, Mail, Phone, ArrowRight, ShieldCheck } from "lucide-react";

export function AuthModal() {
  const { isAuthModalOpen, authModalReason, closeAuthModal, signup } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    if (cleanPhone.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await signup(fullName.trim(), email.trim(), phone.trim());
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
      <div className="scrim on" onClick={closeAuthModal} aria-hidden="true" />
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
        {/* Dismiss Cross */}
        <button
          onClick={closeAuthModal}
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
              <span>Customer Verification</span>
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
              Sign up to continue
            </h3>

            <p style={{ margin: 0, fontSize: "14px", color: "var(--tissue, #EDEEEA)", opacity: 0.85 }}>
              {authModalReason ||
                "Quick 10-second sign up with name, email and phone to add items to your cart, save to wishlist, and track orders."}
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
                Full Name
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
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  required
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
                  required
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
                  required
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
            disabled={loading}
            className="btn light block"
            style={{
              marginTop: "22px",
              width: "100%",
              fontWeight: 700,
            }}
          >
            {loading ? "Creating Account..." : "Continue to Store"}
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
            <span>Instant access • No password or OTP needed</span>
          </div>
        </form>
      </div>
    </div>
  );
}

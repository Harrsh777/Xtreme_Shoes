"use client";

import React, { useState } from "react";

export function DpdpConsentBanner() {
  const [hasConsent, setHasConsent] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      return Boolean(localStorage.getItem("xs_dpdp_consent"));
    } catch {
      return true;
    }
  });
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [analyticsAllowed, setAnalyticsAllowed] = useState(true);
  const [alertsAllowed, setAlertsAllowed] = useState(true);

  const handleAcceptAll = () => {
    try {
      localStorage.setItem(
        "xs_dpdp_consent",
        JSON.stringify({
          essential: true,
          analytics: true,
          alerts: true,
          timestamp: new Date().toISOString(),
        })
      );
    } catch {
      // ignore
    }
    setHasConsent(true);
  };

  const handleEssentialOnly = () => {
    try {
      localStorage.setItem(
        "xs_dpdp_consent",
        JSON.stringify({
          essential: true,
          analytics: false,
          alerts: false,
          timestamp: new Date().toISOString(),
        })
      );
    } catch {
      // ignore
    }
    setHasConsent(true);
    setShowDetailsModal(false);
  };

  const handleSaveCustom = () => {
    try {
      localStorage.setItem(
        "xs_dpdp_consent",
        JSON.stringify({
          essential: true,
          analytics: analyticsAllowed,
          alerts: alertsAllowed,
          timestamp: new Date().toISOString(),
        })
      );
    } catch {
      // ignore
    }
    setHasConsent(true);
    setShowDetailsModal(false);
  };

  if (hasConsent) return null;

  return (
    <>
      <div
        role="region"
        aria-label="Privacy and Cookie Consent"
        style={{
          position: "fixed",
          bottom: "16px",
          left: "16px",
          right: "16px",
          maxWidth: "840px",
          margin: "0 auto",
          zIndex: 9998,
          background: "var(--ink, #16213D)",
          color: "#fff",
          borderRadius: "20px",
          padding: "20px 24px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
          border: "1px solid rgba(201, 154, 91, 0.35)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div style={{ flex: "1 1 360px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <span style={{ fontSize: "14px" }}>🇮🇳</span>
            <b style={{ fontSize: "14px", color: "var(--kraft-l)" }}>
              Data Protection & Privacy Notice (DPDP Act, India)
            </b>
          </div>
          <p style={{ margin: 0, fontSize: "13px", color: "var(--tissue)", opacity: 0.9, lineHeight: 1.5 }}>
            We use strictly essential cookies for shopping bag persistence and checkout security, plus your saved shoe size preferences. We never sell your personal data or use predatory trackers.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn light sm"
            onClick={handleAcceptAll}
            style={{ fontWeight: 700 }}
          >
            Accept & Continue
          </button>
          <button
            type="button"
            className="btn ghost sm"
            onClick={handleEssentialOnly}
            style={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}
          >
            Essential Only
          </button>
          <button
            type="button"
            className="linkbtn"
            onClick={() => setShowDetailsModal(true)}
            style={{ color: "var(--kraft-l)", fontSize: "12px", textDecoration: "underline" }}
          >
            Preferences
          </button>
        </div>
      </div>

      {/* Details & Preferences Modal */}
      {showDetailsModal && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            display: "grid",
            placeItems: "center",
            padding: "16px",
          }}
        >
          <div className="scrim on" onClick={() => setShowDetailsModal(false)} aria-hidden="true" />
          <div
            style={{
              position: "relative",
              zIndex: 10001,
              background: "#fff",
              borderRadius: "20px",
              padding: "28px",
              maxWidth: "520px",
              width: "100%",
              boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ margin: 0, fontSize: "22px" }}>Privacy Preferences (India DPDP Act)</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowDetailsModal(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: "14px", color: "var(--muted)", margin: "0 0 20px", lineHeight: 1.5 }}>
              Under the Digital Personal Data Protection Act of India, you have full sovereignty over how your personal details are processed.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "24px" }}>
              <div style={{ background: "var(--tissue)", padding: "14px", borderRadius: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <b style={{ fontSize: "14px" }}>Strictly Necessary Cookies</b>
                  <span style={{ fontSize: "12px", color: "var(--ok)", fontWeight: 700 }}>Always Active</span>
                </div>
                <p style={{ margin: 0, fontSize: "12px", color: "var(--muted)", lineHeight: 1.4 }}>
                  Required for your shopping cart drawer, active sessions, order placement, and GST compliance.
                </p>
              </div>

              <div style={{ background: "var(--tissue)", padding: "14px", borderRadius: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <b style={{ fontSize: "14px" }}>Saved Shoe Sizing & Preferences</b>
                  <input
                    type="checkbox"
                    checked={analyticsAllowed}
                    onChange={(e) => setAnalyticsAllowed(e.target.checked)}
                  />
                </div>
                <p style={{ margin: 0, fontSize: "12px", color: "var(--muted)", lineHeight: 1.4 }}>
                  Remembers your preferred UK shoe size so product pages pre-select your size when in stock.
                </p>
              </div>

              <div style={{ background: "var(--tissue)", padding: "14px", borderRadius: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <b style={{ fontSize: "14px" }}>WhatsApp & SMS Delivery Alerts</b>
                  <input
                    type="checkbox"
                    checked={alertsAllowed}
                    onChange={(e) => setAlertsAllowed(e.target.checked)}
                  />
                </div>
                <p style={{ margin: 0, fontSize: "12px", color: "var(--muted)", lineHeight: 1.4 }}>
                  Allows Delhivery and Xtreme Shoes to dispatch live tracking notifications to your mobile number.
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button type="button" className="btn block" onClick={handleSaveCustom}>
                Save Preferences
              </button>
              <button type="button" className="btn ghost sm" onClick={handleEssentialOnly}>
                Reject Non-Essential
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

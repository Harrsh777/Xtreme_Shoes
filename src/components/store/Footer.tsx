"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const [email, setEmail] = useState("");
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const { showToast } = useStore();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    try {
      await fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: "Newsletter Subscriber",
          email,
          phone: "",
          source: "footer_newsletter",
        }),
      });
    } catch {
      // ignore
    }

    showToast("Subscribed! We will notify you when fresh stock lands.");
    setEmail("");
  };

  return (
    <>
      <footer className="site">
        <div className="wrap">
          <div className="foot-top">
            <div className="news">
              <h3>New drops, first</h3>
              <p>One email when fresh stock lands. No daily spam.</p>
              <form id="newsForm" onSubmit={handleSubscribe}>
                <label className="sr" htmlFor="newsEmail">
                  Email address
                </label>
                <input
                  id="newsEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  required
                />
                <button className="btn" type="submit">
                  Subscribe
                </button>
              </form>
            </div>
            <div>
              <h3>Shop</h3>
              <ul>
                <li>
                  <Link href="/c/men">Men&apos;s Footwear</Link>
                </li>
                <li>
                  <Link href="/c/women">Women&apos;s Footwear</Link>
                </li>
                <li>
                  <Link href="/c/kids">Kids&apos; Collection</Link>
                </li>
                <li>
                  <Link href="/c/men/formal">Formal & Derbies</Link>
                </li>
                <li>
                  <Link href="/sale" style={{ color: "var(--tag)", fontWeight: 700 }}>
                    Season Sale (Up to 25% Off)
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3>Help</h3>
              <ul>
                <li>
                  <Link href="/track-order">Track your order</Link>
                </li>
                <li>
                  <Link href="/returns">Returns & Refunds</Link>
                </li>
                <li>
                  <Link href="/returns">7-Day Size Exchange</Link>
                </li>
                <li>
                  <Link href="/size-guide">Size Guide & Fit Notes</Link>
                </li>
                <li>
                  <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer">
                    Contact us on WhatsApp
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3>The shop</h3>
              <ul>
                <li>
                  <Link href="/#store">About Xtreme</Link>
                </li>
                <li>
                  <Link href="/#store">Visit Lal Bangla store</Link>
                </li>
                <li>
                  <Link href="/admin/visitors">Admin Dashboard</Link>
                </li>
                <li>
                  <span style={{ color: "var(--muted)" }}>Terms & Privacy</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="foot-word" aria-hidden="true">
            Xtreme Shoes
          </div>
          <div className="foot-bottom">
            <span>© 2026 Xtreme Shoes. All prices include GST. Kanpur, Uttar Pradesh.</span>
            <span>Handcrafted Indian leathers & authentic sneaker collections</span>
          </div>
        </div>
      </footer>

      {/* Size Guide Modal */}
      {isSizeGuideOpen && (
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
          <div
            className="scrim on"
            onClick={() => setIsSizeGuideOpen(false)}
            aria-hidden="true"
          />
          <div
            style={{
              position: "relative",
              zIndex: 1001,
              background: "#fff",
              borderRadius: "16px",
              padding: "24px",
              maxWidth: "540px",
              width: "100%",
              boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "24px" }}>Size guide</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIsSizeGuideOpen(false)}
                aria-label="Close size guide"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <p style={{ marginTop: 0, color: "var(--muted)", fontSize: "14px" }}>
              Measure your foot from heel to longest toe while standing. If you&apos;re between
              sizes, go half a size up for sports shoes.
            </p>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--line)", textAlign: "left" }}>
                  <th style={{ padding: "8px 4px" }}>UK / India</th>
                  <th style={{ padding: "8px 4px" }}>US</th>
                  <th style={{ padding: "8px 4px" }}>EU</th>
                  <th style={{ padding: "8px 4px" }}>Foot length</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { uk: 6, us: 7, eu: 40, cm: "24.5 cm" },
                  { uk: 7, us: 8, eu: 41, cm: "25.4 cm" },
                  { uk: 8, us: 9, eu: 42, cm: "26.2 cm" },
                  { uk: 9, us: 10, eu: 43, cm: "27.1 cm" },
                  { uk: 10, us: 11, eu: 44, cm: "27.9 cm" },
                  { uk: 11, us: 12, eu: 45, cm: "28.8 cm" },
                ].map((row) => (
                  <tr key={row.uk} style={{ borderBottom: "1px solid var(--line)" }}>
                    <td style={{ padding: "8px 4px", fontWeight: 700 }}>{row.uk}</td>
                    <td style={{ padding: "8px 4px" }}>{row.us}</td>
                    <td style={{ padding: "8px 4px" }}>{row.eu}</td>
                    <td style={{ padding: "8px 4px" }}>{row.cm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

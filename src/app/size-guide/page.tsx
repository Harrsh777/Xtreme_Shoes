import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Official Footwear Size Guide & Brand Fit Notes | Xtreme Shoes",
  description:
    "Accurate Indian / UK shoe size chart, step-by-step foot measurement guide, and brand fit advice for Nike, Adidas, Puma, Agra Leather Co. and Kolhapuris.",
  openGraph: {
    title: "Official Footwear Size Guide & Brand Fit Notes — Xtreme Shoes",
    description: "Measure your feet and get the perfect fit first time. Free 7-day doorstep exchange.",
  },
};

export default function SizeGuidePage() {
  return (
    <div className="wrap" style={{ paddingTop: "36px", paddingBottom: "80px", maxWidth: "960px" }}>
      {/* Breadcrumb */}
      <nav className="crumbs" aria-label="Breadcrumb" style={{ marginBottom: "20px" }}>
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Size Guide & Fit Notes</span>
      </nav>

      <div style={{ textAlign: "center", marginBottom: "40px" }}>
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
          Accurate Indian Sizing (Bata / UK Standard)
        </span>
        <h1 className="display" style={{ fontSize: "clamp(36px, 6vw, 64px)", margin: "0 0 12px", lineHeight: 1 }}>
          Find Your Perfect Fit
        </h1>
        <p style={{ maxWidth: "640px", margin: "0 auto", fontSize: "16px", color: "var(--muted)", lineHeight: 1.6 }}>
          All shoes at Xtreme Shoes are listed in <b>Indian (UK) sizing</b>. Follow our step-by-step measurement guide and brand fit notes to get the right pair straight out of the box.
        </p>
      </div>

      {/* 3 Step Measuring Guide */}
      <section
        style={{
          background: "var(--tissue)",
          borderRadius: "24px",
          padding: "36px 28px",
          marginBottom: "48px",
          border: "1px solid var(--line)",
        }}
      >
        <h2 style={{ fontSize: "24px", margin: "0 0 8px" }}>How to Measure Your Feet in 3 Minutes</h2>
        <p style={{ margin: "0 0 24px", color: "var(--muted)", fontSize: "14px" }}>
          Measure in the afternoon or evening when feet are at their maximum expansion.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
          <div style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid var(--line)" }}>
            <span
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "var(--ink)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                fontWeight: 800,
                marginBottom: "12px",
              }}
            >
              1
            </span>
            <h3 style={{ margin: "0 0 8px", fontSize: "17px" }}>Place paper against a wall</h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)", lineHeight: 1.5 }}>
              Tape a blank A4 sheet of paper on a hard flat floor with one edge flush against a straight wall.
            </p>
          </div>

          <div style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid var(--line)" }}>
            <span
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "var(--ink)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                fontWeight: 800,
                marginBottom: "12px",
              }}
            >
              2
            </span>
            <h3 style={{ margin: "0 0 8px", fontSize: "17px" }}>Step & mark the longest toe</h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)", lineHeight: 1.5 }}>
              Stand barefoot on the paper with your heel firmly touching the wall. Mark the tip of your longest toe with a pen held perpendicular.
            </p>
          </div>

          <div style={{ background: "#fff", borderRadius: "16px", padding: "20px", border: "1px solid var(--line)" }}>
            <span
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "var(--ink)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                fontWeight: 800,
                marginBottom: "12px",
              }}
            >
              3
            </span>
            <h3 style={{ margin: "0 0 8px", fontSize: "17px" }}>Measure heel-to-toe in cm</h3>
            <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)", lineHeight: 1.5 }}>
              Measure the distance from the edge of the paper to your mark in centimeters. Look up your UK size in our chart below.
            </p>
          </div>
        </div>
      </section>

      {/* Adult Size Conversion Table */}
      <section style={{ marginBottom: "56px" }}>
        <h2 style={{ fontSize: "28px", margin: "0 0 16px" }}>Adult Footwear Size Chart (UK / India)</h2>
        <div style={{ overflowX: "auto", background: "#fff", borderRadius: "16px", border: "1px solid var(--line)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "15px", textAlign: "left" }}>
            <thead>
              <tr style={{ background: "var(--tissue)", borderBottom: "2px solid var(--line)" }}>
                <th style={{ padding: "14px 16px", fontWeight: 700 }}>India / UK Size</th>
                <th style={{ padding: "14px 16px" }}>US Men</th>
                <th style={{ padding: "14px 16px" }}>US Women</th>
                <th style={{ padding: "14px 16px" }}>EU Size</th>
                <th style={{ padding: "14px 16px" }}>Foot Length (cm)</th>
                <th style={{ padding: "14px 16px" }}>Foot Length (inches)</th>
              </tr>
            </thead>
            <tbody>
              {[
                { uk: 6, usM: 7, usW: 8.5, eu: 40, cm: "24.5 cm", in: '9.6"' },
                { uk: 7, usM: 8, usW: 9.5, eu: 41, cm: "25.4 cm", in: '10.0"' },
                { uk: 8, usM: 9, usW: 10.5, eu: 42, cm: "26.2 cm", in: '10.3"' },
                { uk: 9, usM: 10, usW: 11.5, eu: 43, cm: "27.1 cm", in: '10.6"' },
                { uk: 10, usM: 11, usW: 12.5, eu: 44, cm: "27.9 cm", in: '11.0"' },
                { uk: 11, usM: 12, usW: 13.5, eu: 45, cm: "28.8 cm", in: '11.3"' },
              ].map((row, idx) => (
                <tr
                  key={row.uk}
                  style={{
                    borderBottom: "1px solid var(--line)",
                    background: idx % 2 === 1 ? "rgba(0,0,0,0.01)" : "#fff",
                  }}
                >
                  <td style={{ padding: "14px 16px", fontWeight: 800, color: "var(--ink)" }}>UK {row.uk}</td>
                  <td style={{ padding: "14px 16px" }}>{row.usM}</td>
                  <td style={{ padding: "14px 16px" }}>{row.usW}</td>
                  <td style={{ padding: "14px 16px" }}>{row.eu}</td>
                  <td style={{ padding: "14px 16px", fontWeight: 600 }}>{row.cm}</td>
                  <td style={{ padding: "14px 16px", color: "var(--muted)" }}>{row.in}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Junior / Kids Size Chart */}
      <section style={{ marginBottom: "56px" }}>
        <h2 style={{ fontSize: "28px", margin: "0 0 16px" }}>Kids & Junior Size Chart (UK 1 to 5)</h2>
        <div style={{ overflowX: "auto", background: "#fff", borderRadius: "16px", border: "1px solid var(--line)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "15px", textAlign: "left" }}>
            <thead>
              <tr style={{ background: "var(--tissue)", borderBottom: "2px solid var(--line)" }}>
                <th style={{ padding: "14px 16px", fontWeight: 700 }}>Kids UK Size</th>
                <th style={{ padding: "14px 16px" }}>US Kids</th>
                <th style={{ padding: "14px 16px" }}>EU Size</th>
                <th style={{ padding: "14px 16px" }}>Foot Length (cm)</th>
                <th style={{ padding: "14px 16px" }}>Approx. Age</th>
              </tr>
            </thead>
            <tbody>
              {[
                { uk: 1, us: "1.5Y", eu: 33, cm: "20.5 cm", age: "6–7 years" },
                { uk: 2, us: "2.5Y", eu: 34, cm: "21.5 cm", age: "7–8 years" },
                { uk: 3, us: "3.5Y", eu: 35.5, cm: "22.2 cm", age: "8–9 years" },
                { uk: 4, us: "4.5Y", eu: 36.5, cm: "23.0 cm", age: "9–10 years" },
                { uk: 5, us: "5.5Y", eu: 38, cm: "23.8 cm", age: "10–12 years" },
              ].map((row, idx) => (
                <tr
                  key={row.uk}
                  style={{
                    borderBottom: "1px solid var(--line)",
                    background: idx % 2 === 1 ? "rgba(0,0,0,0.01)" : "#fff",
                  }}
                >
                  <td style={{ padding: "14px 16px", fontWeight: 800, color: "var(--ink)" }}>UK {row.uk}</td>
                  <td style={{ padding: "14px 16px" }}>{row.us}</td>
                  <td style={{ padding: "14px 16px" }}>{row.eu}</td>
                  <td style={{ padding: "14px 16px", fontWeight: 600 }}>{row.cm}</td>
                  <td style={{ padding: "14px 16px", color: "var(--muted)" }}>{row.age}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Brand-Specific Fit Notes (Crucial for reducing returns) */}
      <section style={{ marginBottom: "56px" }}>
        <h2 style={{ fontSize: "28px", margin: "0 0 8px" }}>Brand-Specific Fit Notes</h2>
        <p style={{ margin: "0 0 24px", color: "var(--muted)", fontSize: "15px" }}>
          Different brands use different lasts. Check how your favourite labels compare:
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
          {[
            {
              brand: "Nike",
              badge: "Runs 0.5 size small",
              badgeColor: "var(--tag)",
              notes: "Nike athletic and running shoes have a tapered, locked-in toe box. If you have wide feet or fall between sizes, order half a size up.",
            },
            {
              brand: "Adidas",
              badge: "True to size",
              badgeColor: "var(--ok)",
              notes: "Adidas sneakers and slides run true to Indian UK sizing. Cloudfoam runners feature ample toe splay room.",
            },
            {
              brand: "Puma",
              badge: "True to size (snug midfoot)",
              badgeColor: "var(--ok)",
              notes: "Length matches UK standards. Suede Classics have a supportive snug arch that softens after a few wears.",
            },
            {
              brand: "Agra Leather Co.",
              badge: "Snug on day 1 • Expands 2mm",
              badgeColor: "var(--kraft-d)",
              notes: "Handcrafted full-grain leather derbies and brogues. They fit snug on arrival and naturally stretch to your foot contour after 3 wears. Do not size up.",
            },
            {
              brand: "Kolhapur Craft",
              badge: "Moulds in 1 week",
              badgeColor: "var(--kraft-d)",
              notes: "Vegetable-tanned leather sandals. May feel tight across the instep initially; will soften and expand to your exact foot imprint within 7 days.",
            },
            {
              brand: "Converse",
              badge: "Runs 0.5 size large",
              badgeColor: "var(--tag)",
              notes: "Chuck Taylor high-tops and canvas lows run roomy in length. If you wear UK 9 in sports shoes, pick UK 8.5 or 8.",
            },
          ].map((b) => (
            <div
              key={b.brand}
              style={{
                background: "#fff",
                borderRadius: "16px",
                border: "1px solid var(--line)",
                padding: "24px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <b style={{ fontSize: "18px" }}>{b.brand}</b>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    padding: "3px 8px",
                    borderRadius: "999px",
                    background: "var(--tissue)",
                    color: b.badgeColor,
                  }}
                >
                  {b.badge}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: "14px", color: "var(--muted)", lineHeight: 1.6 }}>
                {b.notes}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Still unsure banner */}
      <div
        style={{
          background: "var(--ink)",
          color: "#fff",
          borderRadius: "20px",
          padding: "32px",
          textAlign: "center",
        }}
      >
        <h3 className="display" style={{ fontSize: "32px", margin: "0 0 8px" }}>
          Still unsure about your size?
        </h3>
        <p style={{ maxWidth: "540px", margin: "0 auto 20px", color: "var(--tissue)", opacity: 0.9, fontSize: "15px" }}>
          Remember: every order comes with our <b>7-day free doorstep size exchange</b>. If it doesn&apos;t fit perfectly, our courier will deliver the replacement size right to your door.
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/c/men" className="btn light">
            Shop Men&apos;s Shoes
          </Link>
          <Link href="/c/women" className="btn line">
            Shop Women&apos;s Shoes
          </Link>
          <Link href="/returns" className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}>
            Returns & Exchange Policy →
          </Link>
        </div>
      </div>
    </div>
  );
}

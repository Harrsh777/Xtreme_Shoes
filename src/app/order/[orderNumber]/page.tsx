"use client";

import React, { use } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { getProductBySlug, getImageUrl, formatINR } from "@/data/mock-products";

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = use(params);
  const { orders } = useStore();

  const currentOrder = orders.find((o) => o.no === orderNumber) || orders[0];

  return (
    <section className="wrap done" style={{ paddingTop: "40px", paddingBottom: "80px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "48px",
          alignItems: "start",
        }}
      >
        {/* Left: Box / Success badge visual */}
        <div
          style={{
            background: "var(--tissue)",
            borderRadius: "24px",
            padding: "40px 32px",
            textAlign: "center",
            border: "1px solid var(--line)",
          }}
        >
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              background: "var(--ok)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 20px",
              boxShadow: "0 8px 24px rgba(31, 122, 77, 0.3)",
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" width="36" height="36">
              <path d="m5 13 4 4L19 7" />
            </svg>
          </div>

          <p
            className="display"
            style={{
              fontSize: "32px",
              color: "var(--ink)",
              margin: "0 0 4px",
              lineHeight: 1,
            }}
          >
            Order Confirmed
          </p>

          <p
            style={{
              fontFamily: "monospace",
              fontSize: "18px",
              fontWeight: 700,
              color: "var(--kraft-d)",
              letterSpacing: "0.05em",
              margin: "0 0 24px",
            }}
          >
            {orderNumber}
          </p>

          {/* Delivery tracking steps */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              position: "relative",
              margin: "32px 0 24px",
            }}
          >
            {/* Step line */}
            <div
              style={{
                position: "absolute",
                top: "14px",
                left: "20px",
                right: "20px",
                height: "3px",
                background: "var(--line)",
                zIndex: 0,
              }}
            />
            {["Placed", "Packed", "Shipped", "Delivered"].map((st, i) => (
              <div key={st} style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    background: i === 0 ? "var(--ok)" : "var(--paper)",
                    border: `2px solid ${i === 0 ? "var(--ok)" : "var(--line)"}`,
                    color: i === 0 ? "#fff" : "var(--muted)",
                    fontSize: "12px",
                    fontWeight: 700,
                    display: "grid",
                    placeItems: "center",
                    margin: "0 auto 6px",
                  }}
                >
                  {i + 1}
                </div>
                <span style={{ fontSize: "12px", fontWeight: i === 0 ? 700 : 500 }}>{st}</span>
              </div>
            ))}
          </div>

          <p style={{ fontSize: "14px", color: "var(--muted)", margin: "0" }}>
            Estimated delivery in <b>3 to 5 business days</b> via Delhivery Express.
          </p>
        </div>

        {/* Right: Order details */}
        <div>
          <h1 className="display" style={{ fontSize: "48px", margin: "0 0 16px" }}>
            Boxed up and on its way
          </h1>

          <p style={{ fontSize: "16px", color: "var(--muted)", lineHeight: 1.6, margin: "0 0 24px" }}>
            Thank you, <b>{currentOrder?.addr?.name || "Customer"}</b>. Your order <b>{orderNumber}</b> has been received and sent to our Kanpur fulfillment warehouse.
          </p>

          {/* Items Summary Card */}
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              border: "1px solid var(--line)",
              padding: "24px",
              marginBottom: "24px",
            }}
          >
            <h3 style={{ margin: "0 0 16px", fontSize: "18px" }}>Ordered Pairs</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {currentOrder?.items?.map((it, idx) => {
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
                      borderBottom: "1px solid var(--line)",
                      paddingBottom: "12px",
                    }}
                  >
                    <div
                      style={{
                        width: "60px",
                        height: "60px",
                        borderRadius: "8px",
                        overflow: "hidden",
                        background: "var(--tissue)",
                        flexShrink: 0,
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getImageUrl(colorway.imgs[0], 120)}
                        alt={prod.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: 700 }}>{prod.name}</p>
                      <p style={{ margin: 0, fontSize: "13px", color: "var(--muted)" }}>
                        {prod.brand} • {colorway.n} • UK {it.size} × {it.qty}
                      </p>
                    </div>
                    <b>{formatINR(prod.price * it.qty)}</b>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "16px",
                fontSize: "18px",
                fontWeight: 800,
              }}
            >
              <span>{currentOrder?.pay === "cod" ? "Payable on Delivery" : "Paid Total"}</span>
              <span style={{ color: "var(--ink)" }}>{formatINR(currentOrder?.total || 0)}</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
            <Link href="/" className="btn">
              Keep shopping
            </Link>
            <Link href="/account?tab=orders" className="btn ghost">
              View in My Orders
            </Link>
            <button
              type="button"
              className="btn light"
              onClick={() => window.print()}
            >
              Print Receipt
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

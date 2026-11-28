"use client";

import { useState, useEffect } from "react";
import { X, Sparkles, CheckCircle, ArrowRight, ShieldCheck } from "lucide-react";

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
      setError("Please provide at least your email or phone number.");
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
      }, 3500);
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
      }, 3500);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-neutral-950 text-white rounded-3xl border border-neutral-800 shadow-2xl p-6 sm:p-8 overflow-hidden">
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Right Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black uppercase text-white tracking-tight">
              Welcome to Xtreme Club!
            </h3>
            <p className="text-sm text-neutral-400 max-w-xs mx-auto">
              We&apos;ve sent your exclusive 10% coupon code <span className="text-amber-400 font-bold">XTREME10</span> to your details.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Header */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Special Visitor Offer</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white leading-tight">
                Get <span className="text-amber-400">10% OFF</span> Your First Pair
              </h3>
              <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
                Join our VIP footwear alert list for secret drops, clearance sales, and immediate coupon access. (Optional)
              </p>
            </div>

            {error && <div className="text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">{error}</div>}

            {/* Inputs */}
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                  Full Name (Optional)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                  Mobile Number (WhatsApp Updates)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Submit CTA */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-neutral-950 font-black rounded-xl transition flex items-center justify-center gap-2 text-sm shadow-lg shadow-amber-500/20 uppercase tracking-wider"
              >
                <span>{submitting ? "Saving..." : "Claim My 10% Discount"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-neutral-500">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>We never spam. Safe, encrypted, and unsubscribe anytime.</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  StoreProduct,
  SIZES,
  KIDS_SIZES,
  COLOR_OPTIONS,
  getImageUrl,
  formatINR,
} from "@/data/mock-products";
import { useStore } from "@/context/StoreContext";

interface ProductListingViewProps {
  title: string;
  subtitle?: string;
  initialProducts: StoreProduct[];
  lockedGender?: string;
  lockedCategory?: string;
  lockedBrand?: string;
  isSaleOnly?: boolean;
}

const PRICE_BANDS = [
  { id: "u2k", label: "Under ₹2,000", min: 0, max: 1999 },
  { id: "2k-4k", label: "₹2,000 to ₹4,000", min: 2000, max: 4000 },
  { id: "4k-7k", label: "₹4,000 to ₹7,000", min: 4000, max: 7000 },
  { id: "o7k", label: "Over ₹7,000", min: 7001, max: 999999 },
];

export function ProductListingView({
  title,
  subtitle,
  initialProducts,
  lockedGender,
  lockedCategory,
  lockedBrand,
  isSaleOnly = false,
}: ProductListingViewProps) {
  const { toggleWish, isWishlisted } = useStore();

  const [selectedSizes, setSelectedSizes] = useState<number[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedPriceBand, setSelectedPriceBand] = useState<string | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Available brands in the current listing
  const availableBrands = useMemo(() => {
    return Array.from(new Set(initialProducts.map((p) => p.brand)));
  }, [initialProducts]);

  // Available categories in the current listing
  const availableCategories = useMemo(() => {
    return Array.from(new Set(initialProducts.map((p) => p.cat)));
  }, [initialProducts]);

  const activeSizes = lockedGender === "kids" ? KIDS_SIZES : SIZES;

  // Filter products
  const filtered = useMemo(() => {
    return initialProducts.filter((p) => {
      // Size filter: check if shoe has stock in any of the selected sizes
      if (selectedSizes.length > 0) {
        const pSizes = p.sizes || SIZES;
        const matchesAnySize = selectedSizes.some((sz) => {
          const idx = (pSizes as readonly number[]).indexOf(sz);
          return idx > -1 && p.stock[idx] > 0;
        });
        if (!matchesAnySize) return false;
      }

      // Colour filter: match color names / hexes
      if (selectedColors.length > 0) {
        const matchesColor = p.colors.some((c) => {
          const colorName = c.n.toLowerCase();
          return selectedColors.some((sc) => colorName.includes(sc.toLowerCase()));
        });
        if (!matchesColor) return false;
      }

      // Price band filter
      if (selectedPriceBand) {
        const band = PRICE_BANDS.find((b) => b.id === selectedPriceBand);
        if (band && (p.price < band.min || p.price > band.max)) {
          return false;
        }
      }

      // In stock only
      if (inStockOnly) {
        const totalStock = p.stock.reduce((a, b) => a + b, 0);
        if (totalStock === 0) return false;
      }

      // Brands (if not locked by page)
      if (!lockedBrand && selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) {
        return false;
      }

      // Categories (if not locked by page)
      if (!lockedCategory && selectedCategories.length > 0 && !selectedCategories.includes(p.cat)) {
        return false;
      }

      // Sale check
      if (isSaleOnly && p.off < 15) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "low") return a.price - b.price;
      if (sortBy === "high") return b.price - a.price;
      if (sortBy === "off") return b.off - a.off;
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "new") return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || a.order - b.order;
      return a.order - b.order;
    });
  }, [
    initialProducts,
    selectedSizes,
    selectedColors,
    selectedPriceBand,
    inStockOnly,
    selectedBrands,
    selectedCategories,
    lockedBrand,
    lockedCategory,
    isSaleOnly,
    sortBy,
  ]);

  const clearAllFilters = () => {
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedPriceBand(null);
    setInStockOnly(false);
    setSelectedBrands([]);
    setSelectedCategories([]);
  };

  const activeFiltersCount =
    selectedSizes.length +
    selectedColors.length +
    (selectedPriceBand ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    selectedBrands.length +
    selectedCategories.length;

  return (
    <div className="wrap srch" style={{ paddingTop: "24px", paddingBottom: "72px" }}>
      {/* Top Header */}
      <div className="srch-top" style={{ marginBottom: "20px" }}>
        <div>
          <h1 className="display" style={{ fontSize: "clamp(36px, 5vw, 56px)", margin: "0 0 6px", lineHeight: 1 }}>
            {title}
          </h1>
          {subtitle && (
            <p style={{ color: "var(--muted)", margin: "0 0 6px", fontSize: "16px" }}>
              {subtitle}
            </p>
          )}
          <p className="srch-count" aria-live="polite">
            Showing {filtered.length} {filtered.length === 1 ? "pair" : "pairs"}
          </p>
        </div>

        <div className="srch-tools">
          <button
            type="button"
            className="btn ghost sm fx-open"
            onClick={() => setIsFilterDrawerOpen(true)}
          >
            Filters {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ""}
          </button>

          <label className="sr" htmlFor="srchSort">
            Sort by
          </label>
          <select
            className="select"
            id="srchSort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="featured">Sort: Featured</option>
            <option value="low">Sort: Price low to high</option>
            <option value="high">Sort: Price high to low</option>
            <option value="off">Sort: Biggest discount</option>
            <option value="rating">Sort: Customer rating</option>
            <option value="new">Sort: New arrivals</option>
          </select>

          <div className="viewtog" role="group" aria-label="Layout">
            <button
              type="button"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="3" width="8" height="8" rx="1.5" />
                <rect x="13" y="3" width="8" height="8" rx="1.5" />
                <rect x="3" y="13" width="8" height="8" rx="1.5" />
                <rect x="13" y="13" width="8" height="8" rx="1.5" />
              </svg>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
              aria-label="List view"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <rect x="3" y="4" width="18" height="4" rx="1.5" />
                <rect x="3" y="10" width="18" height="4" rx="1.5" />
                <rect x="3" y="16" width="18" height="4" rx="1.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Pills */}
      {activeFiltersCount > 0 && (
        <div className="fx-active" style={{ marginBottom: "24px" }}>
          {selectedSizes.map((sz) => (
            <button
              key={sz}
              type="button"
              className="fx-pill"
              onClick={() => setSelectedSizes((prev) => prev.filter((x) => x !== sz))}
            >
              UK {sz} ×
            </button>
          ))}
          {selectedColors.map((col) => (
            <button
              key={col}
              type="button"
              className="fx-pill"
              onClick={() => setSelectedColors((prev) => prev.filter((x) => x !== col))}
            >
              Color: {col} ×
            </button>
          ))}
          {selectedPriceBand && (
            <button
              type="button"
              className="fx-pill"
              onClick={() => setSelectedPriceBand(null)}
            >
              {PRICE_BANDS.find((b) => b.id === selectedPriceBand)?.label} ×
            </button>
          )}
          {inStockOnly && (
            <button
              type="button"
              className="fx-pill"
              onClick={() => setInStockOnly(false)}
            >
              In stock only ×
            </button>
          )}
          {selectedBrands.map((b) => (
            <button
              key={b}
              type="button"
              className="fx-pill"
              onClick={() => setSelectedBrands((prev) => prev.filter((x) => x !== b))}
            >
              {b} ×
            </button>
          ))}
          {selectedCategories.map((c) => (
            <button
              key={c}
              type="button"
              className="fx-pill"
              onClick={() => setSelectedCategories((prev) => prev.filter((x) => x !== c))}
            >
              {c} ×
            </button>
          ))}
          <button
            type="button"
            className="linkbtn"
            onClick={clearAllFilters}
            style={{ marginLeft: "8px" }}
          >
            Clear all
          </button>
        </div>
      )}

      {/* Grid Layout with Sidebar */}
      <div className="srch-grid">
        {/* Sidebar Filters */}
        <aside className={`fx ${isFilterDrawerOpen ? "open" : ""}`} aria-label="Filters">
          <div className="fx-head">
            <h2>Filter Shoes</h2>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setIsFilterDrawerOpen(false)}
              aria-label="Close filters"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          {/* Size Filter (Priority #1) */}
          <fieldset className="fx-sec">
            <legend>Size (UK)</legend>
            <div className="fx-sizes">
              {activeSizes.map((sz) => {
                const isSelected = selectedSizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    className="size"
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (isSelected) setSelectedSizes((prev) => prev.filter((x) => x !== sz));
                      else setSelectedSizes((prev) => [...prev, sz]);
                    }}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Colour Swatches Filter */}
          <fieldset className="fx-sec">
            <legend>Colour</legend>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {COLOR_OPTIONS.map((c) => {
                const isSelected = selectedColors.includes(c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      if (isSelected) setSelectedColors((prev) => prev.filter((x) => x !== c.name));
                      else setSelectedColors((prev) => [...prev, c.name]);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "6px 12px",
                      borderRadius: "999px",
                      border: isSelected ? "2px solid var(--ink)" : "1px solid var(--line)",
                      background: isSelected ? "var(--tissue)" : "#fff",
                      fontSize: "13px",
                      fontWeight: isSelected ? 700 : 500,
                      cursor: "pointer",
                    }}
                  >
                    <span
                      style={{
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        background: c.hex,
                        border: "1px solid rgba(0,0,0,0.15)",
                      }}
                    />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Price Range Filter */}
          <fieldset className="fx-sec">
            <legend>Price Range</legend>
            {PRICE_BANDS.map((band) => (
              <label key={band.id} className="fx-check">
                <input
                  type="radio"
                  name="priceBand"
                  checked={selectedPriceBand === band.id}
                  onChange={() => {
                    if (selectedPriceBand === band.id) setSelectedPriceBand(null);
                    else setSelectedPriceBand(band.id);
                  }}
                />
                <span>{band.label}</span>
              </label>
            ))}
          </fieldset>

          {/* Availability Filter */}
          <fieldset className="fx-sec">
            <legend>Availability</legend>
            <label className="fx-check">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              <span style={{ fontWeight: 600 }}>In stock only</span>
            </label>
          </fieldset>

          {/* Category Filter (if not locked) */}
          {!lockedCategory && availableCategories.length > 1 && (
            <fieldset className="fx-sec">
              <legend>Category</legend>
              {availableCategories.map((cat) => {
                const count = initialProducts.filter((p) => p.cat === cat).length;
                const isChecked = selectedCategories.includes(cat);
                return (
                  <label key={cat} className="fx-check">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedCategories((prev) => [...prev, cat]);
                        else setSelectedCategories((prev) => prev.filter((x) => x !== cat));
                      }}
                    />
                    <span>{cat}</span>
                    <small>{count}</small>
                  </label>
                );
              })}
            </fieldset>
          )}

          {/* Brand Filter (if not locked) */}
          {!lockedBrand && availableBrands.length > 1 && (
            <fieldset className="fx-sec">
              <legend>Brand</legend>
              {availableBrands.map((b) => {
                const count = initialProducts.filter((p) => p.brand === b).length;
                const isChecked = selectedBrands.includes(b);
                return (
                  <label key={b} className="fx-check">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedBrands((prev) => [...prev, b]);
                        else setSelectedBrands((prev) => prev.filter((x) => x !== b));
                      }}
                    />
                    <span>{b}</span>
                    <small>{count}</small>
                  </label>
                );
              })}
            </fieldset>
          )}

          <div className="fx-foot">
            <button
              type="button"
              className="btn block"
              onClick={() => setIsFilterDrawerOpen(false)}
            >
              Show {filtered.length} {filtered.length === 1 ? "result" : "results"}
            </button>
          </div>
        </aside>

        {/* Results Grid / List */}
        <div className="srch-main">
          {filtered.length > 0 ? (
            <div className={`grid ${viewMode === "list" ? "is-list" : ""}`}>
              {filtered.map((p) => {
                const saved = isWishlisted(p.slug);
                return (
                  <article key={p.slug} className="card">
                    <Link href={`/p/${p.slug}`}>
                      <div className="card-stage">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getImageUrl(p.colors[0].imgs[0], 520)}
                          alt={p.name}
                          loading="lazy"
                        />
                      </div>
                      <div className="card-body">
                        <p className="card-brand">{p.brand}</p>
                        <h3>{p.name}</h3>
                        <p className="price">
                          <b>{formatINR(p.price)}</b>
                          {p.mrp > p.price && <s>{formatINR(p.mrp)}</s>}
                        </p>
                        <div className="dots" aria-label={`${p.colors.length} colours`}>
                          {p.colors.map((c) => (
                            <span
                              key={c.n}
                              className="dot"
                              style={{ background: c.hex }}
                              title={c.n}
                            />
                          ))}
                        </div>
                      </div>
                    </Link>
                    {p.off >= 15 && <span className="disc">{p.off}% off</span>}
                    {p.isNew && <span className="newtag">New</span>}
                    <button
                      type="button"
                      className="wish"
                      aria-pressed={saved}
                      onClick={() => toggleWish(p.slug)}
                      aria-label={`Save ${p.name}`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill={saved ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
                      </svg>
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="noresults" style={{ padding: "64px 24px", textAlign: "center" }}>
              <h2>No pairs match your current filters</h2>
              <p style={{ color: "var(--muted)", margin: "8px 0 24px" }}>
                Try clearing your size or color filters to see all available stock.
              </p>
              <button type="button" className="btn" onClick={clearAllFilters}>
                Reset all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

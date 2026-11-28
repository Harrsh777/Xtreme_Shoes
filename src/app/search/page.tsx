"use client";

import React, { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PRODUCTS,
  SIZES,
  KIDS_SIZES,
  COLOR_OPTIONS,
  getImageUrl,
  formatINR,
  StoreProduct,
} from "@/data/mock-products";
import { useStore } from "@/context/StoreContext";

const PRICE_BANDS = [
  { id: "all", label: "All prices", min: 0, max: 999999 },
  { id: "u2k", label: "Under ₹2,000", min: 0, max: 1999 },
  { id: "2k-4k", label: "₹2,000 to ₹4,000", min: 2000, max: 4000 },
  { id: "4k-7k", label: "₹4,000 to ₹7,000", min: 4001, max: 7000 },
  { id: "o7k", label: "Above ₹7,000", min: 7001, max: 999999 },
];

function SearchContent() {
  const searchParams = useSearchParams();
  const { toggleWish, isWishlisted } = useStore();

  const initialQ = searchParams.get("q") || "";
  const initialCat = searchParams.get("cat") || "";
  const initialGender = searchParams.get("gender") || "all";
  const initialSize = searchParams.get("size") ? Number(searchParams.get("size")) : null;

  const [query, setQuery] = useState(initialQ);
  const [selectedGender, setSelectedGender] = useState<string>(initialGender);
  const [selectedCats, setSelectedCats] = useState<string[]>(
    initialCat ? [initialCat] : []
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<number[]>(
    initialSize ? [initialSize] : []
  );
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedPriceBand, setSelectedPriceBand] = useState<string>("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const allCategories = ["Sneakers", "Sports", "Casual", "Formal", "Sandals"];
  const allBrands = useMemo(() => Array.from(new Set(PRODUCTS.map((p) => p.brand))), []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p: StoreProduct) => {
      // Query search
      if (query.trim()) {
        const q = query.toLowerCase().trim();
        const matchName = p.name.toLowerCase().includes(q);
        const matchBrand = p.brand.toLowerCase().includes(q);
        const matchCat = p.cat.toLowerCase().includes(q);
        const matchDesc = p.desc.toLowerCase().includes(q);
        const matchColor = p.colors.some((c) => c.n.toLowerCase().includes(q));
        if (!matchName && !matchBrand && !matchCat && !matchDesc && !matchColor) {
          return false;
        }
      }

      // Gender
      if (selectedGender !== "all") {
        const gKey = selectedGender.toLowerCase();
        if (gKey === "men" && p.gender !== "men" && p.gender !== "unisex") return false;
        if (gKey === "women" && p.gender !== "women" && p.gender !== "unisex") return false;
        if (gKey === "kids" && p.gender !== "kids") return false;
      }

      // Categories
      if (selectedCats.length > 0 && !selectedCats.includes(p.cat)) {
        return false;
      }

      // Brands
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) {
        return false;
      }

      // Sizes: check stock for that size
      if (selectedSizes.length > 0) {
        const pSizes = (p.sizes || SIZES) as readonly number[];
        const hasAnySizeInStock = selectedSizes.some((sz) => {
          const idx = pSizes.indexOf(sz);
          return idx > -1 && p.stock[idx] > 0;
        });
        if (!hasAnySizeInStock) return false;
      }

      // Colors
      if (selectedColors.length > 0) {
        const matchesColor = p.colors.some((c) => {
          const colorName = c.n.toLowerCase();
          return selectedColors.some((sc) => colorName.includes(sc.toLowerCase()));
        });
        if (!matchesColor) return false;
      }

      // Price band
      const band = PRICE_BANDS.find((b) => b.id === selectedPriceBand);
      if (band && band.id !== "all") {
        if (p.price < band.min || p.price > band.max) return false;
      }

      // Discount
      if (minDiscount > 0 && p.off < minDiscount) {
        return false;
      }

      // In stock only
      if (inStockOnly) {
        const totalStock = p.stock.reduce((a, b) => a + b, 0);
        if (totalStock === 0) return false;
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
    query,
    selectedGender,
    selectedCats,
    selectedBrands,
    selectedSizes,
    selectedColors,
    selectedPriceBand,
    minDiscount,
    inStockOnly,
    sortBy,
  ]);

  const clearAllFilters = () => {
    setSelectedGender("all");
    setSelectedCats([]);
    setSelectedBrands([]);
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedPriceBand("all");
    setMinDiscount(0);
    setInStockOnly(false);
    setQuery("");
  };

  const activeFiltersCount =
    (selectedGender !== "all" ? 1 : 0) +
    selectedCats.length +
    selectedBrands.length +
    selectedSizes.length +
    selectedColors.length +
    (selectedPriceBand !== "all" ? 1 : 0) +
    (minDiscount > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const displaySizes = selectedGender === "kids" ? KIDS_SIZES : SIZES;

  return (
    <div className="wrap srch" style={{ paddingTop: "24px", paddingBottom: "72px" }}>
      {/* Search Input Bar */}
      <form className="srch-bar" onSubmit={handleSearchSubmit} role="search">
        <label className="sr" htmlFor="srchQ">
          Search shoes
        </label>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="srchQ"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, brand, color (e.g. Nike, white sneaker, derby)..."
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            className="linkbtn"
            onClick={() => setQuery("")}
            style={{ marginRight: "8px", fontSize: "14px", color: "var(--muted)" }}
          >
            Clear
          </button>
        )}
        <button className="btn" type="submit">
          Search
        </button>
      </form>

      {/* Top Header */}
      <div className="srch-top" style={{ marginBottom: "20px" }}>
        <div>
          <h1 className="display" style={{ fontSize: "clamp(32px, 5vw, 48px)", margin: "0 0 6px", lineHeight: 1 }}>
            {query.trim() ? `Results for “${query}”` : "Search & Filter Footwear"}
          </h1>
          <p className="srch-count" aria-live="polite">
            Found {filteredProducts.length} {filteredProducts.length === 1 ? "pair" : "pairs"} matching your criteria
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
            <option value="rating">Sort: Top rated</option>
            <option value="new">Sort: Newest arrivals</option>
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
          {selectedGender !== "all" && (
            <button
              type="button"
              className="fx-pill"
              onClick={() => setSelectedGender("all")}
            >
              Department: {selectedGender} ×
            </button>
          )}
          {selectedCats.map((c) => (
            <button
              key={c}
              type="button"
              className="fx-pill"
              onClick={() => setSelectedCats((prev) => prev.filter((x) => x !== c))}
            >
              {c} ×
            </button>
          ))}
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
          {selectedPriceBand !== "all" && (
            <button
              type="button"
              className="fx-pill"
              onClick={() => setSelectedPriceBand("all")}
            >
              {PRICE_BANDS.find((b) => b.id === selectedPriceBand)?.label} ×
            </button>
          )}
          {minDiscount > 0 && (
            <button
              type="button"
              className="fx-pill"
              onClick={() => setMinDiscount(0)}
            >
              {minDiscount}% off or more ×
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

          {/* Department / Gender */}
          <fieldset className="fx-sec">
            <legend>Department</legend>
            {[
              { id: "all", label: "All Departments" },
              { id: "men", label: "Men" },
              { id: "women", label: "Women" },
              { id: "kids", label: "Kids" },
            ].map((g) => (
              <label key={g.id} className="fx-check">
                <input
                  type="radio"
                  name="srchGender"
                  checked={selectedGender === g.id}
                  onChange={() => setSelectedGender(g.id)}
                />
                <span>{g.label}</span>
              </label>
            ))}
          </fieldset>

          {/* Size (Priority #1) */}
          <fieldset className="fx-sec">
            <legend>Size (UK)</legend>
            <div className="fx-sizes">
              {displaySizes.map((sz) => {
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

          {/* Colour Swatches */}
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
                      padding: "5px 10px",
                      borderRadius: "999px",
                      border: isSelected ? "2px solid var(--ink)" : "1px solid var(--line)",
                      background: isSelected ? "var(--tissue)" : "#fff",
                      fontSize: "12px",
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

          {/* Category */}
          <fieldset className="fx-sec">
            <legend>Category</legend>
            {allCategories.map((c) => {
              const count = PRODUCTS.filter((p) => p.cat === c).length;
              const isChecked = selectedCats.includes(c);
              return (
                <label key={c} className="fx-check">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedCats((prev) => [...prev, c]);
                      else setSelectedCats((prev) => prev.filter((x) => x !== c));
                    }}
                  />
                  <span>{c}</span>
                  <small>{count}</small>
                </label>
              );
            })}
          </fieldset>

          {/* Brand */}
          <fieldset className="fx-sec">
            <legend>Brand</legend>
            {allBrands.map((b) => {
              const count = PRODUCTS.filter((p) => p.brand === b).length;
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

          {/* Price Range */}
          <fieldset className="fx-sec">
            <legend>Price Range</legend>
            {PRICE_BANDS.map((band) => (
              <label key={band.id} className="fx-check">
                <input
                  type="radio"
                  name="srchPriceBand"
                  checked={selectedPriceBand === band.id}
                  onChange={() => setSelectedPriceBand(band.id)}
                />
                <span>{band.label}</span>
              </label>
            ))}
          </fieldset>

          {/* Discount */}
          <fieldset className="fx-sec">
            <legend>Discount</legend>
            {[15, 20, 25].map((off) => (
              <label key={off} className="fx-check">
                <input
                  type="radio"
                  name="srchDiscount"
                  checked={minDiscount === off}
                  onChange={() => setMinDiscount(minDiscount === off ? 0 : off)}
                />
                <span>{off}% off or more</span>
              </label>
            ))}
          </fieldset>

          {/* In Stock Only */}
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

          <div className="fx-foot">
            <button
              type="button"
              className="btn block"
              onClick={() => setIsFilterDrawerOpen(false)}
            >
              Show {filteredProducts.length} results
            </button>
          </div>
        </aside>

        {/* Results Grid / List */}
        <div className="srch-main">
          {filteredProducts.length > 0 ? (
            <div className={`grid ${viewMode === "list" ? "is-list" : ""}`}>
              {filteredProducts.map((p) => {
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
                        <p className="card-brand">{p.brand} • <span style={{ textTransform: "capitalize" }}>{p.gender}</span></p>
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
              <h2>No shoes matched your search & filters</h2>
              <p style={{ color: "var(--muted)", margin: "8px 0 24px" }}>
                Try removing a filter or search term to discover available styles.
              </p>
              <button type="button" className="btn" onClick={clearAllFilters}>
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap" style={{ padding: "64px 20px", textAlign: "center" }}>
          Loading shoes...
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}

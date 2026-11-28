"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";

interface HeroSlide {
  id: number;
  label: string;
  badge: string;
  tagline: string;
  title1: string;
  titleRed: string;
  title2: string;
  desc: string;
  artImage: string;
  featuredCategory: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    label: "01 / 04",
    badge: "NEW COLLECTION 2026",
    tagline: "STEP INTO MORE",
    title1: "WALK",
    titleRed: "YOUR",
    title2: "OWN WAY.",
    desc: "Premium footwear for every move — designed for dreamers, built for doers.",
    artImage: "/hero-art.png",
    featuredCategory: "men",
  },
  {
    id: 2,
    label: "02 / 04",
    badge: "SPEED & COMFORT",
    tagline: "ENGINEERED FOR THE FAST LANE",
    title1: "PUSH",
    titleRed: "BEYOND",
    title2: "LIMITS.",
    desc: "Featherlight responsive foam, breathable mesh, and high-traction rubber outsoles.",
    artImage: "/hero-art.png",
    featuredCategory: "sports",
  },
  {
    id: 3,
    label: "03 / 04",
    badge: "HERITAGE LEATHER",
    tagline: "HANDMADE IN AGRA",
    title1: "PURE",
    titleRed: "LEATHER",
    title2: "ELEGANCE.",
    desc: "Full-grain burnished calfskin oxfords and loafers that mold to your feet over time.",
    artImage: "/hero-art.png",
    featuredCategory: "formal",
  },
  {
    id: 4,
    label: "04 / 04",
    badge: "KIDS PLAY COLLECTION",
    tagline: "BUILT FOR ADVENTURES",
    title1: "RUN",
    titleRed: "PLAY",
    title2: "REPEAT.",
    desc: "Durable reinforced toe caps and easy-fasten straps for young champs on the go.",
    artImage: "/hero-art.png",
    featuredCategory: "kids",
  },
];

export function HeroSection() {
  const router = useRouter();
  const { cartTotals, wish, openCart } = useStore();
  const { user, openAuthModal } = useAuth();
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [activeDepartment, setActiveDepartment] = useState<string>("men");

  const currentSlide = HERO_SLIDES[currentSlideIndex];

  const handlePrevSlide = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setCurrentSlideIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNextSlide = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setCurrentSlideIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
  };

  // Keyboard navigation for carousel and video modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isVideoModalOpen) {
        setIsVideoModalOpen(false);
      } else if (e.key === "ArrowLeft" && !isVideoModalOpen) {
        handlePrevSlide();
      } else if (e.key === "ArrowRight" && !isVideoModalOpen) {
        handleNextSlide();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isVideoModalOpen]);

  const handleShopClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const shelf = document.getElementById("shelf");
    if (shelf) {
      shelf.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push("/c/men");
    }
  };

  const handleBrandsClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const brands = document.getElementById("brands");
    if (brands) {
      brands.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push("/b/nike");
    }
  };

  const handleAccountClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (user) {
      router.push("/account");
    } else {
      openAuthModal("Sign up with your name and mobile to manage orders and profile", () => {
        router.push("/account");
      });
    }
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (user) {
      router.push("/account?tab=wishlist");
    } else {
      openAuthModal("Sign up with your name and mobile to access your saved wishlist", () => {
        router.push("/account?tab=wishlist");
      });
    }
  };

  const handleCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    openCart();
  };

  return (
    <>
      <section className="hero-viewport" aria-label="XTREME SHOES Hero Banner">
        <div className="hero-stage">
          {/* Main Background Art */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="art"
            src={currentSlide.artImage}
            alt="XTREME Shoes promotional hero banner"
          />

          {/* Top Navigation Hit Areas */}
          <Link
            className="hit nav-men"
            href="/c/men"
            aria-label="Men's Footwear"
            title="Browse Men's Collection"
          />
          <Link
            className="hit nav-women"
            href="/c/women"
            aria-label="Women's Footwear"
            title="Browse Women's Collection"
          />
          <Link
            className="hit nav-kids"
            href="/c/kids"
            aria-label="Kids' Footwear"
            title="Browse Kids' Collection"
          />
          <a
            className="hit nav-brands"
            href="#brands"
            onClick={handleBrandsClick}
            aria-label="Browse Brands"
            title="Popular Brands"
          />
          <Link
            className="hit nav-sale"
            href="/sale"
            aria-label="Sale Outlet"
            title="Special Offers & Discounts"
          />

          {/* Top Utility Hit Areas */}
          <Link
            className="hit search"
            href="/search"
            aria-label="Search Shoes"
            title="Search shoes, brands, sizes"
          />
          <button
            type="button"
            className="hit account"
            onClick={handleAccountClick}
            aria-label="User Account"
            title={user ? `Signed in as ${user.fullName}` : "Sign In / Sign Up"}
          />
          <button
            type="button"
            className="hit heart"
            onClick={handleWishlistClick}
            aria-label="Saved Wishlist"
            title={`Wishlist (${wish.length} items)`}
          >
            {wish.length > 0 && (
              <span className="hit-badge wishlist-badge" aria-hidden="true">
                {wish.length}
              </span>
            )}
          </button>
          <button
            type="button"
            className="hit bag"
            onClick={handleCartClick}
            aria-label="Shopping Cart"
            title={`Cart (${cartTotals.count} items)`}
          >
            {cartTotals.count > 0 && (
              <span className="hit-badge cart-badge" aria-hidden="true">
                {cartTotals.count}
              </span>
            )}
          </button>

          {/* Main CTA Hit Areas */}
          <a
            className="hit shop"
            href="#shelf"
            onClick={handleShopClick}
            aria-label="Shop Collection"
            title="Explore Collection"
          />
          <button
            type="button"
            className="hit video"
            onClick={() => setIsVideoModalOpen(true)}
            aria-label="Watch Promotional Video"
            title="Watch 2026 Collection Film"
          />

          {/* Bottom Category Selector Hit Areas */}
          <Link
            className={`hit men ${activeDepartment === "men" ? "active-dept" : ""}`}
            href="/c/men"
            onMouseEnter={() => setActiveDepartment("men")}
            aria-label="Shop Men's Shoes"
            title="Men's Shoes — Shop Now"
          />
          <Link
            className={`hit women ${activeDepartment === "women" ? "active-dept" : ""}`}
            href="/c/women"
            onMouseEnter={() => setActiveDepartment("women")}
            aria-label="Shop Women's Shoes"
            title="Women's Shoes — Shop Now"
          />
          <Link
            className={`hit kids ${activeDepartment === "kids" ? "active-dept" : ""}`}
            href="/c/kids"
            onMouseEnter={() => setActiveDepartment("kids")}
            aria-label="Shop Kids Shoes"
            title="Kids' Shoes — Shop Now"
          />
          <Link
            className={`hit sports ${activeDepartment === "sports" ? "active-dept" : ""}`}
            href="/c/men/sports"
            onMouseEnter={() => setActiveDepartment("sports")}
            aria-label="Shop Sports Shoes"
            title="Sports & Running — Shop Now"
          />

          {/* Slide Indicator Overlay (for slides 02, 03, 04) */}
          {currentSlideIndex > 0 && (
            <div className="slide-overlay-tag" aria-live="polite">
              <span className="slide-counter-pill">{currentSlide.label}</span>
              <span className="slide-title-pill">{currentSlide.tagline}</span>
            </div>
          )}

          {/* Carousel Slide Control Hit Areas */}
          <button
            type="button"
            className="hit prev"
            onClick={handlePrevSlide}
            aria-label="Previous Slide"
            title="Previous Shoe Slide"
          />
          <button
            type="button"
            className="hit next"
            onClick={handleNextSlide}
            aria-label="Next Slide"
            title="Next Shoe Slide"
          />
        </div>

        {/* Mobile Quick Navigation Bar */}
        <div className="hero-mobile-bar" aria-label="Quick Departments">
          <Link href="/c/men" className="mobile-dept-pill">
            Men
          </Link>
          <Link href="/c/women" className="mobile-dept-pill">
            Women
          </Link>
          <Link href="/c/kids" className="mobile-dept-pill">
            Kids
          </Link>
          <Link href="/c/men/sports" className="mobile-dept-pill">
            Sports
          </Link>
          <Link href="/sale" className="mobile-dept-pill sale">
            Sale
          </Link>
        </div>
      </section>

      {/* Cinematic Sneaker Video Modal */}
      {isVideoModalOpen && (
        <div
          className="video-modal-backdrop"
          onClick={() => setIsVideoModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="XTREME SHOES 2026 Collection Film"
        >
          <div
            className="video-modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="video-modal-header">
              <div className="video-modal-title">
                <span className="video-brand-tag">XTREME SHOES FILM</span>
                <h3>Walk Your Own Way — 2026 Sneaker Showcase</h3>
              </div>
              <button
                type="button"
                className="video-close-btn"
                onClick={() => setIsVideoModalOpen(false)}
                aria-label="Close Video"
              >
                ✕
              </button>
            </div>

            {/* Video Player Frame */}
            <div className="video-player-wrapper">
              <iframe
                className="video-iframe"
                src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&mute=0&controls=1&rel=0&modestbranding=1"
                title="XTREME SHOES 2026 Showcase Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            {/* Modal Footer / CTAs */}
            <div className="video-modal-footer">
              <div className="video-meta">
                <p>Featuring Nike Retro High, Xtreme Originals, and Indian Artisan Leather.</p>
              </div>
              <div className="video-actions">
                <button
                  type="button"
                  className="btn line"
                  style={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}
                  onClick={() => setIsVideoModalOpen(false)}
                >
                  Close
                </button>
                <Link
                  href="/c/men"
                  className="btn primary"
                  style={{ background: "#E0392B", color: "#fff" }}
                  onClick={() => setIsVideoModalOpen(false)}
                >
                  Shop Featured Sneakers →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

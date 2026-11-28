import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, StoreProduct } from "@/data/mock-products";
import { ProductListingView } from "@/components/store/ProductListingView";

interface PageProps {
  params: Promise<{ brand: string }>;
}

const BRAND_MAP: Record<string, { name: string; tag: string }> = {
  nike: { name: "Nike", tag: "Running trainers, Air court shoes & street sneakers in India." },
  adidas: { name: "Adidas", tag: "Originals, Cloudfoam comfort runners, and pool slides." },
  puma: { name: "Puma", tag: "Retro suede classics, court shoes & platform silhouettes." },
  converse: { name: "Converse", tag: "Iconic Chuck Taylor All Star canvas high-tops and low-tops." },
  "agra-leather-co": { name: "Agra Leather Co.", tag: "Hand-lasted genuine leather derbies, brogues, and oxfords." },
  "kolhapur-craft": { name: "Kolhapur Craft", tag: "Hand-stitched vegetable-tanned artisan leather sandals." },
  "xtreme-originals": { name: "Xtreme Originals", tag: "Signature unlined penny loafers & moulded comfort slides." },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { brand } = await params;
  const info = BRAND_MAP[brand.toLowerCase()];
  if (!info) return { title: "Brand Shoes | Xtreme Shoes" };

  return {
    title: `${info.name} Shoes & Sneakers — Authenticated | Xtreme Shoes`,
    description: `Shop genuine ${info.name} shoes at Xtreme Shoes Kanpur. ${info.tag} COD and 7-day doorstep size exchange available.`,
    openGraph: {
      title: `${info.name} Shoes | Xtreme Shoes`,
      description: info.tag,
    },
  };
}

export default async function BrandPage({ params }: PageProps) {
  const { brand } = await params;
  const key = brand.toLowerCase();
  const info = BRAND_MAP[key];

  if (!info) {
    notFound();
  }

  const brandProducts: StoreProduct[] = PRODUCTS.filter(
    (p) => p.brand.toLowerCase() === info.name.toLowerCase()
  );

  return (
    <ProductListingView
      title={info.name}
      subtitle={info.tag}
      initialProducts={brandProducts}
      lockedBrand={info.name}
    />
  );
}

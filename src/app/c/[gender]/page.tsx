import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, StoreProduct } from "@/data/mock-products";
import { ProductListingView } from "@/components/store/ProductListingView";

interface PageProps {
  params: Promise<{ gender: string }>;
}

const GENDER_TITLES: Record<string, { title: string; subtitle: string }> = {
  men: {
    title: "Men's Footwear Collection",
    subtitle: "Office formals, street sneakers, gym trainers and handcrafted leather sandals.",
  },
  women: {
    title: "Women's Footwear Collection",
    subtitle: "Lightweight cloud trainers, platform sneakers, casual loafers and artisan sandals.",
  },
  kids: {
    title: "Kids' Footwear Collection",
    subtitle: "Velcro running trainers, durable school uniform oxfords and waterproof play slides.",
  },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { gender } = await params;
  const info = GENDER_TITLES[gender.toLowerCase()];
  if (!info) return { title: "Footwear Collection | Xtreme Shoes" };

  return {
    title: `${info.title} — Xtreme Shoes`,
    description: info.subtitle,
    openGraph: {
      title: `${info.title} — Xtreme Shoes`,
      description: info.subtitle,
    },
  };
}

export default async function GenderPage({ params }: PageProps) {
  const { gender } = await params;
  const key = gender.toLowerCase();
  const info = GENDER_TITLES[key];

  if (!info) {
    notFound();
  }

  const genderProducts: StoreProduct[] = PRODUCTS.filter((p) => {
    if (key === "men") return p.gender === "men" || p.gender === "unisex";
    if (key === "women") return p.gender === "women" || p.gender === "unisex";
    if (key === "kids") return p.gender === "kids";
    return false;
  });

  return (
    <ProductListingView
      title={info.title}
      subtitle={info.subtitle}
      initialProducts={genderProducts}
      lockedGender={key}
    />
  );
}

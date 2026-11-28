import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, StoreProduct } from "@/data/mock-products";
import { ProductListingView } from "@/components/store/ProductListingView";

interface PageProps {
  params: Promise<{ gender: string; category: string }>;
}

const CATEGORY_MAP: Record<string, "Sneakers" | "Sports" | "Casual" | "Formal" | "Sandals"> = {
  sneakers: "Sneakers",
  sports: "Sports",
  running: "Sports",
  casual: "Casual",
  formal: "Formal",
  sandals: "Sandals",
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { gender, category } = await params;
  const catProper = CATEGORY_MAP[category.toLowerCase()];
  const genderCapitalized = gender.charAt(0).toUpperCase() + gender.slice(1);

  if (!catProper) {
    return { title: "Category Shoes | Xtreme Shoes" };
  }

  return {
    title: `${genderCapitalized}'s ${catProper} Shoes — Buy Online | Xtreme Shoes`,
    description: `Shop the best ${genderCapitalized.toLowerCase()}'s ${catProper.toLowerCase()} shoes at Xtreme Shoes. Genuine brand guarantee, COD, and 7-day doorstep size exchange.`,
    openGraph: {
      title: `${genderCapitalized}'s ${catProper} Shoes | Xtreme Shoes`,
      description: `Authentic ${genderCapitalized.toLowerCase()} ${catProper.toLowerCase()} shoes from Nike, Adidas, Puma, Agra Leather Co.`,
    },
  };
}

export default async function GenderCategoryPage({ params }: PageProps) {
  const { gender, category } = await params;
  const gKey = gender.toLowerCase();
  const catProper = CATEGORY_MAP[category.toLowerCase()];

  if (!catProper || !["men", "women", "kids"].includes(gKey)) {
    notFound();
  }

  const genderCapitalized = gKey.charAt(0).toUpperCase() + gKey.slice(1);

  const matchedProducts: StoreProduct[] = PRODUCTS.filter((p) => {
    const matchCat = p.cat === catProper;
    const matchGender =
      gKey === "men"
        ? p.gender === "men" || p.gender === "unisex"
        : gKey === "women"
        ? p.gender === "women" || p.gender === "unisex"
        : p.gender === "kids";
    return matchCat && matchGender;
  });

  return (
    <ProductListingView
      title={`${genderCapitalized}'s ${catProper}`}
      subtitle={`Authenticated ${catProper.toLowerCase()} styles for ${genderCapitalized.toLowerCase()} with cash on delivery and 7-day size exchange.`}
      initialProducts={matchedProducts}
      lockedGender={gKey}
      lockedCategory={catProper}
    />
  );
}

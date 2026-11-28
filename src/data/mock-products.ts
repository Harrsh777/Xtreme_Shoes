import { Product } from "@/types";

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Air Max Pulse Men's Running Shoes",
    slug: "air-max-pulse-running-shoes",
    brand: "Nike",
    category: "Sports & Running",
    gender: "men",
    basePricePaise: 849900, // ₹8,499
    compareAtPricePaise: 1199900, // ₹11,999 (29% off)
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80",
    ],
    colors: [
      { id: "c-red", name: "Crimson Red", hex: "#EF4444" },
      { id: "c-black", name: "Stealth Black", hex: "#171717" },
    ],
    sizes: [
      { id: "s-7", label: "UK 7", uk: 7 },
      { id: "s-8", label: "UK 8", uk: 8 },
      { id: "s-9", label: "UK 9", uk: 9 },
      { id: "s-10", label: "UK 10", uk: 10 },
    ],
    rating: 4.8,
    reviewCount: 142,
    isNewArrival: true,
    isFeatured: true,
    isBestSeller: true,
    shortDescription: "Engineered mesh upper with responsive Air Max cushioning for exceptional daily rebound.",
    tags: ["running", "air-max", "sneakers", "sports"],
  },
  {
    id: "prod-2",
    name: "Classic Italian Oxford Derby Shoes",
    slug: "classic-italian-oxford-derby",
    brand: "Xtreme Signature",
    category: "Formal",
    gender: "men",
    basePricePaise: 399900, // ₹3,999
    compareAtPricePaise: 599900, // ₹5,999 (33% off)
    images: [
      "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&q=80",
    ],
    colors: [
      { id: "c-brown", name: "Cognac Brown", hex: "#854D0E" },
      { id: "c-black", name: "Glossy Black", hex: "#0A0A0A" },
    ],
    sizes: [
      { id: "s-7", label: "UK 7", uk: 7 },
      { id: "s-8", label: "UK 8", uk: 8 },
      { id: "s-9", label: "UK 9", uk: 9 },
    ],
    rating: 4.9,
    reviewCount: 89,
    isFeatured: true,
    isBestSeller: true,
    shortDescription: "Handcrafted full-grain leather Oxfords designed for weddings, boardrooms, and black-tie galas.",
    tags: ["formal", "leather", "wedding", "derby"],
  },
  {
    id: "prod-3",
    name: "RS-X Retro Chunky Streetwear Sneakers",
    slug: "rs-x-retro-chunky-sneakers",
    brand: "Puma",
    category: "Sneakers",
    gender: "unisex",
    basePricePaise: 549900, // ₹5,499
    compareAtPricePaise: 799900, // ₹7,999
    images: [
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=800&q=80",
    ],
    colors: [
      { id: "c-white", name: "Glacier White", hex: "#F3F4F6" },
      { id: "c-blue", name: "Electric Blue", hex: "#2563EB" },
    ],
    sizes: [
      { id: "s-6", label: "UK 6", uk: 6 },
      { id: "s-7", label: "UK 7", uk: 7 },
      { id: "s-8", label: "UK 8", uk: 8 },
      { id: "s-9", label: "UK 9", uk: 9 },
      { id: "s-10", label: "UK 10", uk: 10 },
    ],
    rating: 4.7,
    reviewCount: 215,
    isNewArrival: true,
    isFeatured: false,
    shortDescription: "Bold retro silhouette featuring dynamic color blocking and lightweight EVA mid-sole comfort.",
    tags: ["sneakers", "streetwear", "casual", "chunky"],
  },
  {
    id: "prod-4",
    name: "Ultraboost Light Dynamic Walking Shoes",
    slug: "ultraboost-light-walking-shoes",
    brand: "Adidas",
    category: "Sports & Running",
    gender: "women",
    basePricePaise: 999900, // ₹9,999
    compareAtPricePaise: 1399900, // ₹13,999
    images: [
      "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=800&q=80",
    ],
    colors: [
      { id: "c-pink", name: "Rose Quartz", hex: "#FB7185" },
      { id: "c-white", name: "Pure Chalk", hex: "#E5E7EB" },
    ],
    sizes: [
      { id: "s-4", label: "UK 4", uk: 4 },
      { id: "s-5", label: "UK 5", uk: 5 },
      { id: "s-6", label: "UK 6", uk: 6 },
      { id: "s-7", label: "UK 7", uk: 7 },
    ],
    rating: 4.9,
    reviewCount: 310,
    isFeatured: true,
    isBestSeller: true,
    shortDescription: "30% lighter Boost capsule system providing infinite energy return with Primeknit+ upper.",
    tags: ["boost", "running", "women", "lightweight"],
  },
  {
    id: "prod-5",
    name: "Rugged Mountain Hiker Leather Boots",
    slug: "rugged-mountain-hiker-boots",
    brand: "Woodland",
    category: "Boots",
    gender: "men",
    basePricePaise: 429900, // ₹4,299
    compareAtPricePaise: 649900, // ₹6,499
    images: [
      "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    ],
    colors: [
      { id: "c-camel", name: "Camel Nubuck", hex: "#D97706" },
      { id: "c-olive", name: "Forest Olive", hex: "#3F6212" },
    ],
    sizes: [
      { id: "s-7", label: "UK 7", uk: 7 },
      { id: "s-8", label: "UK 8", uk: 8 },
      { id: "s-9", label: "UK 9", uk: 9 },
      { id: "s-10", label: "UK 10", uk: 10 },
    ],
    rating: 4.6,
    reviewCount: 94,
    isNewArrival: false,
    isFeatured: true,
    shortDescription: "Waterproof nubuck leather high-ankle boots with deep cleated rubber soles for all-terrain grip.",
    tags: ["boots", "outdoor", "leather", "trekking"],
  },
  {
    id: "prod-6",
    name: "Aero Comfort Cushioned Slide Sandals",
    slug: "aero-comfort-cushioned-slides",
    brand: "Xtreme Casuals",
    category: "Sandals & Slides",
    gender: "unisex",
    basePricePaise: 129900, // ₹1,299
    compareAtPricePaise: 199900, // ₹1,999
    images: [
      "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80",
    ],
    colors: [
      { id: "c-black", name: "Midnight Black", hex: "#111827" },
      { id: "c-grey", name: "Slate Grey", hex: "#6B7280" },
    ],
    sizes: [
      { id: "s-6", label: "UK 6", uk: 6 },
      { id: "s-7", label: "UK 7", uk: 7 },
      { id: "s-8", label: "UK 8", uk: 8 },
      { id: "s-9", label: "UK 9", uk: 9 },
    ],
    rating: 4.5,
    reviewCount: 78,
    isNewArrival: true,
    isFeatured: false,
    shortDescription: "High-density molded EVA foam slides offering ergonomic arch support for everyday relaxation.",
    tags: ["slides", "sandals", "comfort", "casual"],
  },
];

export const CATEGORIES = [
  {
    id: "cat-formal",
    name: "Formal & Oxfords",
    slug: "formal",
    itemCount: "42+ Styles",
    image: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-sneakers",
    name: "Casual Sneakers",
    slug: "sneakers",
    itemCount: "120+ Styles",
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-sports",
    name: "Running & Sports",
    slug: "sports",
    itemCount: "85+ Styles",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-boots",
    name: "Rugged Boots",
    slug: "boots",
    itemCount: "34+ Styles",
    image: "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cat-sandals",
    name: "Sandals & Slides",
    slug: "sandals",
    itemCount: "50+ Styles",
    image: "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=600&q=80",
  },
];

export const BRANDS = [
  { name: "Nike", tag: "Global Leader", logo: "NIKE" },
  { name: "Adidas", tag: "Performance & Style", logo: "ADIDAS" },
  { name: "Puma", tag: "Forever Faster", logo: "PUMA" },
  { name: "Woodland", tag: "Tough Outdoor", logo: "WOODLAND" },
  { name: "Campus", tag: "Youth Trends", logo: "CAMPUS" },
  { name: "Sparx", tag: "Casual Comfort", logo: "SPARX" },
  { name: "Xtreme Signature", tag: "Handcrafted Luxury", logo: "XTREME" },
];

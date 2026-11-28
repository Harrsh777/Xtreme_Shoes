export interface ProductReview {
  id: string;
  slug: string;
  author: string;
  city: string;
  verified: boolean;
  rating: number; // 1 to 5
  date: string;
  title: string;
  body: string;
  fit: "Runs small" | "True to size" | "Runs large";
  purchasedSize: number;
  purchasedColor?: string;
  photos?: string[];
  helpfulCount: number;
}

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: "rev-1",
    slug: "road-runner",
    author: "Rohit Agarwal",
    city: "Kanpur",
    verified: true,
    rating: 5,
    date: "2026-11-20",
    title: "Best running shoe I’ve owned for Kanpur roads",
    body: "Been running 6 km daily near Ganga Barrage for 3 weeks now. Cushioning is responsive and the mesh keeps feet cool even on warm afternoons. Grip on uneven pavements is confidence-inspiring.",
    fit: "True to size",
    purchasedSize: 9,
    purchasedColor: "University red",
    photos: ["photo-1542291026-7eec264c27ff"],
    helpfulCount: 24,
  },
  {
    id: "rev-2",
    slug: "road-runner",
    author: "Devendra Shukla",
    city: "Lucknow",
    verified: true,
    rating: 4,
    date: "2026-11-14",
    title: "Very comfortable, consider half a size up if wide feet",
    body: "Great spring from the midsole. Fits snug across the forefoot, so if you have broader feet go half a size up. Delivery in Lucknow took just 2 days.",
    fit: "Runs small",
    purchasedSize: 10,
    purchasedColor: "White and crimson",
    helpfulCount: 18,
  },
  {
    id: "rev-3",
    slug: "high-court",
    author: "Aman Tandon",
    city: "Delhi",
    verified: true,
    rating: 5,
    date: "2026-11-22",
    title: "Streetwear essential. Quality leather.",
    body: "The ankle padding gives solid support without chafing. Clean white colorway gets compliments everywhere. Very solid cupsole construction.",
    fit: "True to size",
    purchasedSize: 8,
    purchasedColor: "Triple white",
    photos: ["photo-1512374382149-233c42b6a83b"],
    helpfulCount: 31,
  },
  {
    id: "rev-4",
    slug: "metro-derby",
    author: "Vikram Singhania",
    city: "Kanpur",
    verified: true,
    rating: 5,
    date: "2026-11-18",
    title: "Agra craftsmanship at its finest",
    body: "You can smell the genuine full-grain leather out of the box. Open lacing made them wearable right from day one without blister pinch. Perfect for office and client presentations.",
    fit: "True to size",
    purchasedSize: 9,
    purchasedColor: "Tan",
    photos: ["photo-1603191659812-ee978eeeef76"],
    helpfulCount: 42,
  },
  {
    id: "rev-5",
    slug: "penny-loafer",
    author: "Nikhil Joshi",
    city: "Prayagraj",
    verified: true,
    rating: 4,
    date: "2026-11-10",
    title: "Casual elegance with kurtas and chinos",
    body: "Unlined build is very flexible and soft. Wore them for a family wedding without socks and experienced zero pinching. Rubber grip sole handles marble floors nicely.",
    fit: "True to size",
    purchasedSize: 8,
    purchasedColor: "Brown suede",
    helpfulCount: 15,
  },
  {
    id: "rev-6",
    slug: "court-bliss-women",
    author: "Pooja Malhotra",
    city: "Noida",
    verified: true,
    rating: 5,
    date: "2026-11-25",
    title: "Cloud-like arch support & beautiful pastel tone",
    body: "The pastel rose tone looks even better in person than online. Wore these on a 14,000-step museum walk and feet felt fresh. Easy to clean with a damp microfiber cloth.",
    fit: "True to size",
    purchasedSize: 7,
    purchasedColor: "Pastel Rose",
    photos: ["photo-1595950653106-6c9ebd614d3a"],
    helpfulCount: 29,
  },
  {
    id: "rev-7",
    slug: "jr-runner-kids",
    author: "Simran K. (Mom of 7yo)",
    city: "Kanpur",
    verified: true,
    rating: 5,
    date: "2026-11-19",
    title: "Velcro is sturdy, survived daily sports day practice",
    body: "My son usually scuffs up toe bumpers in a week, but the rubber reinforcement on these has held up exceptionally well. He can put them on and take them off himself in seconds.",
    fit: "True to size",
    purchasedSize: 2,
    purchasedColor: "Royal Blue & Volt",
    photos: ["photo-1514989940723-e8e51635b782"],
    helpfulCount: 37,
  },
];

// Fallback reviews generator for any product
export function getReviewsForProduct(slug: string, productName: string, brand: string): ProductReview[] {
  const specific = INITIAL_REVIEWS.filter((r) => r.slug === slug);
  if (specific.length > 0) return specific;

  return [
    {
      id: `gen-1-${slug}`,
      slug,
      author: "Gaurav Sen",
      city: "Kanpur",
      verified: true,
      rating: 5,
      date: "2026-11-18",
      title: `Excellent build quality from ${brand}`,
      body: `Very satisfied with this pair of ${productName}. Sealed box arrived in 2 days from Lal Bangla store. Stitching and finish match retail showroom quality.`,
      fit: "True to size",
      purchasedSize: 9,
      helpfulCount: 19,
    },
    {
      id: `gen-2-${slug}`,
      slug,
      author: "Aditi Mathur",
      city: "Lucknow",
      verified: true,
      rating: 4,
      date: "2026-11-08",
      title: "Comfortable and looks just like the photos",
      body: "Comfortable footbed and lightweight. Sizing matched my regular Indian UK shoe size accurately. Would definitely buy again.",
      fit: "True to size",
      purchasedSize: 8,
      helpfulCount: 12,
    },
  ];
}

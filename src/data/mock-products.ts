export type Gender = "men" | "women" | "kids" | "unisex";

export interface Colorway {
  n: string;
  hex: string;
  imgs: string[];
}

export interface StoreProduct {
  slug: string;
  name: string;
  brand: string;
  gender: Gender;
  cat: "Sneakers" | "Sports" | "Casual" | "Formal" | "Sandals";
  price: number;
  mrp: number;
  off: number;
  rating: number;
  reviews: number;
  isNew?: boolean;
  tint?: string;
  word?: string;
  colors: Colorway[];
  sizes?: number[]; // Defaults to SIZES (6-11) if not provided; Kids: [1, 2, 3, 4, 5]
  stock: number[];
  desc: string;
  feats: string[];
  care: string;
  order: number;
}

export const SIZES = [6, 7, 8, 9, 10, 11] as const;
export const KIDS_SIZES = [1, 2, 3, 4, 5] as const;

export const COLOR_OPTIONS = [
  { name: "Black", hex: "#16161A" },
  { name: "White", hex: "#F4F4F2" },
  { name: "Brown", hex: "#6B3F18" },
  { name: "Tan", hex: "#A86A3A" },
  { name: "Red", hex: "#C8102E" },
  { name: "Blue", hex: "#2B59C3" },
  { name: "Green", hex: "#2E7D4F" },
  { name: "Orange", hex: "#E86B2A" },
];

export const PRODUCTS: StoreProduct[] = [
  // ================= MEN / UNISEX ORIGINAL 18 =================
  {
    slug: "road-runner",
    name: "Road Runner",
    brand: "Nike",
    gender: "men",
    cat: "Sports",
    price: 7495,
    mrp: 9995,
    off: 25,
    rating: 4.6,
    reviews: 128,
    isNew: true,
    tint: "#F6DAD6",
    word: "Runner",
    colors: [
      { n: "University red", hex: "#C8102E", imgs: ["photo-1542291026-7eec264c27ff"] },
      { n: "White and crimson", hex: "#E9E6E1", imgs: ["photo-1600185365483-26d7a4cc7519", "photo-1600185365778-7875a359b924"] },
      { n: "White and orange", hex: "#F08A3C", imgs: ["photo-1600185365926-3a2ce3cdb9eb"] }
    ],
    stock: [3, 5, 0, 4, 2, 1],
    desc: "A daily trainer with a soft, springy midsole that keeps its bounce past the 500 km mark. The mesh upper breathes well through Indian summers.",
    feats: ["Engineered mesh upper", "Foam midsole with heel cushioning", "Rubber outsole with forefoot flex grooves", "About 280 g in UK 8"],
    care: "Wipe with a damp cloth. Air dry away from direct sun. Don’t machine wash.",
    order: 0
  },
  {
    slug: "high-court",
    name: "High Court",
    brand: "Nike",
    gender: "unisex",
    cat: "Sneakers",
    price: 8499,
    mrp: 9999,
    off: 15,
    rating: 4.5,
    reviews: 86,
    isNew: true,
    tint: "#E2E9E1",
    word: "High",
    colors: [
      { n: "Triple white", hex: "#F4F4F2", imgs: ["photo-1512374382149-233c42b6a83b"] },
      { n: "White and green", hex: "#2E7D4F", imgs: ["photo-1524532787116-e70228437bbe"] }
    ],
    stock: [2, 4, 6, 3, 0, 2],
    desc: "A leather high-top built for the street, with a padded collar that holds the ankle and a cupsole that takes a beating.",
    feats: ["Leather upper", "Padded ankle collar", "Stitched rubber cupsole", "Spare pair of laces in the box"],
    care: "Wipe leather with a damp cloth. Stuff with paper to dry.",
    order: 1
  },
  {
    slug: "metro-derby",
    name: "Metro Derby",
    brand: "Agra Leather Co.",
    gender: "men",
    cat: "Formal",
    price: 3499,
    mrp: 4499,
    off: 22,
    rating: 4.7,
    reviews: 212,
    tint: "#ECE0D2",
    word: "Derby",
    colors: [
      { n: "Tan", hex: "#9A5B2E", imgs: ["photo-1603191659812-ee978eeeef76"] },
      { n: "Dark brown", hex: "#4A2C1A", imgs: ["photo-1614253429340-98120bd6d753"] },
      { n: "Chestnut", hex: "#7A3E1E", imgs: ["photo-1625357165350-bdbcb6d7d524"] }
    ],
    stock: [4, 6, 8, 5, 3, 2],
    desc: "Full-grain leather derbies, hand-lasted in Agra. Open lacing gives a little more room across the instep, so they’re comfortable from the first day at the office.",
    feats: ["Full-grain cow leather", "Leather lining and cushioned insole", "Resin sole with stacked heel", "Made in Agra, India"],
    care: "Polish weekly. Use shoe trees to keep the shape.",
    order: 2
  },
  {
    slug: "penny-loafer",
    name: "Penny Loafer",
    brand: "Xtreme Originals",
    gender: "men",
    cat: "Formal",
    price: 2799,
    mrp: 3499,
    off: 20,
    rating: 4.4,
    reviews: 67,
    tint: "#E4E5EC",
    word: "Loafer",
    colors: [
      { n: "Black", hex: "#1E1C1C", imgs: ["photo-1760616172899-0681b97a2de3"] },
      { n: "Brown suede", hex: "#8A5A36", imgs: ["photo-1576792741377-eb0f4f6d1a47"] },
      { n: "Tan leather", hex: "#A86A3A", imgs: ["photo-1616406432452-07bc5938759d"] }
    ],
    stock: [3, 4, 5, 4, 2, 1],
    desc: "Slip-on loafers with a soft, unlined build. Wear them with chinos, trousers or a kurta, with or without socks.",
    feats: ["Soft leather or suede", "Unlined, flexible build", "Cushioned insole", "Rubber sole with grip"],
    care: "Use a suede brush or leather cream as needed.",
    order: 3
  },
  {
    slug: "court-low",
    name: "Court Low",
    brand: "Nike",
    gender: "unisex",
    cat: "Sneakers",
    price: 5999,
    mrp: 7499,
    off: 20,
    rating: 4.6,
    reviews: 301,
    tint: "#E7E8EA",
    word: "Court",
    colors: [
      { n: "White", hex: "#F4F4F2", imgs: ["photo-1625860191460-10a66c7384fb"] },
      { n: "White and black", hex: "#222226", imgs: ["photo-1587563871167-1ee9c731aefb"] }
    ],
    stock: [0, 3, 5, 4, 4, 1],
    desc: "The clean white sneaker that goes with jeans, chinos and kurtas alike. Soft leather, a slim sole and nothing extra.",
    feats: ["Smooth leather upper", "Perforated toe for airflow", "Rubber cupsole", "Fits true to size"],
    care: "Clean with a soft brush and mild soap.",
    order: 4
  },
  {
    slug: "trail-grip",
    name: "Trail Grip",
    brand: "Nike",
    gender: "men",
    cat: "Sports",
    price: 8995,
    mrp: 10995,
    off: 18,
    rating: 4.5,
    reviews: 51,
    tint: "#E3E8D6",
    word: "Trail",
    colors: [
      { n: "Green and black", hex: "#3E6B3A", imgs: ["photo-1606107557195-0e29a4b5b4aa"] },
      { n: "Wolf grey", hex: "#9A9EA6", imgs: ["photo-1491553895911-0055eca6402d"] }
    ],
    stock: [0, 2, 3, 3, 1, 1],
    desc: "Grippy lugs and a firm platform for weekend treks and wet monsoon roads. Quick to dry.",
    feats: ["Breathable mesh upper", "Multi-directional lugs", "Firm, stable midsole", "Gusseted tongue keeps grit out"],
    care: "Rinse off mud and air dry.",
    order: 5
  },
  {
    slug: "cloud-runner",
    name: "Cloud Runner",
    brand: "Adidas",
    gender: "unisex",
    cat: "Sports",
    price: 8999,
    mrp: 11999,
    off: 25,
    rating: 4.7,
    reviews: 144,
    tint: "#DCE4F4",
    word: "Cloud",
    colors: [
      { n: "Blue and white", hex: "#2B59C3", imgs: ["photo-1571008887538-b36bb32f4571"] }
    ],
    stock: [2, 3, 3, 4, 2, 1],
    desc: "Plush, energy-returning cushioning for long runs and long days. The knit upper stretches where your foot needs it.",
    feats: ["Stretch knit upper", "Energy-return foam midsole", "Continental-style rubber outsole", "About 310 g in UK 8"],
    care: "Hand wash, air dry.",
    order: 6
  },
  {
    slug: "court-classic",
    name: "Court Classic",
    brand: "Adidas",
    gender: "unisex",
    cat: "Sneakers",
    price: 5999,
    mrp: 7999,
    off: 25,
    rating: 4.5,
    reviews: 233,
    tint: "#E4ECE3",
    word: "Classic",
    colors: [
      { n: "Cloud white", hex: "#F6F6F2", imgs: ["flagged/photo-1556637640-2c80d3201be8"] }
    ],
    stock: [1, 3, 5, 4, 4, 1],
    desc: "A tennis-court classic in soft leather. Looks right with everything from office chinos to weekend shorts.",
    feats: ["Leather upper", "Padded collar", "Rubber cupsole", "Fits true to size"],
    care: "Wipe clean with a damp cloth.",
    order: 7
  },
  {
    slug: "day-runner",
    name: "Day Runner",
    brand: "Nike",
    gender: "men",
    cat: "Sports",
    price: 4999,
    mrp: 6999,
    off: 29,
    rating: 4.3,
    reviews: 74,
    tint: "#F4EED2",
    word: "Day",
    colors: [
      { n: "White and yellow", hex: "#F2D23C", imgs: ["photo-1584735174965-48c48d7edfde"] },
      { n: "Desert tan", hex: "#B08A5E", imgs: ["photo-1549298916-b41d501d3772"] }
    ],
    stock: [3, 3, 4, 0, 2, 2],
    desc: "A light gym and running shoe with a firm heel for lifts and enough cushion for a 5K.",
    feats: ["Mesh upper", "Firm heel counter", "Grippy rubber outsole", "About 250 g in UK 8"],
    care: "Hand wash, air dry.",
    order: 8
  },
  {
    slug: "street-leather",
    name: "Street Leather",
    brand: "Nike",
    gender: "men",
    cat: "Casual",
    price: 6995,
    mrp: 8495,
    off: 18,
    rating: 4.4,
    reviews: 92,
    tint: "#E3E3E6",
    word: "Street",
    colors: [
      { n: "Black", hex: "#16161A", imgs: ["photo-1543508282-6319a3e2621f"] },
      { n: "Black and white", hex: "#5A5A62", imgs: ["photo-1605348532760-6753d2c43329"] }
    ],
    stock: [2, 4, 4, 3, 2, 1],
    desc: "An all-black leather sneaker that hides scuffs and works for college, the office and evenings out.",
    feats: ["Leather upper", "Cushioned foam sole", "Padded collar", "Rubber outsole"],
    care: "Wipe with a damp cloth. Use a leather cleaner monthly.",
    order: 9
  },
  {
    slug: "suede-classic",
    name: "Suede Classic",
    brand: "Puma",
    gender: "unisex",
    cat: "Casual",
    price: 5499,
    mrp: 6999,
    off: 21,
    rating: 4.5,
    reviews: 118,
    tint: "#E2E3E8",
    word: "Suede",
    colors: [
      { n: "Black", hex: "#1A1A1E", imgs: ["photo-1545289414-1c3cb1c06238"] }
    ],
    stock: [3, 4, 5, 4, 2, 1],
    desc: "Soft suede low-tops with a chunky rubber sole. A street classic that never really went away.",
    feats: ["Suede upper", "Rubber cupsole", "Cushioned footbed", "Cotton laces"],
    care: "Brush suede when dry. Use a suede protector spray.",
    order: 10
  },
  {
    slug: "city-court",
    name: "City Court",
    brand: "Puma",
    gender: "unisex",
    cat: "Sneakers",
    price: 4999,
    mrp: 6499,
    off: 23,
    rating: 4.3,
    reviews: 66,
    tint: "#F2DEDC",
    word: "City",
    colors: [
      { n: "White and red", hex: "#D9342B", imgs: ["photo-1715003132895-b10a23d3c90f", "photo-1715693754047-4c0b56576495"] }
    ],
    stock: [2, 4, 6, 3, 3, 2],
    desc: "A clean white court sneaker with a red heel tab. Easy to wear, easy to clean.",
    feats: ["Synthetic leather upper", "Cushioned insole", "Rubber cupsole", "Fits true to size"],
    care: "Wipe with a damp cloth.",
    order: 11
  },
  {
    slug: "canvas-hi",
    name: "Canvas Hi",
    brand: "Converse",
    gender: "unisex",
    cat: "Sneakers",
    price: 3999,
    mrp: 4499,
    off: 11,
    rating: 4.6,
    reviews: 410,
    tint: "#F2E6D8",
    word: "Canvas",
    colors: [
      { n: "Black", hex: "#1A1A1E", imgs: ["photo-1494496195158-c3becb4f2475"] },
      { n: "Orange", hex: "#E86B2A", imgs: ["photo-1561909848-977d0617f275"] }
    ],
    stock: [5, 5, 6, 6, 4, 3],
    desc: "Canvas high-tops with a vulcanised rubber sole. They get better the more you wear them.",
    feats: ["Cotton canvas upper", "Vulcanised rubber sole", "Cushioned footbed", "Metal eyelets"],
    care: "Spot clean. Machine wash cold in a bag if needed.",
    order: 12
  },
  {
    slug: "heritage-brogue",
    name: "Heritage Brogue",
    brand: "Agra Leather Co.",
    gender: "men",
    cat: "Formal",
    price: 4299,
    mrp: 5299,
    off: 19,
    rating: 4.8,
    reviews: 96,
    tint: "#E2E8E0",
    word: "Brogue",
    colors: [
      { n: "Bottle green", hex: "#2F4A36", imgs: ["photo-1571859856639-d54ab2c18ba0"] },
      { n: "Cognac", hex: "#A8642F", imgs: ["photo-1563434649554-58f91d22ec2c"] }
    ],
    stock: [1, 3, 4, 4, 2, 0],
    desc: "Wingtip brogues with hand-punched detailing. Dressy enough for a wedding, easy enough for every Friday.",
    feats: ["Hand-burnished leather", "Punched wingtip detailing", "Leather sole with rubber heel tip", "Stitched welt"],
    care: "Polish with cream wax. Rest a day between wears.",
    order: 13
  },
  {
    slug: "boardroom-oxford",
    name: "Boardroom Oxford",
    brand: "Agra Leather Co.",
    gender: "men",
    cat: "Formal",
    price: 5499,
    mrp: 6499,
    off: 15,
    rating: 4.8,
    reviews: 133,
    tint: "#E4E2E6",
    word: "Oxford",
    colors: [
      { n: "Polished black", hex: "#151414", imgs: ["photo-1552422554-0d5af0c79fc6"] },
      { n: "Matte black", hex: "#2A2828", imgs: ["photo-1668069226492-508742b03147"] }
    ],
    stock: [2, 3, 4, 4, 2, 1],
    desc: "Closed-lace oxfords with a high-shine finish. The pair for interviews, weddings and big meetings.",
    feats: ["Polished calf leather", "Closed lacing", "Leather sole with rubber heel", "Hand-finished toe"],
    care: "Polish before each formal wear.",
    order: 14
  },
  {
    slug: "kolhapuri-sandal",
    name: "Kolhapuri Sandal",
    brand: "Kolhapur Craft",
    gender: "unisex",
    cat: "Sandals",
    price: 1299,
    mrp: 1599,
    off: 19,
    rating: 4.6,
    reviews: 140,
    tint: "#F2E2CE",
    word: "Kolhapuri",
    colors: [
      { n: "Natural tan", hex: "#B9773C", imgs: ["photo-1613662632164-7f2b081a5b46"] },
      { n: "Brown", hex: "#6B3F18", imgs: ["photo-1613912804931-c3512f360cd3"] },
      { n: "Black and brown", hex: "#2A2420", imgs: ["photo-1585120824848-8a5cd41493d2"] }
    ],
    stock: [4, 6, 6, 5, 3, 2],
    desc: "Vegetable-tanned leather sandals, hand-stitched by artisans in Kolhapur. They soften and mould to your foot within a week.",
    feats: ["Vegetable-tanned leather", "Hand-stitched straps", "Leather sole", "Made in Kolhapur, India"],
    care: "Keep away from water. Oil the leather once a month.",
    order: 15
  },
  {
    slug: "pool-slide",
    name: "Pool Slide",
    brand: "Adidas",
    gender: "unisex",
    cat: "Sandals",
    price: 1999,
    mrp: 2499,
    off: 20,
    rating: 4.3,
    reviews: 420,
    tint: "#DFE6F2",
    word: "Slide",
    colors: [
      { n: "White and black", hex: "#F2F2F2", imgs: ["photo-1610712005875-33a7181e2018"] }
    ],
    stock: [5, 6, 6, 6, 5, 4],
    desc: "Soft, quick-drying slides for the gym, the pool or a run to the market.",
    feats: ["Synthetic strap", "Contoured footbed", "Quick-dry", "Waterproof"],
    care: "Rinse with water.",
    order: 16
  },
  {
    slug: "comfort-slide",
    name: "Comfort Slide",
    brand: "Xtreme Originals",
    gender: "unisex",
    cat: "Sandals",
    price: 899,
    mrp: 1199,
    off: 25,
    rating: 4.2,
    reviews: 58,
    isNew: true,
    tint: "#ECE6DC",
    word: "Comfort",
    colors: [
      { n: "Brown and black", hex: "#5A3A22", imgs: ["photo-1625563206627-7e713d1ac0a8"] }
    ],
    stock: [6, 6, 6, 5, 4, 4],
    desc: "Our own everyday slides with a soft, moulded footbed. Made for long days at home and quick trips out.",
    feats: ["Moulded footbed", "Soft strap", "Non-slip sole", "Made in India"],
    care: "Rinse and air dry.",
    order: 17
  },

  // ================= WOMEN'S FOOTWEAR =================
  {
    slug: "court-bliss-women",
    name: "Court Bliss Women",
    brand: "Nike",
    gender: "women",
    cat: "Sneakers",
    price: 5495,
    mrp: 6995,
    off: 21,
    rating: 4.7,
    reviews: 94,
    isNew: true,
    tint: "#F4E5E8",
    word: "Bliss",
    colors: [
      { n: "Pastel Rose", hex: "#E8B4B8", imgs: ["photo-1595950653106-6c9ebd614d3a"] },
      { n: "Triple White", hex: "#F4F4F2", imgs: ["photo-1584735935682-2f2b69dff9d2"] }
    ],
    stock: [4, 5, 6, 4, 2, 0],
    desc: "Lightweight, clean-line sneakers tailored with softer heel foam and a sculpted arch for all-day comfort.",
    feats: ["Soft calfskin leather", "Perforated breathability zones", "Low-profile rubber sole", "Memory foam arch support"],
    care: "Wipe with soft damp cloth. Store away from direct sunlight.",
    order: 18
  },
  {
    slug: "swift-run-women",
    name: "Swift Run Cloud",
    brand: "Adidas",
    gender: "women",
    cat: "Sports",
    price: 6499,
    mrp: 8499,
    off: 24,
    rating: 4.8,
    reviews: 112,
    isNew: true,
    tint: "#E0EAF5",
    word: "Swift",
    colors: [
      { n: "Ice Blue & Silver", hex: "#9AB5D9", imgs: ["photo-1581605405669-fcdf81165afa"] },
      { n: "Cloud White", hex: "#F2F4F7", imgs: ["photo-1579338559194-a162d19bf842"] }
    ],
    stock: [3, 4, 5, 5, 3, 1],
    desc: "Breathable knit running shoes engineered for morning jogs, gym workouts, and daily 10,000-step routines.",
    feats: ["Stretch knit upper", "Cloudfoam midsole rebound", "Ortholite sockliner", "Super lightweight: 210g in UK 6"],
    care: "Hand wash with mild detergent, air dry in shade.",
    order: 19
  },
  {
    slug: "soft-stride-loafer",
    name: "Soft Stride Loafer",
    brand: "Agra Leather Co.",
    gender: "women",
    cat: "Casual",
    price: 2999,
    mrp: 3999,
    off: 25,
    rating: 4.6,
    reviews: 78,
    tint: "#F0E4D7",
    word: "Stride",
    colors: [
      { n: "Caramel Tan", hex: "#B87A45", imgs: ["photo-1543163521-1bf539c55dd2"] },
      { n: "Obsidian Black", hex: "#1A1A1A", imgs: ["photo-1533867617858-e7b97e060509"] }
    ],
    stock: [2, 5, 6, 4, 3, 0],
    desc: "Supple sheepskin leather driving moccasins hand-stitched in Agra. Elegant with trousers, denims, or suits.",
    feats: ["Genuine sheepskin upper", "Flexible pebble rubber sole", "Padded leather footbed", "Slip-on penny strap"],
    care: "Condition with leather cream twice a month.",
    order: 20
  },
  {
    slug: "leather-slide-women",
    name: "Artisan T-Strap Slide",
    brand: "Kolhapur Craft",
    gender: "women",
    cat: "Sandals",
    price: 1399,
    mrp: 1799,
    off: 22,
    rating: 4.5,
    reviews: 89,
    tint: "#F2E8DC",
    word: "Artisan",
    colors: [
      { n: "Golden Honey", hex: "#C49758", imgs: ["photo-1562273138-f46be4ebdf33"] },
      { n: "Rustic Maroon", hex: "#802B34", imgs: ["photo-1603808033192-082d6919d3e1"] }
    ],
    stock: [5, 6, 6, 4, 2, 1],
    desc: "Hand-braided vegetable-tanned leather sandals with metallic brass accents. Moulds gently to Indian foot shapes.",
    feats: ["Hand-braided straps", "Vegetable-tanned leather sole", "Cushioned heel patch", "Handmade in Kolhapur"],
    care: "Keep away from soaking water. Apply coconut or leather oil occasionally.",
    order: 21
  },
  {
    slug: "suede-platform-women",
    name: "Suede Platform Low",
    brand: "Puma",
    gender: "women",
    cat: "Sneakers",
    price: 4999,
    mrp: 6499,
    off: 23,
    rating: 4.6,
    reviews: 64,
    tint: "#EFE8E0",
    word: "Platform",
    colors: [
      { n: "Dusty Beige", hex: "#D6C6B6", imgs: ["photo-1560769629-975ec94e6a86"] },
      { n: "Black & Gum", hex: "#222222", imgs: ["photo-1525966222134-fcfa99b8ae77"] }
    ],
    stock: [3, 4, 5, 4, 2, 0],
    desc: "Chunky platform gum sole meets silky suede upper. Pairs effortlessly with dresses, wide-leg trousers, and jeans.",
    feats: ["Rich suede finish", "Elevated platform rubber cupsole", "Padded tongue and ankle", "Signature Puma Formstrip"],
    care: "Brush gently with a dry suede brush.",
    order: 22
  },

  // ================= KIDS' FOOTWEAR =================
  {
    slug: "jr-runner-kids",
    name: "Star Runner Jr. Velcro",
    brand: "Nike",
    gender: "kids",
    cat: "Sports",
    price: 2995,
    mrp: 3795,
    off: 21,
    rating: 4.8,
    reviews: 156,
    isNew: true,
    tint: "#E0EFF8",
    word: "Junior",
    sizes: [1, 2, 3, 4, 5],
    stock: [6, 8, 8, 6, 4],
    colors: [
      { n: "Royal Blue & Volt", hex: "#1D52B8", imgs: ["photo-1514989940723-e8e51635b782"] },
      { n: "Laser Fuchsia", hex: "#D8237E", imgs: ["photo-1507464098880-e367bc5d2c08"] }
    ],
    desc: "Hook-and-loop strap running shoes designed for playground sprints, sports days, and everyday school runs.",
    feats: ["Quick hook-and-loop velcro strap", "Reinforced rubber toe bumper", "Soft foam heel rebound", "Breathable mesh"],
    care: "Spot clean with damp cloth and mild soap.",
    order: 23
  },
  {
    slug: "campus-court-kids",
    name: "Campus Court Kids",
    brand: "Adidas",
    gender: "kids",
    cat: "Sneakers",
    price: 3299,
    mrp: 4299,
    off: 23,
    rating: 4.7,
    reviews: 82,
    isNew: true,
    tint: "#E6ECE3",
    word: "Campus",
    sizes: [1, 2, 3, 4, 5],
    stock: [5, 6, 7, 5, 3],
    colors: [
      { n: "White & Green", hex: "#2E7D4F", imgs: ["photo-1515955656352-a1fa3ffcd111"] }
    ],
    desc: "Durable court sneaker with elastic laces and velcro top band for quick on and off before school.",
    feats: ["Synthetic leather upper", "Non-marking gum rubber sole", "Elastic laces + velcro closure", "Anti-microbial insole"],
    care: "Wipe with damp cloth.",
    order: 24
  },
  {
    slug: "active-play-kids",
    name: "Flex Motion Kids Runner",
    brand: "Puma",
    gender: "kids",
    cat: "Sports",
    price: 2499,
    mrp: 3299,
    off: 24,
    rating: 4.6,
    reviews: 73,
    tint: "#FCEEE3",
    word: "Flex",
    sizes: [1, 2, 3, 4, 5],
    stock: [4, 7, 7, 6, 4],
    colors: [
      { n: "Fiery Orange & Navy", hex: "#E85D22", imgs: ["photo-1588117260148-b47818741c74"] }
    ],
    desc: "Ultra-flexible lightweight trainer built with high-traction grips for running, badminton, and playtime.",
    feats: ["Deep flex grooves in sole", "Breathable sandwich mesh", "Padded collar", "Lightweight: 160g"],
    care: "Air dry away from direct heat.",
    order: 25
  },
  {
    slug: "junior-comfort-slide",
    name: "Junior Aqua Slide",
    brand: "Xtreme Originals",
    gender: "kids",
    cat: "Sandals",
    price: 599,
    mrp: 799,
    off: 25,
    rating: 4.4,
    reviews: 95,
    isNew: true,
    tint: "#E2F0ED",
    word: "Aqua",
    sizes: [1, 2, 3, 4, 5],
    stock: [8, 10, 10, 8, 6],
    colors: [
      { n: "Ocean Teal", hex: "#2F9E8F", imgs: ["photo-1607522370275-f14206abe5d3"] }
    ],
    desc: "Moulded EVA waterproof slide with anti-skid bottom and smooth strap that won't rub on tender feet.",
    feats: ["One-piece EVA moulding", "Anti-slip textured footbed", "Quick drying", "Washable"],
    care: "Rinse under tap water.",
    order: 26
  },
  {
    slug: "classic-school-oxford",
    name: "Junior Uniform Oxford",
    brand: "Agra Leather Co.",
    gender: "kids",
    cat: "Formal",
    price: 1899,
    mrp: 2399,
    off: 21,
    rating: 4.8,
    reviews: 142,
    tint: "#E5E5E5",
    word: "Uniform",
    sizes: [1, 2, 3, 4, 5],
    stock: [6, 8, 9, 7, 5],
    colors: [
      { n: "School Polish Black", hex: "#111111", imgs: ["photo-1582845512747-e42001c95638"] }
    ],
    desc: "Sturdy black school shoes crafted in Agra from tough scuff-resistant leather with non-marking soles.",
    feats: ["Scuff-resistant genuine leather", "Cushioned arch support", "Non-marking rubber sole", "Meets Indian school uniform codes"],
    care: "Polish twice weekly with black wax.",
    order: 27
  },
  {
    slug: "chuck-taylor-jr",
    name: "Chuck Taylor Jr. Low",
    brand: "Converse",
    gender: "kids",
    cat: "Sneakers",
    price: 2799,
    mrp: 3299,
    off: 15,
    rating: 4.7,
    reviews: 110,
    tint: "#F5E9DF",
    word: "Chuck",
    sizes: [1, 2, 3, 4, 5],
    stock: [5, 6, 7, 6, 4],
    colors: [
      { n: "Classic Red", hex: "#C8102E", imgs: ["photo-1514989940723-e8e51635b782"] },
      { n: "Jet Black", hex: "#1A1A1E", imgs: ["photo-1520256862855-398228c41684"] }
    ],
    desc: "The timeless Converse silhouette scaled for young feet with softer canvas and flexible vulcanised soles.",
    feats: ["Lightweight canvas", "Vulcanised rubber bumper", "Comfort foam sockliner", "Metal eyelets"],
    care: "Spot clean with damp cloth.",
    order: 28
  }
];

export const FEATURED_SLUGS = ["road-runner", "high-court", "court-bliss-women", "jr-runner-kids"];

export const AISLES = [
  { k: "Sneakers", note: "High-tops, court classics and canvas", href: "/search?cat=Sneakers" },
  { k: "Sports", note: "Running, gym and trail", href: "/search?cat=Sports" },
  { k: "Casual", note: "Leather and suede for every day", href: "/search?cat=Casual" },
  { k: "Formal", note: "Derbies, brogues, oxfords and loafers", href: "/search?cat=Formal" },
  { k: "Sandals", note: "Kolhapuris and slides", href: "/search?cat=Sandals" },
];

export const GENDERS = [
  { id: "men", label: "Men", desc: "Formals, sneakers, gym runners & leather shoes" },
  { id: "women", label: "Women", desc: "Everyday sneakers, cloud runners, loafers & sandals" },
  { id: "kids", label: "Kids", desc: "School shoes, velcro trainers & play slides" },
] as const;

export const SHOP_INFO = {
  name: "Xtreme Shoes",
  area: "Lal Bangla",
  city: "Kanpur",
  state: "Uttar Pradesh",
  pin: "208007",
  street: "Main Road, Lal Bangla",
  phone: "9876543210",
  mapsQuery: "Xtreme Shoes, Lal Bangla, Kanpur, Uttar Pradesh 208007",
  hours: [
    { day: "Monday to Saturday", open: "10:30 am", close: "9:30 pm", isWeekday: true },
    { day: "Sunday", open: "11:00 am", close: "8:00 pm", isWeekday: false },
  ],
};

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
  "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan",
  "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal", "Chandigarh", "Andaman and Nicobar Islands",
  "Dadra and Nagar Haveli and Daman and Diu", "Lakshadweep"
];

export function getProductBySlug(slug: string): StoreProduct | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getImageUrl(id: string, width = 600): string {
  if (!id) return "";
  if (id.startsWith("http")) return id;
  return "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=" + width + "&q=80";
}

export function formatINR(val: number): string {
  return "₹" + Math.round(val).toLocaleString("en-IN");
}

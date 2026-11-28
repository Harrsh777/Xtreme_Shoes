"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { formatINR } from "@/lib/money";
import { UserOrder, UserAddress, Product, CartItem } from "@/types";
import { MOCK_PRODUCTS } from "@/data/mock-products";
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  LogOut,
  Package,
  Truck,
  CheckCircle,
  ArrowRight,
  Plus,
  Trash2,
  FileText,
  RefreshCw,
  Phone,
  Mail,
  Home as HomeIcon,
} from "lucide-react";
import { AnnouncementBar } from "@/components/store/AnnouncementBar";
import { Navbar } from "@/components/store/Navbar";
import { CartDrawer } from "@/components/store/CartDrawer";
import { Footer } from "@/components/store/Footer";

type AccountTab = "overview" | "orders" | "wishlist" | "addresses";

export default function AccountPage() {
  const { user, logout, openAuthModal } = useAuth();
  const [, startTransition] = useTransition();

  const [activeTab, setActiveTab] = useState<AccountTab>(() => {
    if (typeof window === "undefined") return "overview";
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab") as AccountTab | null;
    return tab && ["overview", "orders", "wishlist", "addresses"].includes(tab) ? tab : "overview";
  });

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("xtreme_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("xtreme_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showAddressForm, setShowAddressForm] = useState(false);

  // Address Form State
  const [newAddrName, setNewAddrName] = useState("");
  const [newAddrPhone, setNewAddrPhone] = useState("");
  const [newAddrLine1, setNewAddrLine1] = useState("");
  const [newAddrCity, setNewAddrCity] = useState("");
  const [newAddrState, setNewAddrState] = useState("");
  const [newAddrPincode, setNewAddrPincode] = useState("");

  const [addresses, setAddresses] = useState<UserAddress[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("xtreme_addresses");
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: "addr-1",
              fullName: "Harsh Srivastava",
              phone: "+91 98765 43210",
              line1: "Flat 402, Royal Residency, Gomti Nagar",
              city: "Lucknow",
              state: "Uttar Pradesh",
              pincode: "226010",
              isDefault: true,
            },
          ];
    } catch {
      return [];
    }
  });

  const [orders] = useState<UserOrder[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("xtreme_orders");
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: "ord-1",
              orderNumber: "XS-2026-000142",
              date: "24 Nov 2026, 04:15 PM",
              status: "Delivered",
              paymentMethod: "Razorpay (Online)",
              paymentStatus: "Paid",
              totalPaise: 849900, // ₹8,499
              shippingAddress: "Flat 402, Royal Residency, Gomti Nagar, Lucknow, UP - 226010",
              trackingNumber: "DELHIVERY-9923841029",
              items: [
                {
                  productName: "Air Max Pulse Men's Running Shoes",
                  brand: "Nike",
                  color: "Crimson Red",
                  size: "UK 8",
                  image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80",
                  quantity: 1,
                  pricePaise: 849900,
                },
              ],
            },
          ];
    } catch {
      return [];
    }
  });

  const wishlistedProducts = MOCK_PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  const handleRemoveFromWishlist = (productId: string) => {
    const updated = wishlistIds.filter((id) => id !== productId);
    setWishlistIds(updated);
    localStorage.setItem("xtreme_wishlist", JSON.stringify(updated));
  };

  const handleMoveToBag = (product: Product) => {
    const defaultSize = product.sizes[0]?.label || "UK 8";
    const defaultColor = product.colors[0]?.name || "Standard";
    const variantId = `${product.id}-${defaultSize}-${defaultColor}`;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.variantId === variantId);
      let updated: CartItem[];
      if (existing) {
        updated = prev.map((item) =>
          item.variantId === variantId ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        const newItem: CartItem = {
          id: `cart-${Date.now()}`,
          productId: product.id,
          variantId,
          name: product.name,
          brand: product.brand,
          slug: product.slug,
          image: product.images[0],
          color: defaultColor,
          size: defaultSize,
          unitPricePaise: product.basePricePaise,
          unitMrpPaise: product.compareAtPricePaise || product.basePricePaise,
          quantity: 1,
          maxStock: 5,
        };
        updated = [...prev, newItem];
      }
      localStorage.setItem("xtreme_cart", JSON.stringify(updated));
      return updated;
    });

    handleRemoveFromWishlist(product.id);
    setCartDrawerOpen(true);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrName || !newAddrLine1 || !newAddrCity || !newAddrPincode) return;

    const newAddr: UserAddress = {
      id: `addr-${Date.now()}`,
      fullName: newAddrName,
      phone: newAddrPhone || user?.phone || "",
      line1: newAddrLine1,
      city: newAddrCity,
      state: newAddrState || "Uttar Pradesh",
      pincode: newAddrPincode,
      isDefault: addresses.length === 0,
    };

    const updated = [...addresses, newAddr];
    setAddresses(updated);
    localStorage.setItem("xtreme_addresses", JSON.stringify(updated));

    // Reset Form
    setNewAddrName("");
    setNewAddrPhone("");
    setNewAddrLine1("");
    setNewAddrCity("");
    setNewAddrPincode("");
    setShowAddressForm(false);
  };

  const handleDeleteAddress = (id: string) => {
    const updated = addresses.filter((a) => a.id !== id);
    setAddresses(updated);
    localStorage.setItem("xtreme_addresses", JSON.stringify(updated));
  };

  const handleUpdateQty = (variantId: string, delta: number) => {
    setCartItems((prev) => {
      const updated = prev
        .map((item) => {
          if (item.variantId === variantId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
      localStorage.setItem("xtreme_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveCartItem = (variantId: string) => {
    setCartItems((prev) => {
      const updated = prev.filter((item) => item.variantId !== variantId);
      localStorage.setItem("xtreme_cart", JSON.stringify(updated));
      return updated;
    });
  };

  const totalCartCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  // If user is not authenticated, show welcoming login gate
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-neutral-50">
        <AnnouncementBar />
        <Navbar
          cartCount={totalCartCount}
          wishlistCount={wishlistIds.length}
          onOpenCart={() => setCartDrawerOpen(true)}
        />
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-neutral-200 shadow-xl text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-neutral-900 text-amber-400 flex items-center justify-center mx-auto shadow-md">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight text-neutral-950">
                Customer Account
              </h2>
              <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
                Sign up in 10 seconds with your name, email, and mobile number to access your orders, track shipments, and view your saved wishlist.
              </p>
            </div>
            <button
              onClick={() => openAuthModal("Sign up or log in to access your orders & account details")}
              className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black rounded-2xl transition flex items-center justify-center gap-2 text-sm shadow-lg shadow-amber-500/20 uppercase tracking-wider"
            >
              <span>Sign Up / Log In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              href="/"
              className="text-xs font-semibold text-neutral-400 hover:text-black flex items-center justify-center gap-1.5"
            >
              <HomeIcon className="w-3.5 h-3.5" />
              <span>Back to Storefront</span>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      {/* 1. Global Announcement */}
      <AnnouncementBar />

      {/* 2. Sticky Navbar */}
      <Navbar
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setCartDrawerOpen(true)}
      />

      {/* Main Account Portal */}
      <main className="flex-1 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Profile Summary */}
          <div className="bg-neutral-950 text-white rounded-3xl p-6 sm:p-8 mb-8 border border-neutral-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-amber-500 text-neutral-950 font-black text-2xl flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20">
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black uppercase tracking-tight text-white">
                    {user.fullName}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 border border-amber-500/30 text-amber-400 uppercase tracking-wider">
                    VIP Member
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 mt-1">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-neutral-500" />
                    {user.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-neutral-500" />
                    {user.phone}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 relative z-10">
              <button
                onClick={logout}
                className="px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-neutral-400 hover:text-rose-400 text-xs font-bold transition flex items-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none border-b border-neutral-200">
            {[
              { id: "overview", label: "Dashboard Overview", icon: User },
              { id: "orders", label: `My Orders (${orders.length})`, icon: Package },
              { id: "wishlist", label: `My Wishlist (${wishlistedProducts.length})`, icon: Heart },
              { id: "addresses", label: `Saved Addresses (${addresses.length})`, icon: MapPin },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => startTransition(() => setActiveTab(tab.id as AccountTab))}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition ${
                    activeTab === tab.id
                      ? "bg-neutral-950 text-white shadow-sm"
                      : "bg-white text-neutral-600 border border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Quick Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div
                  onClick={() => setActiveTab("orders")}
                  className="p-6 rounded-3xl bg-white border border-neutral-200 shadow-sm hover:border-black cursor-pointer transition flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Orders Placed
                    </span>
                    <div className="text-3xl font-black text-neutral-950 mt-1">{orders.length}</div>
                    <span className="text-xs text-amber-600 font-semibold mt-1 block">
                      View recent delivery updates →
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Package className="w-6 h-6" />
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab("wishlist")}
                  className="p-6 rounded-3xl bg-white border border-neutral-200 shadow-sm hover:border-black cursor-pointer transition flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Saved Wishlist
                    </span>
                    <div className="text-3xl font-black text-neutral-950 mt-1">
                      {wishlistedProducts.length}
                    </div>
                    <span className="text-xs text-rose-600 font-semibold mt-1 block">
                      Move items to your bag →
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                    <Heart className="w-6 h-6" />
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab("addresses")}
                  className="p-6 rounded-3xl bg-white border border-neutral-200 shadow-sm hover:border-black cursor-pointer transition flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Delivery Addresses
                    </span>
                    <div className="text-3xl font-black text-neutral-950 mt-1">
                      {addresses.length}
                    </div>
                    <span className="text-xs text-neutral-500 font-semibold mt-1 block">
                      Manage default shipping details →
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-neutral-100 text-neutral-700 flex items-center justify-center">
                    <MapPin className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Recent Order Preview */}
              <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-black uppercase text-neutral-950">
                    Most Recent Purchase
                  </h3>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-bold text-amber-600 hover:text-black transition"
                  >
                    View All Orders
                  </button>
                </div>

                {orders.length > 0 ? (
                  <div className="border border-neutral-100 rounded-2xl p-5 bg-neutral-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={orders[0].items[0].image}
                        alt={orders[0].items[0].productName}
                        className="w-16 h-16 rounded-xl object-cover border border-neutral-200 bg-white"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-neutral-900">
                            {orders[0].orderNumber}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {orders[0].status}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-500 mt-1">
                          {orders[0].items[0].productName} • {orders[0].items[0].size}
                        </div>
                        <div className="text-xs font-bold text-neutral-900 mt-1">
                          {formatINR(orders[0].totalPaise)} • {orders[0].paymentMethod}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab("orders")}
                      className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold hover:bg-neutral-800 transition"
                    >
                      Track Shipment
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-neutral-400">No orders placed yet.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: MY ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              {orders.length === 0 ? (
                <div className="bg-white rounded-3xl border border-neutral-200 p-12 text-center space-y-4 shadow-sm">
                  <div className="w-16 h-16 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto text-3xl">
                    📦
                  </div>
                  <h3 className="font-bold text-neutral-900 text-lg">No Orders Placed Yet</h3>
                  <p className="text-xs text-neutral-500 max-w-sm mx-auto leading-relaxed">
                    Once you check out with your favorite shoes, your order receipts, tracking numbers, and delivery timeline will show up here.
                  </p>
                  <Link
                    href="/#featured"
                    className="inline-flex px-6 py-3 bg-neutral-950 text-white text-xs font-bold rounded-2xl hover:bg-neutral-800 transition"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm hover:shadow-md transition"
                  >
                    {/* Order Bar */}
                    <div className="bg-neutral-950 text-white p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
                      <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                        <div>
                          <span className="text-[10px] text-neutral-400 uppercase tracking-widest block">
                            Order Number
                          </span>
                          <span className="font-bold text-white text-sm">{ord.orderNumber}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-neutral-400 uppercase tracking-widest block">
                            Order Placed
                          </span>
                          <span className="font-medium text-neutral-200">{ord.date}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-neutral-400 uppercase tracking-widest block">
                            Total Amount
                          </span>
                          <span className="font-black text-amber-400 text-sm">
                            {formatINR(ord.totalPaise)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                            ord.status === "Delivered"
                              ? "bg-emerald-500 text-neutral-950"
                              : "bg-amber-400 text-neutral-950"
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                    </div>

                    {/* Order Details Body */}
                    <div className="p-6 space-y-6">
                      <div className="divide-y divide-neutral-100">
                        {ord.items.map((item, idx) => (
                          <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <img
                                src={item.image}
                                alt={item.productName}
                                className="w-20 h-20 rounded-2xl object-cover bg-neutral-100 border border-neutral-200 shrink-0"
                              />
                              <div>
                                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                                  {item.brand}
                                </span>
                                <h4 className="font-bold text-sm text-neutral-900 leading-snug">
                                  {item.productName}
                                </h4>
                                <div className="text-xs text-neutral-500 mt-1">
                                  Size: <span className="font-semibold text-neutral-800">{item.size}</span> • Color: <span className="font-semibold text-neutral-800">{item.color}</span> • Qty: {item.quantity}
                                </div>
                                <div className="text-sm font-black text-neutral-950 mt-1">
                                  {formatINR(item.pricePaise)}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap sm:flex-col items-end gap-2 text-xs">
                              <button
                                onClick={() => alert(`Downloading official GST Tax Invoice for order ${ord.orderNumber}...`)}
                                className="px-3.5 py-1.5 rounded-xl border border-neutral-200 hover:border-black font-bold text-neutral-700 flex items-center gap-1.5 transition"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Download Invoice</span>
                              </button>
                              <button
                                onClick={() => alert("Our 7-day hassle-free return/exchange request is opened! A courier will pick up from your address.")}
                                className="px-3.5 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 font-bold text-neutral-800 flex items-center gap-1.5 transition"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Return / Exchange</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Delivery Status & Tracking */}
                      <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 text-neutral-700">
                          <Truck className="w-4 h-4 text-emerald-600" />
                          <span>
                            Delivered to: <strong className="text-neutral-900">{ord.shippingAddress}</strong>
                          </span>
                        </div>
                        {ord.trackingNumber && (
                          <div className="font-mono text-neutral-500">
                            Tracking: <strong className="text-neutral-900">{ord.trackingNumber}</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: MY WISHLIST */}
          {activeTab === "wishlist" && (
            <div className="space-y-6">
              {wishlistedProducts.length === 0 ? (
                <div className="bg-white rounded-3xl border border-neutral-200 p-12 text-center space-y-4 shadow-sm">
                  <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto text-3xl">
                    ❤️
                  </div>
                  <h3 className="font-bold text-neutral-900 text-lg">Your Wishlist is Empty</h3>
                  <p className="text-xs text-neutral-500 max-w-sm mx-auto leading-relaxed">
                    You haven&apos;t liked any footwear items yet. Click the heart icon on any shoe to save it to your account.
                  </p>
                  <Link
                    href="/#featured"
                    className="inline-flex px-6 py-3 bg-neutral-950 text-white text-xs font-bold rounded-2xl hover:bg-neutral-800 transition"
                  >
                    Explore Footwear Releases
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlistedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      <div className="relative aspect-square bg-neutral-100 overflow-hidden">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => handleRemoveFromWishlist(p.id)}
                          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-rose-600 shadow-sm flex items-center justify-center hover:bg-white"
                          title="Remove from wishlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-5 space-y-4">
                        <div>
                          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                            {p.brand}
                          </span>
                          <h4 className="font-bold text-sm text-neutral-900 line-clamp-1">{p.name}</h4>
                          <div className="text-base font-black text-neutral-950 mt-1">
                            {formatINR(p.basePricePaise)}
                          </div>
                        </div>

                        <button
                          onClick={() => handleMoveToBag(p)}
                          className="w-full py-3 bg-neutral-950 hover:bg-neutral-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>Move to Cart</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SAVED ADDRESSES */}
          {activeTab === "addresses" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black uppercase text-neutral-950">
                    Saved Shipping Addresses
                  </h3>
                  <p className="text-xs text-neutral-500">
                    Your saved delivery locations for 1-click checkout.
                  </p>
                </div>

                <button
                  onClick={() => setShowAddressForm(!showAddressForm)}
                  className="px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Address</span>
                </button>
              </div>

              {/* Add Address Form Accordion */}
              {showAddressForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="bg-white rounded-3xl border border-neutral-300 p-6 shadow-md space-y-4 animate-fade-in"
                >
                  <h4 className="text-sm font-bold text-neutral-900 uppercase">
                    New Delivery Address
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-bold text-neutral-500 uppercase block mb-1">
                        Recipient Full Name
                      </label>
                      <input
                        type="text"
                        value={newAddrName}
                        onChange={(e) => setNewAddrName(e.target.value)}
                        placeholder="e.g. Harsh Srivastava"
                        className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-neutral-500 uppercase block mb-1">
                        Contact Phone Number
                      </label>
                      <input
                        type="tel"
                        value={newAddrPhone}
                        onChange={(e) => setNewAddrPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-bold text-neutral-500 uppercase block mb-1">
                        Street Address / Flat / Landmark
                      </label>
                      <input
                        type="text"
                        value={newAddrLine1}
                        onChange={(e) => setNewAddrLine1(e.target.value)}
                        placeholder="House / Flat No., Building, Street area"
                        className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-neutral-500 uppercase block mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        value={newAddrCity}
                        onChange={(e) => setNewAddrCity(e.target.value)}
                        placeholder="e.g. Lucknow"
                        className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black"
                        required
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-neutral-500 uppercase block mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        value={newAddrState}
                        onChange={(e) => setNewAddrState(e.target.value)}
                        placeholder="e.g. Uttar Pradesh"
                        className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-neutral-500 uppercase block mb-1">
                        Pincode (6 Digits)
                      </label>
                      <input
                        type="text"
                        value={newAddrPincode}
                        onChange={(e) => setNewAddrPincode(e.target.value)}
                        placeholder="e.g. 226010"
                        className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-black"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="px-4 py-2 border border-neutral-300 rounded-xl text-xs font-bold text-neutral-600 hover:text-black"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-neutral-950 text-white rounded-xl text-xs font-bold hover:bg-neutral-800"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              {/* Address Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-black text-sm text-neutral-900">{addr.fullName}</span>
                        {addr.isDefault && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                            Default Address
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-600 leading-relaxed">
                        {addr.line1}
                        <br />
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                      <div className="text-xs text-neutral-500 mt-2 font-mono">
                        Phone: {addr.phone}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                      <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Serviceable Pincode</span>
                      </span>
                      {addresses.length > 1 && (
                        <button
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="text-xs text-neutral-400 hover:text-rose-600 font-medium"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Slide-Out Cart Drawer */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
      />

      {/* Footer */}
      <Footer />
    </div>
  );
}

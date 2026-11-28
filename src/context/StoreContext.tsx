"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { getProductBySlug } from "@/data/mock-products";
import { useAuth } from "./AuthContext";

export interface CartItemType {
  slug: string;
  ci: number; // color index
  size: number; // UK size e.g. 7, 8, 9
  qty: number;
}

export interface AddressType {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pin: string;
  def?: boolean;
}

export interface OrderType {
  no: string;
  date: string;
  status: "Placed" | "Processing" | "Shipped" | "Delivered";
  delivered?: string;
  pay: "upi" | "card" | "cod";
  items: CartItemType[];
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  courier?: string;
  awb?: string;
  addr: {
    name: string;
    phone?: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pin: string;
  };
}

interface StoreContextType {
  cart: CartItemType[];
  wish: string[];
  coupon: string | null;
  discountAmount: number;
  isCartOpen: boolean;
  toast: string | null;
  orders: OrderType[];
  addresses: AddressType[];
  openCart: () => void;
  closeCart: () => void;
  addToCart: (slug: string, ci: number, size: number, qty?: number) => void;
  updateQty: (slug: string, ci: number, size: number, qty: number) => void;
  removeFromCart: (slug: string, ci: number, size: number) => void;
  toggleWish: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  applyCoupon: (code: string) => { success: boolean; msg: string };
  removeCoupon: () => void;
  showToast: (msg: string) => void;
  addAddress: (addr: Omit<AddressType, "id">) => void;
  updateAddress: (id: string, addr: Partial<AddressType>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  placeOrder: (orderInfo: {
    addr: AddressType | OrderType["addr"];
    pay: "upi" | "card" | "cod";
  }) => Promise<{ success: boolean; orderNumber?: string; error?: string }>;
  cartTotals: {
    sub: number;
    count: number;
    couponDiscount: number;
    shipping: number;
    total: number;
    thresholdRemaining: number;
  };
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user, requireAuth } = useAuth();

  const [cart, setCart] = useState<CartItemType[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("xs_cart");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [wish, setWish] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["heritage-brogue", "cloud-runner", "canvas-hi"];
    try {
      const stored = localStorage.getItem("xs_wish");
      return stored ? JSON.parse(stored) : ["heritage-brogue", "cloud-runner", "canvas-hi"];
    } catch {
      return ["heritage-brogue", "cloud-runner", "canvas-hi"];
    }
  });

  const [coupon, setCoupon] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem("xs_coupon") || null;
    } catch {
      return null;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderType[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("xs_orders");
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return [
      {
        no: "XS-2026-433580",
        date: "2026-11-26",
        status: "Shipped",
        pay: "card",
        items: [{ slug: "court-low", ci: 0, size: 9, qty: 1 }],
        subtotal: 5999,
        discount: 0,
        delivery: 0,
        total: 5999,
        courier: "Delhivery",
        awb: "1490 2231 8876",
        addr: {
          name: "Rahul Sharma",
          line1: "B-24, Vibhuti Khand",
          line2: "Gomti Nagar",
          city: "Lucknow",
          state: "Uttar Pradesh",
          pin: "226010",
        },
      },
      {
        no: "XS-2026-418203",
        date: "2026-11-12",
        status: "Delivered",
        delivered: "2026-11-16",
        pay: "upi",
        items: [{ slug: "metro-derby", ci: 0, size: 9, qty: 1 }],
        subtotal: 3499,
        discount: 0,
        delivery: 0,
        total: 3499,
        addr: {
          name: "Rahul Sharma",
          line1: "4th Floor, Halwasiya Court",
          line2: "Hazratganj",
          city: "Lucknow",
          state: "Uttar Pradesh",
          pin: "226001",
        },
      },
      {
        no: "XS-2026-402117",
        date: "2026-10-21",
        status: "Delivered",
        delivered: "2026-10-25",
        pay: "cod",
        items: [
          { slug: "kolhapuri-sandal", ci: 0, size: 9, qty: 1 },
          { slug: "pool-slide", ci: 0, size: 9, qty: 1 },
        ],
        subtotal: 3298,
        discount: 0,
        delivery: 0,
        total: 3298,
        addr: {
          name: "Rahul Sharma",
          line1: "B-24, Vibhuti Khand",
          line2: "Gomti Nagar",
          city: "Lucknow",
          state: "Uttar Pradesh",
          pin: "226010",
        },
      },
    ];
  });

  const [addresses, setAddresses] = useState<AddressType[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("xs_addr");
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return [
      {
        id: "a1",
        label: "Home",
        name: "Rahul Sharma",
        phone: "9876543210",
        line1: "B-24, Vibhuti Khand",
        line2: "Gomti Nagar",
        city: "Lucknow",
        state: "Uttar Pradesh",
        pin: "226010",
        def: true,
      },
      {
        id: "a2",
        label: "Work",
        name: "Rahul Sharma",
        phone: "9876543210",
        line1: "4th Floor, Halwasiya Court",
        line2: "Hazratganj",
        city: "Lucknow",
        state: "Uttar Pradesh",
        pin: "226001",
        def: false,
      },
    ];
  });

  // Persist to local storage
  useEffect(() => {
    localStorage.setItem("xs_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("xs_wish", JSON.stringify(wish));
  }, [wish]);

  useEffect(() => {
    if (coupon) localStorage.setItem("xs_coupon", coupon);
    else localStorage.removeItem("xs_coupon");
  }, [coupon]);

  useEffect(() => {
    localStorage.setItem("xs_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem("xs_addr", JSON.stringify(addresses));
  }, [addresses]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  // Cart totals calculation
  let subtotal = 0;
  let totalCount = 0;
  for (const item of cart) {
    const prod = getProductBySlug(item.slug);
    if (prod) {
      subtotal += prod.price * item.qty;
      totalCount += item.qty;
    }
  }

  let couponDiscount = 0;
  if (coupon === "XTREME10") {
    couponDiscount = Math.round(subtotal * 0.1);
  }

  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const grandTotal = Math.max(0, subtotal - couponDiscount + shipping);
  const thresholdRemaining = Math.max(0, 999 - (subtotal - couponDiscount));

  // Gated Add To Cart
  const addToCart = (slug: string, ci: number, size: number, qty = 1) => {
    const performAdd = () => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.slug === slug && item.ci === ci && item.size === size
        );
        if (idx > -1) {
          const updated = [...prev];
          updated[idx].qty += qty;
          return updated;
        }
        return [...prev, { slug, ci, size, qty }];
      });
      const prod = getProductBySlug(slug);
      showToast(`Added ${prod?.name || "item"} (UK ${size}) to bag`);
      setIsCartOpen(true);
    };

    requireAuth(performAdd, "Sign up to add items to your shopping bag");
  };

  const updateQty = (slug: string, ci: number, size: number, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter(
          (item) => !(item.slug === slug && item.ci === ci && item.size === size)
        );
      }
      return prev.map((item) =>
        item.slug === slug && item.ci === ci && item.size === size
          ? { ...item, qty }
          : item
      );
    });
  };

  const removeFromCart = (slug: string, ci: number, size: number) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.slug === slug && item.ci === ci && item.size === size)
      )
    );
    showToast("Removed from bag");
  };

  // Gated Wishlist Toggle
  const toggleWish = (slug: string) => {
    const performToggle = () => {
      setWish((prev) => {
        const isSaved = prev.includes(slug);
        const prod = getProductBySlug(slug);
        if (isSaved) {
          showToast(`Removed ${prod?.name || "pair"} from wishlist`);
          return prev.filter((s) => s !== slug);
        } else {
          showToast(`Saved ${prod?.name || "pair"} to wishlist ❤️`);
          return [...prev, slug];
        }
      });
    };

    requireAuth(performToggle, "Sign up with name, email and phone to like and save shoes");
  };

  const isWishlisted = (slug: string) => wish.includes(slug);

  const applyCoupon = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === "XTREME10") {
      setCoupon("XTREME10");
      showToast("Coupon XTREME10 applied! 10% off.");
      return { success: true, msg: "10% off applied" };
    }
    return { success: false, msg: "Invalid coupon code. Try XTREME10" };
  };

  const removeCoupon = () => {
    setCoupon(null);
    showToast("Coupon removed");
  };

  // Address helpers
  const addAddress = (addr: Omit<AddressType, "id">) => {
    const id = "a" + Date.now();
    const newAddr: AddressType = { ...addr, id };
    if (newAddr.def) {
      setAddresses((prev) => [...prev.map((a) => ({ ...a, def: false })), newAddr]);
    } else {
      setAddresses((prev) => [...prev, newAddr]);
    }
    showToast("Address saved");
  };

  const updateAddress = (id: string, partial: Partial<AddressType>) => {
    setAddresses((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...partial } : a))
    );
    showToast("Address updated");
  };

  const deleteAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast("Address deleted");
  };

  const setDefaultAddress = (id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, def: a.id === id }))
    );
    showToast("Default address updated");
  };

  // Place Order (Client + Backend validation)
  const placeOrder = async (orderInfo: {
    addr: AddressType | OrderType["addr"];
    pay: "upi" | "card" | "cod";
  }): Promise<{ success: boolean; orderNumber?: string; error?: string }> => {
    if (cart.length === 0) {
      return { success: false, error: "Your bag is empty" };
    }

    const orderNumber = `XS-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const newOrder: OrderType = {
      no: orderNumber,
      date: new Date().toISOString().split("T")[0],
      status: "Placed",
      pay: orderInfo.pay,
      items: [...cart],
      subtotal,
      discount: couponDiscount,
      delivery: shipping,
      total: grandTotal,
      courier: "Delhivery",
      awb: `${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)} ${Math.floor(1000 + Math.random() * 9000)}`,
      addr: {
        name: orderInfo.addr.name || user?.fullName || "Customer",
        phone: orderInfo.addr.phone || user?.phone || "9876543210",
        line1: orderInfo.addr.line1,
        line2: orderInfo.addr.line2,
        city: orderInfo.addr.city,
        state: orderInfo.addr.state,
        pin: orderInfo.addr.pin,
      },
    };

    // Save order in backend API
    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      });
    } catch {
      // Continue with local placement if network offline
    }

    // Update state
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setCoupon(null);

    return { success: true, orderNumber };
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        wish,
        coupon,
        discountAmount: couponDiscount,
        isCartOpen,
        toast,
        orders,
        addresses,
        openCart,
        closeCart,
        addToCart,
        updateQty,
        removeFromCart,
        toggleWish,
        isWishlisted,
        applyCoupon,
        removeCoupon,
        showToast,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        placeOrder,
        cartTotals: {
          sub: subtotal,
          count: totalCount,
          couponDiscount,
          shipping,
          total: grandTotal,
          thresholdRemaining,
        },
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}

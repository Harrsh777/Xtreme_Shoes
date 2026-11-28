"use client";

import React, { createContext, useContext, useState, useRef } from "react";
import { UserProfile } from "@/types";

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isAuthModalOpen: boolean;
  authModalReason: string;
  signup: (fullName: string, email: string, phone: string) => Promise<boolean>;
  logout: () => void;
  openAuthModal: (reason?: string, pendingAction?: () => void) => void;
  closeAuthModal: () => void;
  requireAuth: (action: () => void, reason?: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const stored = localStorage.getItem("xtreme_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState("");
  const pendingActionRef = useRef<(() => void) | null>(null);

  const signup = async (fullName: string, email: string, phone: string): Promise<boolean> => {
    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      fullName,
      email,
      phone,
      createdAt: new Date().toISOString(),
    };

    setUser(newUser);
    localStorage.setItem("xtreme_user", JSON.stringify(newUser));

    // Also register lead into visitors/leads database seamlessly
    try {
      await fetch("/api/visitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          source: "customer_signup_gate",
        }),
      });
    } catch {
      // Ignore background lead sync failure
    }

    setIsAuthModalOpen(false);

    // Execute any queued action (e.g. Add to Cart or Like)
    if (pendingActionRef.current) {
      pendingActionRef.current();
      pendingActionRef.current = null;
    }

    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("xtreme_user");
  };

  const openAuthModal = (reason = "Please sign up to continue", pendingAction?: () => void) => {
    setAuthModalReason(reason);
    if (pendingAction) {
      pendingActionRef.current = pendingAction;
    }
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    pendingActionRef.current = null;
  };

  const requireAuth = (action: () => void, reason = "Sign up to add items to your cart"): boolean => {
    if (user) {
      action();
      return true;
    }
    openAuthModal(reason, action);
    return false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAuthModalOpen,
        authModalReason,
        signup,
        logout,
        openAuthModal,
        closeAuthModal,
        requireAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

"use client";

// CartContext — the shopping cart lives in localStorage as an array of product ids.
// It deliberately keeps the SAME key ("cart") and the same string[] format that
// /checkout and /payment/success already read, so checkout keeps working unchanged.
import { createContext, useContext, useEffect, useState } from "react";

const CART_KEY = "cart";

type CartContextValue = {
  ids: string[]; // product ids currently in the cart
  count: number; // how many items (drives the navbar badge)
  add: (id: string) => boolean; // returns false when the product is already in the cart
  remove: (id: string) => void;
  replace: (ids: string[]) => void; // used by "Buy Now" (checkout just this one item)
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

// Never let a corrupted localStorage value crash the app.
function readCart(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);

  // Start empty on the server (localStorage does not exist there) and load on mount,
  // so the first client render matches the server render — no hydration warning.
  useEffect(() => {
    setIds(readCart());
  }, []);

  function save(next: string[]) {
    setIds(next);
    localStorage.setItem(CART_KEY, JSON.stringify(next));
  }

  // Mutations read localStorage fresh every time. Other pages (/checkout,
  // /payment/success) also write to that key, so this keeps us in sync with them.
  const value: CartContextValue = {
    ids,
    count: ids.length,
    add(id) {
      const current = readCart();
      if (current.includes(id)) return false; // no duplicate digital products
      save([...current, id]);
      return true;
    },
    remove(id) {
      save(readCart().filter((x) => x !== id));
    },
    replace(next) {
      save(next);
    },
    clear() {
      save([]);
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Always use this — it fails loudly if the provider is missing.
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

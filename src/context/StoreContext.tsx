import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { readStorage, writeStorage } from '../lib/storage';
import type { QuoteDraftLine } from '../types';

const WISHLIST_KEY = 'wishlist:v1';
const COMPARE_KEY = 'compare:v1';
const QUOTE_KEY = 'quote-draft:v1';
export const MAX_COMPARE = 4;

interface StoreContextValue {
  wishlist: string[];
  compare: string[];
  quoteDraft: QuoteDraftLine[];
  wishlistCount: number;
  compareCount: number;
  quoteCount: number;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => boolean;
  isCompared: (productId: string) => boolean;
  toggleCompare: (productId: string) => 'added' | 'removed' | 'limit';
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  addToQuote: (productId: string, qty?: number) => 'added' | 'updated';
  updateQuoteQty: (productId: string, qty: number) => void;
  removeFromQuote: (productId: string) => void;
  clearQuoteDraft: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readLines(key: string): QuoteDraftLine[] {
  const raw = readStorage<unknown>(key, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is QuoteDraftLine =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as QuoteDraftLine).productId === 'string' &&
        typeof (item as QuoteDraftLine).qty === 'number' &&
        Number.isFinite((item as QuoteDraftLine).qty) &&
        (item as QuoteDraftLine).qty > 0,
    )
    .map((item) => ({ productId: item.productId, qty: Math.floor(item.qty) }));
}

function readIds(key: string): string[] {
  const raw = readStorage<unknown>(key, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === 'string');
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<string[]>(() => readIds(WISHLIST_KEY));
  const [compare, setCompare] = useState<string[]>(() => readIds(COMPARE_KEY).slice(0, MAX_COMPARE));
  const [quoteDraft, setQuoteDraft] = useState<QuoteDraftLine[]>(() => readLines(QUOTE_KEY));

  useEffect(() => {
    writeStorage(WISHLIST_KEY, wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeStorage(COMPARE_KEY, compare);
  }, [compare]);

  useEffect(() => {
    writeStorage(QUOTE_KEY, quoteDraft);
  }, [quoteDraft]);

  const isWishlisted = (productId: string): boolean => wishlist.includes(productId);

  const toggleWishlist = (productId: string): boolean => {
    if (wishlist.includes(productId)) {
      setWishlist(wishlist.filter((id) => id !== productId));
      return false;
    }
    setWishlist([...wishlist, productId]);
    return true;
  };

  const isCompared = (productId: string): boolean => compare.includes(productId);

  const toggleCompare = (productId: string): 'added' | 'removed' | 'limit' => {
    if (compare.includes(productId)) {
      setCompare(compare.filter((id) => id !== productId));
      return 'removed';
    }
    if (compare.length >= MAX_COMPARE) return 'limit';
    setCompare([...compare, productId]);
    return 'added';
  };

  const removeFromCompare = (productId: string): void => {
    setCompare((prev) => prev.filter((id) => id !== productId));
  };

  const clearCompare = (): void => {
    setCompare([]);
  };

  const addToQuote = (productId: string, qty = 1): 'added' | 'updated' => {
    const existing = quoteDraft.find((line) => line.productId === productId);
    if (existing) {
      setQuoteDraft(quoteDraft.map((line) => (line.productId === productId ? { ...line, qty: line.qty + qty } : line)));
      return 'updated';
    }
    setQuoteDraft([...quoteDraft, { productId, qty }]);
    return 'added';
  };

  const updateQuoteQty = (productId: string, qty: number): void => {
    if (qty <= 0) {
      setQuoteDraft((prev) => prev.filter((line) => line.productId !== productId));
      return;
    }
    setQuoteDraft((prev) =>
      prev.map((line) => (line.productId === productId ? { ...line, qty: Math.max(1, Math.floor(qty)) } : line)),
    );
  };

  const removeFromQuote = (productId: string): void => {
    setQuoteDraft((prev) => prev.filter((line) => line.productId !== productId));
  };

  const clearQuoteDraft = (): void => {
    setQuoteDraft([]);
  };

  const value: StoreContextValue = {
    wishlist,
    compare,
    quoteDraft,
    wishlistCount: wishlist.length,
    compareCount: compare.length,
    quoteCount: quoteDraft.reduce((sum, line) => sum + line.qty, 0),
    isWishlisted,
    toggleWishlist,
    isCompared,
    toggleCompare,
    removeFromCompare,
    clearCompare,
    addToQuote,
    updateQuoteQty,
    removeFromQuote,
    clearQuoteDraft,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

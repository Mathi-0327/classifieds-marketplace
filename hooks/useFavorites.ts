"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";

export function useFavorites() {
  const { data: session } = useSession();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!session?.user) {
      setFavoriteIds(new Set());
      return;
    }
    try {
      setLoading(true);
      const res = await fetch("/api/favorites");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const ids = new Set<string>(json.data.map((p: any) => p.id));
        setFavoriteIds(ids);
      }
    } catch (err) {
      console.error("Failed to fetch favorites", err);
    } finally {
      setLoading(false);
    }
  }, [session?.user]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const toggleFavorite = async (productId: string) => {
    if (!session?.user) {
      return { requiresAuth: true };
    }

    const isFav = favoriteIds.has(productId);

    // Optimistic update
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (isFav) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });

    try {
      if (isFav) {
        await fetch(`/api/favorites/${productId}`, { method: "DELETE" });
      } else {
        await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
      }
      return { success: true, isFavorited: !isFav };
    } catch (err) {
      // Revert optimistic update
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (isFav) {
          next.add(productId);
        } else {
          next.delete(productId);
        }
        return next;
      });
      return { success: false, error: err };
    }
  };

  return {
    favoriteIds,
    isFavorited: (productId: string) => favoriteIds.has(productId),
    toggleFavorite,
    loading,
    refresh: fetchFavorites,
  };
}

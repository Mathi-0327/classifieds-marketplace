"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ProductWithImagesAndSeller } from "@/types";
import { ProductGrid } from "@/components/products/ProductGrid";
import { useFavorites } from "@/hooks/useFavorites";
import { useAuth } from "@/hooks/useAuth";
import { Heart, Compass, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function FavoritesPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [favorites, setFavorites] = useState<ProductWithImagesAndSeller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFavorites() {
      if (!isAuthenticated) return;
      try {
        setLoading(true);
        const res = await fetch("/api/favorites");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setFavorites(json.data);
        }
      } catch (err) {
        console.error("Failed to load favorites", err);
      } finally {
        setLoading(false);
      }
    }

    if (!isLoading) {
      loadFavorites();
    }
  }, [isAuthenticated, isLoading]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200/80 dark:border-gray-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              My Saved Favorites
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            Keep track of items you are interested in and compare prices.
          </p>
        </div>

        <Link href="/products">
          <Button variant="outline" size="sm" leftIcon={<Compass className="w-4 h-4" />}>
            Discover More Deals
          </Button>
        </Link>
      </div>

      {/* Grid */}
      <ProductGrid
        products={favorites}
        loading={loading}
        emptyTitle="No saved favorites yet"
        emptyDescription="When you find an item you like, click the heart icon on any product card to save it here."
      />
    </div>
  );
}

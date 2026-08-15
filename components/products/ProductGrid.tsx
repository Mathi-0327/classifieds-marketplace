import React from "react";
import { ProductWithImagesAndSeller } from "@/types";
import { ProductCard } from "./ProductCard";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { PackageOpen, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export interface ProductGridProps {
  products: ProductWithImagesAndSeller[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onClearFilters?: () => void;
}

export function ProductGrid({
  products,
  loading = false,
  emptyTitle = "No listings found",
  emptyDescription = "Try adjusting your search criteria, clearing filters, or browsing other categories.",
  onClearFilters,
}: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-gray-300 dark:border-gray-800 p-12 text-center flex flex-col items-center justify-center max-w-lg mx-auto my-8">
        <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
          <PackageOpen className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1.5">{emptyTitle}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
          {emptyDescription}
        </p>
        <div className="flex items-center gap-3">
          {onClearFilters && (
            <Button variant="outline" size="sm" onClick={onClearFilters}>
              Reset All Filters
            </Button>
          )}
          <Link href="/sell">
            <Button variant="accent" size="sm" leftIcon={<Sparkles className="w-4 h-4" />}>
              List Your Item
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

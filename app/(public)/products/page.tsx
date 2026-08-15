"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProductWithImagesAndSeller } from "@/types";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductFilters, CategoryOption, FilterState } from "@/components/products/ProductFilters";
import { Button } from "@/components/ui/Button";
import { useDebounce } from "@/hooks/useDebouncedSearch";
import { ChevronLeft, ChevronRight } from "lucide-react";

function ProductsCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [products, setProducts] = useState<ProductWithImagesAndSeller[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(parseInt(searchParams.get("page") || "1", 10));
  const [totalPages, setTotalPages] = useState(1);

  // Initialize filters from searchParams
  const [filters, setFilters] = useState<FilterState>({
    q: searchParams.get("q") || "",
    category: searchParams.get("category") || "all",
    condition: searchParams.get("condition") || "all",
    location: searchParams.get("location") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sort: searchParams.get("sort") || "newest",
  });

  const debouncedQuery = useDebounce(filters.q, 400);
  const debouncedLocation = useDebounce(filters.location, 400);
  const debouncedMinPrice = useDebounce(filters.minPrice, 400);
  const debouncedMaxPrice = useDebounce(filters.maxPrice, 400);

  // Fetch categories once
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch("/api/admin/categories");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setCategories(json.data);
        }
      } catch (err) {
        console.error("Failed to load categories", err);
      }
    }
    fetchCategories();
  }, []);

  // Fetch products when filters / page changes
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
      if (filters.category !== "all") params.set("category", filters.category);
      if (filters.condition !== "all") params.set("condition", filters.condition);
      if (debouncedLocation.trim()) params.set("location", debouncedLocation.trim());
      if (debouncedMinPrice.trim()) params.set("minPrice", debouncedMinPrice.trim());
      if (debouncedMaxPrice.trim()) params.set("maxPrice", debouncedMaxPrice.trim());
      if (filters.sort !== "newest") params.set("sort", filters.sort);
      params.set("page", page.toString());
      params.set("pageSize", "12");

      const res = await fetch(`/api/products?${params.toString()}`);
      const json = await res.json();

      if (json.success) {
        setProducts(json.data.items);
        setTotal(json.data.total);
        setTotalPages(json.data.totalPages || 1);
      }
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false);
    }
  }, [
    debouncedQuery,
    filters.category,
    filters.condition,
    debouncedLocation,
    debouncedMinPrice,
    debouncedMaxPrice,
    filters.sort,
    page,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1); // Reset to page 1 on filter change
  };

  const handleResetFilters = () => {
    setFilters({
      q: "",
      category: "all",
      condition: "all",
      location: "",
      minPrice: "",
      maxPrice: "",
      sort: "newest",
    });
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          Explore Classifieds
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Browse verified used products, electronics, vehicles, furniture, and more.
        </p>
      </div>

      {/* Filter Panel */}
      <ProductFilters
        categories={categories}
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
        totalResults={total}
      />

      {/* Product Grid */}
      <ProductGrid
        products={products}
        loading={loading}
        onClearFilters={handleResetFilters}
      />

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6 border-t border-gray-200/80 dark:border-gray-800/80">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            Previous
          </Button>

          <span className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300">
            Page {page} of {totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default function ProductsMarketplacePage() {
  return (
    <Suspense fallback={<div className="min-h-[70vh] flex items-center justify-center">Loading marketplace...</div>}>
      <ProductsCatalog />
    </Suspense>
  );
}

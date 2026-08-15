"use client";

import React, { useState } from "react";
import { Search, SlidersHorizontal, RotateCcw, Filter } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export interface FilterState {
  q: string;
  category: string;
  condition: string;
  location: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
}

export interface ProductFiltersProps {
  categories: CategoryOption[];
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: string) => void;
  onReset: () => void;
  totalResults?: number;
}

export function ProductFilters({
  categories,
  filters,
  onFilterChange,
  onReset,
  totalResults,
}: ProductFiltersProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const conditions = [
    { value: "all", label: "All Conditions" },
    { value: "NEW", label: "Brand New" },
    { value: "LIKE_NEW", label: "Like New" },
    { value: "GOOD", label: "Good" },
    { value: "FAIR", label: "Fair" },
  ];

  const sortOptions = [
    { value: "newest", label: "Newest First" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "popular", label: "Most Viewed" },
  ];

  const hasActiveFilters =
    filters.q !== "" ||
    filters.category !== "all" ||
    filters.condition !== "all" ||
    filters.location !== "" ||
    filters.minPrice !== "" ||
    filters.maxPrice !== "" ||
    filters.sort !== "newest";

  return (
    <div className="flex flex-col gap-4 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-3xl border border-gray-200/80 dark:border-gray-800/80 p-5 shadow-sm">
      {/* Top Search & Action Bar */}
      <div className="flex flex-col md:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="w-full md:flex-1">
          <Input
            placeholder="Search electronics, vehicles, furniture, etc..."
            leftIcon={<Search className="w-4 h-4" />}
            value={filters.q}
            onChange={(e) => onFilterChange("q", e.target.value)}
          />
        </div>

        {/* Sort Select */}
        <div className="w-full md:w-56 shrink-0">
          <Select
            value={filters.sort}
            onChange={(e) => onFilterChange("sort", e.target.value)}
            options={sortOptions}
          />
        </div>

        {/* Mobile Filter Toggle */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="md:hidden flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-200"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters {hasActiveFilters && "(Active)"}
          </button>

          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={onReset}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              className="shrink-0"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Categories Horizontal Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar border-t border-gray-100 dark:border-gray-800/80 pt-3">
        <button
          onClick={() => onFilterChange("category", "all")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
            filters.category === "all"
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => {
          const isActive = filters.category === cat.slug;
          return (
            <button
              key={cat.id}
              onClick={() => onFilterChange("category", cat.slug)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm font-bold"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Advanced Filter Row (Desktop always visible, Mobile expandable) */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-3 border-t border-gray-100 dark:border-gray-800/80 ${
          mobileExpanded ? "block" : "hidden md:grid"
        }`}
      >
        {/* Condition Filter */}
        <Select
          label="Condition"
          value={filters.condition}
          onChange={(e) => onFilterChange("condition", e.target.value)}
          options={conditions}
        />

        {/* Location Filter */}
        <Input
          label="Location / City"
          placeholder="e.g. Austin, TX"
          value={filters.location}
          onChange={(e) => onFilterChange("location", e.target.value)}
        />

        {/* Price Min */}
        <Input
          label="Min Price (₹)"
          type="number"
          placeholder="0"
          value={filters.minPrice}
          onChange={(e) => onFilterChange("minPrice", e.target.value)}
        />

        {/* Price Max */}
        <Input
          label="Max Price (₹)"
          type="number"
          placeholder="No limit"
          value={filters.maxPrice}
          onChange={(e) => onFilterChange("maxPrice", e.target.value)}
        />
      </div>

      {/* Results Count Bar */}
      {totalResults !== undefined && (
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-gray-800">
          <span>
            Found <strong className="text-gray-900 dark:text-white font-bold">{totalResults}</strong> listings
          </span>
          {hasActiveFilters && (
            <span className="text-indigo-600 dark:text-indigo-400 font-medium">
              Filtered results
            </span>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatRelativeTime, formatProductStatus } from "@/utils/formatters";
import { useToast } from "@/components/ui/ToastContext";
import { useDebounce } from "@/hooks/useDebouncedSearch";
import { Package, Search, ExternalLink, RotateCcw, Trash2, ShieldAlert } from "lucide-react";

export default function AdminProductsPage() {
  const { success, error: toastError } = useToast();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const debouncedSearch = useDebounce(search, 300);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (categoryFilter !== "ALL") params.set("categoryId", categoryFilter);

      const res = await fetch(`/api/admin/products?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setProducts(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load products for admin", err);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, categoryFilter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    async function loadCats() {
      try {
        const res = await fetch("/api/admin/categories");
        const json = await res.json();
        if (json.success) setCategories(json.data || []);
      } catch (err) {
        console.error(err);
      }
    }
    loadCats();
  }, []);

  const handleSetStatus = async (productId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to update product status.");
      }

      success(`Product marked as ${newStatus}.`, "Updated");
      fetchProducts();
    } catch (err: any) {
      toastError(err.message || "Failed to update status.", "Error");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <Sidebar type="admin" />

        <div className="flex-1 flex flex-col gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Product Moderation Queue
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Review published ads, remove violating content, or restore removed listings.
            </p>
          </div>

          {/* Filters */}
          <Card className="p-4 flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <Input
                placeholder="Search listing title, description, or seller name..."
                leftIcon={<Search className="w-4 h-4" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="w-full md:w-44">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: "ALL", label: "All Statuses" },
                  { value: "ACTIVE", label: "Active" },
                  { value: "SOLD", label: "Sold" },
                  { value: "DRAFT", label: "Draft" },
                  { value: "REMOVED", label: "Removed" },
                ]}
              />
            </div>
            <div className="w-full md:w-44">
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </Card>

          {/* Table */}
          <Card className="overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : products.length === 0 ? (
              <div className="p-12 text-center text-gray-400">
                <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No products found matching filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/60 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 dark:border-gray-800">
                    <tr>
                      <th className="px-6 py-4">Product</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Seller</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {products.map((p) => {
                      const statusBadge = formatProductStatus(p.status);

                      return (
                        <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100"}
                                alt={p.title}
                                className="w-11 h-11 rounded-xl object-cover border shrink-0"
                              />
                              <div className="min-w-0 max-w-xs">
                                <Link
                                  href={`/products/${p.id}`}
                                  target="_blank"
                                  className="font-bold text-gray-900 dark:text-white hover:text-indigo-600 truncate block"
                                >
                                  {p.title}
                                </Link>
                                <span className="text-[11px] text-gray-400">
                                  {formatRelativeTime(p.createdAt)}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs font-medium text-gray-600 dark:text-gray-300">
                            {p.category?.name}
                          </td>
                          <td className="px-6 py-4 text-xs">
                            <p className="font-bold text-gray-900 dark:text-white">{p.seller?.name}</p>
                            <p className="text-gray-400">{p.seller?.email}</p>
                          </td>
                          <td className="px-6 py-4 font-bold text-indigo-600 dark:text-indigo-400">
                            {formatCurrency(p.price)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusBadge.bg} ${statusBadge.color}`}>
                              {statusBadge.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Link href={`/products/${p.id}`} target="_blank">
                                <Button variant="ghost" size="icon" title="View Listing">
                                  <ExternalLink className="w-4 h-4" />
                                </Button>
                              </Link>

                              {p.status !== "REMOVED" ? (
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => handleSetStatus(p.id, "REMOVED")}
                                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                                >
                                  Remove
                                </Button>
                              ) : (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleSetStatus(p.id, "ACTIVE")}
                                  leftIcon={<RotateCcw className="w-3.5 h-3.5 text-emerald-500" />}
                                >
                                  Restore
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatRelativeTime, formatConditionLabel, formatProductStatus } from "@/utils/formatters";
import { useToast } from "@/components/ui/ToastContext";
import {
  Package,
  PlusCircle,
  Eye,
  Heart,
  MessageSquare,
  Edit,
  Trash2,
  CheckCircle,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";

export default function SellerListingsPage() {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState("ALL");
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchListings = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const statusParam = activeTab === "ALL" ? "" : `&status=${activeTab}`;
      const res = await fetch(`/api/products?sellerId=${user.id}${statusParam}&pageSize=50`);
      const json = await res.json();
      if (json.success) {
        setListings(json.data.items || []);
      }
    } catch (err) {
      console.error("Failed to fetch seller listings", err);
    } finally {
      setLoading(false);
    }
  }, [user, activeTab]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleMarkSold = async (productId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "SOLD" ? "ACTIVE" : "SOLD";
      const res = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to update status.");
      }

      success(
        newStatus === "SOLD" ? "Listing marked as Sold!" : "Listing reactivated!",
        "Status Updated"
      );
      fetchListings();
    } catch (err: any) {
      toastError(err.message || "Failed to update listing status.", "Error");
    }
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/products/${productToDelete.id}`, {
        method: "DELETE",
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to delete listing.");
      }

      success("Listing has been removed.", "Deleted");
      setDeleteModalOpen(false);
      setProductToDelete(null);
      fetchListings();
    } catch (err: any) {
      toastError(err.message || "Failed to delete listing.", "Error");
    } finally {
      setActionLoading(false);
    }
  };

  const tabs = [
    { id: "ALL", label: "All Items" },
    { id: "ACTIVE", label: "Active" },
    { id: "SOLD", label: "Sold" },
    { id: "REMOVED", label: "Removed" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <Sidebar type="seller" />

        <div className="flex-1 flex flex-col gap-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                My Inventory & Listings
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                Manage status, edit prices, or mark products as sold.
              </p>
            </div>

            <Link href="/sell">
              <Button variant="accent" size="sm" leftIcon={<PlusCircle className="w-4 h-4" />}>
                Post New Item
              </Button>
            </Link>
          </div>

          {/* Status Tabs */}
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

          {/* Listings List */}
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-24 w-full rounded-2xl" />
              <Skeleton className="h-24 w-full rounded-2xl" />
            </div>
          ) : listings.length === 0 ? (
            <Card className="p-12 text-center flex flex-col items-center justify-center">
              <Package className="w-12 h-12 text-gray-400 mb-3 opacity-60" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">No listings found</h3>
              <p className="text-xs text-gray-500 max-w-sm mt-1 mb-6">
                You do not have any items matching the selected "{activeTab}" filter.
              </p>
              <Link href="/sell">
                <Button variant="accent" size="sm">Create a Listing</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-3.5">
              {listings.map((product) => {
                const statusBadge = formatProductStatus(product.status);
                const conditionBadge = formatConditionLabel(product.condition);

                return (
                  <Card key={product.id} className="p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-indigo-500/30">
                    <div className="flex items-center gap-4 flex-1">
                      <img
                        src={product.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"}
                        alt={product.title}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover shrink-0 border border-gray-200 dark:border-gray-800"
                      />

                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${statusBadge.bg} ${statusBadge.color}`}>
                            {statusBadge.label}
                          </span>
                          <span className="text-xs text-gray-400">
                            {product.category?.name}
                          </span>
                        </div>

                        <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white truncate">
                          {product.title}
                        </h3>

                        <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
                          <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                            {formatCurrency(product.price)}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" /> {product.views || 0}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3 text-rose-500" /> {product._count?.favorites || 0}
                          </span>
                          <span>•</span>
                          <span>{formatRelativeTime(product.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-gray-100 dark:border-gray-800">
                      <Link href={`/products/${product.id}`} target="_blank">
                        <Button variant="ghost" size="icon" title="View Public Listing">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </Link>

                      <Link href={`/seller/listings/${product.id}/edit`}>
                        <Button variant="outline" size="sm" leftIcon={<Edit className="w-3.5 h-3.5" />}>
                          Edit
                        </Button>
                      </Link>

                      <Button
                        variant={product.status === "SOLD" ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => handleMarkSold(product.id, product.status)}
                        leftIcon={<CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
                      >
                        {product.status === "SOLD" ? "Mark Active" : "Mark Sold"}
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        title="Delete listing"
                        onClick={() => {
                          setProductToDelete(product);
                          setDeleteModalOpen(true);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Remove Listing"
        description="Are you sure you want to remove this product?"
      >
        <div className="space-y-4">
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl flex items-start gap-3 text-rose-800 dark:text-rose-300 text-xs">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <p>
              This will remove "<strong>{productToDelete?.title}</strong>" from public discovery. You can restore or delete it permanently anytime.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={actionLoading}
              onClick={confirmDelete}
            >
              Confirm Removal
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

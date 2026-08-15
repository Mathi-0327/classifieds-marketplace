"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate, formatRelativeTime } from "@/utils/formatters";
import { useToast } from "@/components/ui/ToastContext";
import {
  Flag,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Ban,
  Trash2,
  Shield,
  Eye,
} from "lucide-react";

export default function AdminReportsPage() {
  const { success, error: toastError } = useToast();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [reasonFilter, setReasonFilter] = useState("ALL");

  // Investigation Modal
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [investigateOpen, setInvestigateOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (reasonFilter !== "ALL") params.set("reason", reasonFilter);

      const res = await fetch(`/api/admin/reports?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setReports(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load reports", err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, reasonFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleUpdateStatus = async (reportId: string, status: string) => {
    try {
      setActionLoading(true);
      const res = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to update report status.");
      }

      success(`Report marked as ${status}.`, "Status Updated");
      setInvestigateOpen(false);
      fetchReports();
    } catch (err: any) {
      toastError(err.message || "Failed to update report.", "Error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveListing = async (productId: string) => {
    if (!confirm("Are you sure you want to remove this listing from the marketplace?")) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "REMOVED" }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to remove listing.");
      }

      success("Listing has been removed from marketplace.", "Product Moderated");
      if (selectedReport) {
        await handleUpdateStatus(selectedReport.id, "RESOLVED");
      }
    } catch (err: any) {
      toastError(err.message || "Failed to remove product.", "Error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSuspendSeller = async (sellerId: string) => {
    if (!confirm("Are you sure you want to suspend this seller's account?")) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/admin/users/${sellerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSuspended: true }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to suspend seller.");
      }

      success("Seller account has been suspended.", "User Suspended");
      if (selectedReport) {
        await handleUpdateStatus(selectedReport.id, "RESOLVED");
      }
    } catch (err: any) {
      toastError(err.message || "Failed to suspend seller.", "Error");
    } finally {
      setActionLoading(false);
    }
  };

  const openInvestigate = (report: any) => {
    setSelectedReport(report);
    setInvestigateOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <Sidebar type="admin" />

        <div className="flex-1 flex flex-col gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Community Moderation & Reports Queue
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Investigate flagged advertisements, fraud alerts, and copyright or spam claims.
            </p>
          </div>

          {/* Filters */}
          <Card className="p-4 flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: "ALL", label: "All Statuses" },
                  { value: "PENDING", label: "Pending Investigation" },
                  { value: "REVIEWED", label: "Under Review" },
                  { value: "RESOLVED", label: "Resolved" },
                  { value: "DISMISSED", label: "Dismissed" },
                ]}
              />
            </div>
            <div className="flex-1">
              <Select
                value={reasonFilter}
                onChange={(e) => setReasonFilter(e.target.value)}
                options={[
                  { value: "ALL", label: "All Violation Types" },
                  { value: "FRAUD", label: "Fraud / Scam" },
                  { value: "SPAM", label: "Spam / Duplicates" },
                  { value: "FAKE_PRODUCT", label: "Counterfeit Goods" },
                  { value: "INAPPROPRIATE", label: "Inappropriate Content" },
                  { value: "INCORRECT_INFO", label: "Misleading Info" },
                  { value: "OTHER", label: "Other" },
                ]}
              />
            </div>
          </Card>

          {/* Reports Table */}
          <Card className="overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : reports.length === 0 ? (
              <div className="p-12 text-center text-gray-400">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2 opacity-60" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Clean Moderation Queue!</h3>
                <p className="text-xs mt-1">No reports matching the selected filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/60 text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 dark:border-gray-800">
                    <tr>
                      <th className="px-6 py-4">Reported Product</th>
                      <th className="px-6 py-4">Violation Reason</th>
                      <th className="px-6 py-4">Reported By</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {reports.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={r.product?.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100"}
                              alt={r.product?.title}
                              className="w-10 h-10 rounded-xl object-cover border shrink-0"
                            />
                            <p className="font-bold text-gray-900 dark:text-white line-clamp-1 max-w-[200px]">
                              {r.product?.title || "Deleted Product"}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                            {r.reason}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500">
                          <p className="font-bold text-gray-900 dark:text-white">{r.reporter?.name}</p>
                          <p className="text-gray-400">{r.reporter?.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              r.status === "PENDING"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                : r.status === "RESOLVED"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-400">
                          {formatRelativeTime(r.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => openInvestigate(r)}
                            leftIcon={<Eye className="w-3.5 h-3.5" />}
                          >
                            Investigate
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Investigation Details Modal */}
      <Modal
        isOpen={investigateOpen}
        onClose={() => setInvestigateOpen(false)}
        title="Report Investigation"
        description="Review evidence and take administrative enforcement action."
        maxWidth="2xl"
      >
        {selectedReport && (
          <div className="space-y-6">
            {/* Reported Product Box */}
            <div className="p-4 bg-gray-50 dark:bg-gray-800/60 rounded-2xl border border-gray-200 dark:border-gray-700 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedReport.product?.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100"}
                  alt={selectedReport.product?.title}
                  className="w-14 h-14 rounded-xl object-cover border"
                />
                <div>
                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                    {selectedReport.product?.title}
                  </h4>
                  <p className="text-xs text-gray-500">
                    Seller: <strong>{selectedReport.product?.seller?.name}</strong> ({selectedReport.product?.seller?.email})
                  </p>
                </div>
              </div>

              <Link href={`/products/${selectedReport.productId}`} target="_blank">
                <Button variant="outline" size="sm" rightIcon={<ExternalLink className="w-3.5 h-3.5" />}>
                  View Ad
                </Button>
              </Link>
            </div>

            {/* Violation Details */}
            <div className="p-4 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/50 rounded-2xl space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-rose-700 dark:text-rose-400">Violation Reason:</span>
                <span className="px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900 text-rose-800 dark:text-rose-200 text-xs font-bold">
                  {selectedReport.reason}
                </span>
              </div>
              <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                <strong>Reporter Note:</strong> {selectedReport.description || "No written description provided."}
              </p>
              <p className="text-[11px] text-gray-400">
                Filed by {selectedReport.reporter?.name} on {formatDate(selectedReport.createdAt)}
              </p>
            </div>

            {/* Action Bar */}
            <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  isLoading={actionLoading}
                  onClick={() => handleRemoveListing(selectedReport.productId)}
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                >
                  Remove Listing
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-rose-300 text-rose-700 hover:bg-rose-50"
                  isLoading={actionLoading}
                  onClick={() => handleSuspendSeller(selectedReport.product?.sellerId)}
                  leftIcon={<Ban className="w-3.5 h-3.5" />}
                >
                  Suspend Seller
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  isLoading={actionLoading}
                  onClick={() => handleUpdateStatus(selectedReport.id, "DISMISSED")}
                >
                  Dismiss Report
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={actionLoading}
                  onClick={() => handleUpdateStatus(selectedReport.id, "RESOLVED")}
                  leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                >
                  Mark Resolved
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

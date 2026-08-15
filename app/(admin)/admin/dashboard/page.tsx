"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatRelativeTime, formatDate } from "@/utils/formatters";
import {
  Users,
  Package,
  Flag,
  FolderTree,
  Shield,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Lock,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function AdminDashboardPage() {
  const { user, isAdmin, isLoading } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAdminStats() {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/stats");
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      } catch (err) {
        console.error("Failed to load admin stats", err);
      } finally {
        setLoading(false);
      }
    }

    if (isAdmin) {
      loadAdminStats();
    }
  }, [isAdmin]);

  const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4", "#64748b"];

  const stats = data?.stats;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <Sidebar type="admin" />

        <div className="flex-1 flex flex-col gap-8">
          {/* Header Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-rose-950 via-gray-900 to-indigo-950 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-rose-900/30">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 mb-2">
                <Shield className="w-3.5 h-3.5" />
                Root Administrator Console
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Platform Intelligence & Moderation
              </h1>
              <p className="text-xs sm:text-sm text-gray-300 mt-1">
                Monitor system metrics, enforce community guidelines, and moderate user listings.
              </p>
            </div>

            <Link href="/admin/reports">
              <Button variant="danger" size="md" leftIcon={<Flag className="w-4 h-4" />}>
                Review Pending Reports ({stats?.pendingReports || 0})
              </Button>
            </Link>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">Total Users</span>
                <Users className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="mt-3">
                <p className="text-3xl font-black text-gray-900 dark:text-white">
                  {loading ? "..." : stats?.totalUsers || 0}
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {stats?.totalBuyers || 0} buyers • {stats?.totalSellers || 0} sellers
                </p>
              </div>
            </Card>

            <Card className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">Total Products</span>
                <Package className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="mt-3">
                <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                  {loading ? "..." : stats?.totalProducts || 0}
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {stats?.activeListings || 0} active • {stats?.soldProducts || 0} sold
                </p>
              </div>
            </Card>

            <Card className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">Flagged Reports</span>
                <Flag className="w-4 h-4 text-rose-500" />
              </div>
              <div className="mt-3">
                <p className="text-3xl font-black text-rose-600 dark:text-rose-400">
                  {loading ? "..." : stats?.totalReports || 0}
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {stats?.pendingReports || 0} pending review
                </p>
              </div>
            </Card>

            <Card className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">Taxonomies</span>
                <FolderTree className="w-4 h-4 text-teal-500" />
              </div>
              <div className="mt-3">
                <p className="text-3xl font-black text-teal-600 dark:text-teal-400">
                  {loading ? "..." : stats?.categoriesCount || 0}
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">Active categories</p>
              </div>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Breakdown Bar Chart */}
            <Card className="p-6">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold">Listings by Category</CardTitle>
                <CardDescription>Product distribution across active marketplace taxonomy</CardDescription>
              </CardHeader>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.categoryStats || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="name" stroke="#888888" fontSize={10} interval={0} angle={-25} textAnchor="end" height={50} />
                    <YAxis stroke="#888888" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "rgba(15, 23, 42, 0.9)",
                        borderRadius: "12px",
                        border: "none",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} name="Products" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Platform Activity Feed */}
            <Card className="p-6">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base font-bold">Recent User Registrations</CardTitle>
                <CardDescription>Latest community members</CardDescription>
              </CardHeader>
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {data?.recentUsers?.map((u: any) => (
                  <div key={u.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{u.name}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        {u.role}
                      </span>
                      <p className="text-[10px] text-gray-400 mt-0.5">{formatDate(u.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

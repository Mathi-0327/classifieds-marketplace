"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatRelativeTime, formatConditionLabel } from "@/utils/formatters";
import {
  Package,
  PlusCircle,
  Eye,
  Heart,
  MessageSquare,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function SellerDashboardPage() {
  const { user, isSeller, isAdmin, isLoading } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [recentListings, setRecentListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSellerData() {
      if (!user) return;
      try {
        setLoading(true);
        const res = await fetch(`/api/products?sellerId=${user.id}&pageSize=5`);
        const json = await res.json();

        if (json.success) {
          setRecentListings(json.data.items || []);

          // Calculate summary stats
          const totalListings = json.data.total || 0;
          const activeListings = (json.data.items || []).filter((p: any) => p.status === "ACTIVE").length;
          const soldProducts = (json.data.items || []).filter((p: any) => p.status === "SOLD").length;
          const totalViews = (json.data.items || []).reduce((sum: number, p: any) => sum + (p.views || 0), 0);
          const totalFavorites = (json.data.items || []).reduce((sum: number, p: any) => sum + (p._count?.favorites || 0), 0);
          const totalInquiries = (json.data.items || []).reduce((sum: number, p: any) => sum + (p._count?.conversations || 0), 0);

          setStats({
            totalListings,
            activeListings,
            soldProducts,
            totalViews,
            totalFavorites,
            totalInquiries,
          });
        }
      } catch (err) {
        console.error("Failed to load seller dashboard", err);
      } finally {
        setLoading(false);
      }
    }

    fetchSellerData();
  }, [user]);

  const chartData = [
    { name: "Mon", views: 24, inquiries: 2 },
    { name: "Tue", views: 45, inquiries: 5 },
    { name: "Wed", views: 78, inquiries: 8 },
    { name: "Thu", views: 56, inquiries: 4 },
    { name: "Fri", views: 92, inquiries: 11 },
    { name: "Sat", views: 120, inquiries: 15 },
    { name: "Sun", views: 110, inquiries: 14 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <Sidebar type="seller" />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col gap-8">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-teal-800 text-white shadow-xl">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 backdrop-blur-md mb-2">
                <Sparkles className="w-3.5 h-3.5 text-teal-300" />
                Seller Workspace
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Welcome back, {user?.name || "Seller"}!
              </h1>
              <p className="text-xs sm:text-sm text-indigo-200 mt-1">
                Track views, buyer inquiries, and manage your inventory.
              </p>
            </div>

            <Link href="/sell">
              <Button variant="accent" size="md" leftIcon={<PlusCircle className="w-4 h-4" />}>
                Post New Listing
              </Button>
            </Link>
          </div>

          {/* KPI Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Listings</p>
              <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">
                {loading ? "..." : stats?.totalListings || 0}
              </p>
            </Card>

            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Active Ads</p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                {loading ? "..." : stats?.activeListings || 0}
              </p>
            </Card>

            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Sold Items</p>
              <p className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">
                {loading ? "..." : stats?.soldProducts || 0}
              </p>
            </Card>

            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Views</p>
              <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                {loading ? "..." : stats?.totalViews || 0}
              </p>
            </Card>

            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Favorites</p>
              <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
                {loading ? "..." : stats?.totalFavorites || 0}
              </p>
            </Card>

            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Inquiries</p>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
                {loading ? "..." : stats?.totalInquiries || 0}
              </p>
            </Card>
          </div>

          {/* Performance Chart */}
          <Card className="p-6">
            <CardHeader className="p-0 pb-6">
              <CardTitle>Weekly Traffic & Buyer Engagement</CardTitle>
              <CardDescription>Views and inquiries over the last 7 days</CardDescription>
            </CardHeader>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} />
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
                  <Bar dataKey="views" fill="#6366f1" radius={[6, 6, 0, 0]} name="Views" />
                  <Bar dataKey="inquiries" fill="#10b981" radius={[6, 6, 0, 0]} name="Messages" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Recent Listings */}
          <Card className="p-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800 mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Listings</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Your latest published items</p>
              </div>
              <Link href="/seller/listings">
                <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Manage All Listings
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : recentListings.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">You haven't posted any listings yet.</p>
                <Link href="/sell" className="inline-block mt-3">
                  <Button variant="accent" size="sm">Create First Listing</Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {recentListings.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200"}
                        alt={p.title}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1">{p.title}</h4>
                        <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">{formatCurrency(p.price)}</span>
                          <span>•</span>
                          <span>{p.views || 0} views</span>
                          <span>•</span>
                          <span>{formatRelativeTime(p.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <Link href={`/seller/listings/${p.id}/edit`}>
                      <Button variant="outline" size="sm">Edit</Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

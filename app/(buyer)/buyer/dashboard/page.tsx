"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductCard } from "@/components/products/ProductCard";
import { formatCurrency, formatRelativeTime } from "@/utils/formatters";
import {
  Heart,
  MessageSquare,
  Compass,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  User,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";

export default function BuyerDashboardPage() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [recentMessages, setRecentMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBuyerData() {
      if (!user) return;
      try {
        setLoading(true);
        const [favRes, convRes] = await Promise.all([
          fetch("/api/favorites"),
          fetch("/api/conversations"),
        ]);

        const favJson = await favRes.json();
        const convJson = await convRes.json();

        if (favJson.success) setFavorites(favJson.data || []);
        if (convJson.success) setRecentMessages(convJson.data || []);
      } catch (err) {
        console.error("Failed to load buyer dashboard data", err);
      } finally {
        setLoading(false);
      }
    }

    loadBuyerData();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <Sidebar type="buyer" />

        <div className="flex-1 flex flex-col gap-8">
          {/* Welcome Banner */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-800 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 backdrop-blur-md mb-2">
                <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
                Buyer Hub
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Hello, {user?.name || "Buyer"}!
              </h1>
              <p className="text-xs sm:text-sm text-indigo-200 mt-1">
                Explore your saved favorites, chat with sellers, and discover new deals.
              </p>
            </div>

            <Link href="/products">
              <Button variant="primary" size="md" className="bg-white text-indigo-900 hover:bg-gray-100 border-transparent shadow-lg font-bold">
                Explore Products
              </Button>
            </Link>
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 font-medium">Saved Favorites</p>
              <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
                {loading ? "..." : favorites.length}
              </p>
            </Card>

            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 font-medium">Active Chats</p>
              <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                {loading ? "..." : recentMessages.length}
              </p>
            </Card>

            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 font-medium">Member Status</p>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                Verified Buyer
              </p>
            </Card>

            <Card className="p-4 text-center">
              <p className="text-xs text-gray-500 font-medium">Saved Searches</p>
              <p className="text-2xl font-black text-teal-600 dark:text-teal-400 mt-1">
                3
              </p>
            </Card>
          </div>

          {/* Favorites Preview */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Favorite Items</h3>
                <p className="text-xs text-gray-500">Products you have saved for later</p>
              </div>
              <Link href="/favorites">
                <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  View All ({favorites.length})
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Skeleton className="h-64 rounded-2xl" />
                <Skeleton className="h-64 rounded-2xl" />
                <Skeleton className="h-64 rounded-2xl" />
              </div>
            ) : favorites.length === 0 ? (
              <Card className="p-8 text-center">
                <Heart className="w-10 h-10 text-gray-400 mx-auto mb-2 opacity-50" />
                <p className="text-sm text-gray-500">You haven't added any favorites yet.</p>
                <Link href="/products" className="inline-block mt-3">
                  <Button variant="primary" size="sm">Explore Listings</Button>
                </Link>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {favorites.slice(0, 3).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>

          {/* Recent Conversations */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Recent Messages</h3>
                <p className="text-xs text-gray-500">Recent discussions with sellers</p>
              </div>
              <Link href="/messages">
                <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Open Messenger
                </Button>
              </Link>
            </div>

            {recentMessages.length === 0 ? (
              <Card className="p-8 text-center">
                <MessageSquare className="w-10 h-10 text-gray-400 mx-auto mb-2 opacity-50" />
                <p className="text-sm text-gray-500">No active conversations found.</p>
              </Card>
            ) : (
              <Card className="divide-y divide-gray-100 dark:divide-gray-800">
                {recentMessages.slice(0, 4).map((c) => (
                  <Link
                    key={c.id}
                    href={`/messages?conversation=${c.id}`}
                    className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={c.product?.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100"}
                        alt={c.product?.title}
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <div>
                        <p className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1">
                          {c.product?.title}
                        </p>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                          {c.lastMessage?.content || "Conversation started"}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[11px] text-gray-400">
                        {formatRelativeTime(c.updatedAt)}
                      </span>
                      {c.unreadCount > 0 && (
                        <span className="block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white text-center">
                          {c.unreadCount} new
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

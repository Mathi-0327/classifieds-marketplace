"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ProductWithImagesAndSeller } from "@/types";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductCard } from "@/components/products/ProductCard";
import { ReportModal } from "@/components/products/ReportModal";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency, formatRelativeTime, formatDate, formatConditionLabel, formatProductStatus } from "@/utils/formatters";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { useToast } from "@/components/ui/ToastContext";
import {
  Heart,
  MessageSquare,
  MapPin,
  Clock,
  Eye,
  Flag,
  Share2,
  ShieldCheck,
  ArrowLeft,
  Store,
  Sparkles,
  Phone,
} from "lucide-react";
import { motion } from "framer-motion";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const { user, isAuthenticated } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites();
  const { success, info, error: toastError } = useToast();

  const [product, setProduct] = useState<ProductWithImagesAndSeller | null>(null);
  const [similarProducts, setSimilarProducts] = useState<ProductWithImagesAndSeller[]>([]);
  const [loading, setLoading] = useState(true);
  const [contactLoading, setContactLoading] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        const res = await fetch(`/api/products/${id}`);
        const json = await res.json();

        if (json.success && json.data) {
          setProduct(json.data);

          // Fetch similar products in same category
          const simRes = await fetch(
            `/api/products?category=${json.data.category.slug}&pageSize=4`
          );
          const simJson = await simRes.json();
          if (simJson.success && Array.isArray(simJson.data.items)) {
            setSimilarProducts(
              simJson.data.items.filter((p: any) => p.id !== id)
            );
          }
        }
      } catch (err) {
        console.error("Failed to load product", err);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchProduct();
    }
  }, [id]);

  const favorited = product ? isFavorited(product.id) : false;

  const handleFavoriteClick = async () => {
    if (!product) return;
    const res = await toggleFavorite(product.id);
    if (res?.requiresAuth) {
      info("Please sign in to save items to your favorites.", "Authentication Required");
      router.push(`/login?callbackUrl=/products/${product.id}`);
    }
  };

  const handleContactSeller = async () => {
    if (!isAuthenticated) {
      info("Please sign in to message the seller.", "Authentication Required");
      router.push(`/login?callbackUrl=/products/${id}`);
      return;
    }

    if (user?.id === product?.sellerId) {
      info("This is your own listing.", "Seller Notice");
      router.push("/seller/listings");
      return;
    }

    try {
      setContactLoading(true);
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sellerId: product?.sellerId,
          productId: product?.id,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "Failed to start conversation.");
      }

      router.push(`/messages?conversation=${json.data.id}`);
    } catch (err: any) {
      toastError(err.message || "Failed to contact seller.", "Error");
    } finally {
      setContactLoading(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product?.title,
        text: `Check out this listing on Classifieds Marketplace!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      success("Link copied to clipboard!", "Share");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <Skeleton className="h-6 w-32" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <Skeleton className="w-full aspect-[4/3] rounded-3xl" />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center rounded-3xl border border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Listing Not Found</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          This product listing may have been removed or sold by the owner.
        </p>
        <Link href="/products">
          <Button variant="primary" size="md">
            Browse Other Products
          </Button>
        </Link>
      </div>
    );
  }

  const conditionBadge = formatConditionLabel(product.condition);
  const statusBadge = formatProductStatus(product.status);
  const isOwner = user?.id === product.sellerId;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-12">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Marketplace
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-xs font-semibold flex items-center gap-1.5"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Share</span>
          </button>
          <button
            onClick={() => setReportModalOpen(true)}
            className="p-2 rounded-xl border border-gray-200 dark:border-gray-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors text-xs font-semibold flex items-center gap-1.5"
          >
            <Flag className="w-4 h-4" />
            <span className="hidden sm:inline">Report</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Gallery on left, Details & Seller on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column: Gallery */}
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} title={product.title} />
        </div>

        {/* Right Column: Key Details & Seller Contact */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Header & Badges */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-xl text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                {product.category.name}
              </span>
              <span className={`px-3 py-1 rounded-xl text-xs font-bold border ${conditionBadge.badgeBg} ${conditionBadge.color}`}>
                {conditionBadge.label}
              </span>
              {product.status !== "ACTIVE" && (
                <span className={`px-3 py-1 rounded-xl text-xs font-bold ${statusBadge.bg} ${statusBadge.color}`}>
                  {statusBadge.label}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight">
              {product.title}
            </h1>

            {/* Price Row */}
            <div className="flex items-baseline gap-3 pt-1">
              <span className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">
                {formatCurrency(product.price)}
              </span>
              {product.negotiable && (
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                  Price Negotiable
                </span>
              )}
            </div>
          </div>

          {/* Meta Info Strip */}
          <div className="grid grid-cols-2 gap-3 p-3.5 bg-gray-50 dark:bg-gray-900/60 rounded-2xl border border-gray-200/80 dark:border-gray-800/80 text-xs text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
              <span className="truncate">{product.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>Posted {formatRelativeTime(product.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>{product.views} Views</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{product._count?.favorites || 0} Favorites</span>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex items-center gap-3">
            {isOwner ? (
              <Link href={`/seller/listings/${product.id}/edit`} className="flex-1">
                <Button variant="primary" size="lg" className="w-full">
                  Edit My Listing
                </Button>
              </Link>
            ) : (
              <Button
                variant="primary"
                size="lg"
                className="flex-1 shadow-lg shadow-indigo-500/20"
                isLoading={contactLoading}
                onClick={handleContactSeller}
                leftIcon={<MessageSquare className="w-5 h-5" />}
              >
                Contact Seller
              </Button>
            )}

            <button
              onClick={handleFavoriteClick}
              aria-label="Toggle favorite"
              className={`p-3.5 rounded-2xl border transition-all active:scale-90 ${
                favorited
                  ? "bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-600"
                  : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:text-rose-500"
              }`}
            >
              <Heart className={`w-5 h-5 ${favorited ? "fill-rose-500 text-rose-500" : ""}`} />
            </button>
          </div>

          {/* Seller Profile Card */}
          <div className="p-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800/80 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={product.seller.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(product.seller.name)}`}
                alt={product.seller.name}
                className="w-12 h-12 rounded-2xl object-cover border border-indigo-200 dark:border-indigo-800"
              />
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-gray-900 dark:text-white">{product.seller.name}</h4>
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Member since {formatDate(product.seller.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-100 dark:border-gray-800">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {product.seller.location || product.location}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Verified Seller
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Description Section */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800/80 shadow-sm flex flex-col gap-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
          Product Description
        </h3>
        <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
          {product.description}
        </p>
      </div>

      {/* Similar Listings Carousel */}
      {similarProducts.length > 0 && (
        <div className="flex flex-col gap-6 pt-4">
          <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Similar in {product.category.name}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Report Modal */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        productId={product.id}
        productTitle={product.title}
      />
    </div>
  );
}

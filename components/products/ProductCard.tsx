"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ProductWithImagesAndSeller } from "@/types";
import { formatCurrency, formatRelativeTime, formatConditionLabel } from "@/utils/formatters";
import { useFavorites } from "@/hooks/useFavorites";
import { Heart, MapPin, Eye, Clock, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useToast } from "@/components/ui/ToastContext";
import { useRouter } from "next/navigation";

export interface ProductCardProps {
  product: ProductWithImagesAndSeller;
  priority?: boolean;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { isFavorited, toggleFavorite } = useFavorites();
  const { info, error } = useToast();
  const [favAnimating, setFavAnimating] = useState(false);

  const favorited = isFavorited(product.id) || product.isFavorited;
  const conditionBadge = formatConditionLabel(product.condition);
  const primaryImage =
    product.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80";

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavAnimating(true);
    setTimeout(() => setFavAnimating(false), 300);

    const res = await toggleFavorite(product.id);
    if (res?.requiresAuth) {
      info("Please sign in to save items to your favorites.", "Authentication Required");
      router.push(`/login?callbackUrl=/products/${product.id}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/90 dark:border-gray-800/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-indigo-500/30 transition-all duration-300"
    >
      {/* Image Container */}
      <Link href={`/products/${product.id}`} className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-gray-800 block">
        <img
          src={primaryImage}
          alt={product.title}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

        {/* Condition Tag */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          <span className={`px-2.5 py-1 rounded-xl text-[11px] font-bold tracking-wide backdrop-blur-md border shadow-sm ${conditionBadge.badgeBg} ${conditionBadge.color}`}>
            {conditionBadge.label}
          </span>
          {product.negotiable && (
            <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-emerald-500/90 text-white backdrop-blur-md shadow-sm w-fit">
              Negotiable
            </span>
          )}
        </div>

        {/* Favorite Button */}
        <button
          onClick={handleFavoriteClick}
          aria-label={favorited ? "Remove from favorites" : "Save to favorites"}
          className="absolute top-3 right-3 p-2.5 rounded-2xl bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border border-white/40 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:text-rose-500 dark:hover:text-rose-400 shadow-md transition-all active:scale-90"
        >
          <motion.div
            animate={favAnimating ? { scale: [1, 1.35, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                favorited ? "fill-rose-500 text-rose-500" : "text-gray-600 dark:text-gray-300"
              }`}
            />
          </motion.div>
        </button>

        {/* Category Pill */}
        {product.category && (
          <div className="absolute bottom-3 left-3">
            <span className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-black/60 text-white backdrop-blur-md">
              {product.category.name}
            </span>
          </div>
        )}

        {/* Views Counter */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 text-[11px] font-medium text-white/90 bg-black/50 px-2 py-0.5 rounded-lg backdrop-blur-md">
          <Eye className="w-3 h-3" />
          {product.views || 0}
        </div>
      </Link>

      {/* Details Container */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div>
          {/* Price & Status */}
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <span className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              {formatCurrency(product.price)}
            </span>
            {product.status === "SOLD" && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 uppercase">
                Sold Out
              </span>
            )}
          </div>

          {/* Product Title */}
          <Link href={`/products/${product.id}`} className="block group/title">
            <h3 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-200 line-clamp-2 leading-snug group-hover/title:text-indigo-600 dark:group-hover/title:text-indigo-400 transition-colors">
              {product.title}
            </h3>
          </Link>
        </div>

        {/* Location & Posted Time Meta */}
        <div className="pt-3 border-t border-gray-100 dark:border-gray-800/80 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1 truncate max-w-[55%]">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-400" />
            <span className="truncate">{product.location}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Clock className="w-3.5 h-3.5 text-gray-400" />
            <span>{formatRelativeTime(product.createdAt)}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { useConversations } from "@/hooks/useConversations";
import { Home, Compass, PlusCircle, MessageSquare, Heart, User } from "lucide-react";

export function MobileNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const { favoriteIds } = useFavorites();
  const { unreadTotal } = useConversations();

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-gray-950/90 backdrop-blur-lg border-t border-gray-200/80 dark:border-gray-800/80 px-2 py-2 flex items-center justify-around">
      <Link
        href="/"
        className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-medium transition-colors ${
          pathname === "/" ? "text-indigo-600 dark:text-indigo-400 font-bold" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
        }`}
      >
        <Home className="w-5 h-5" />
        Home
      </Link>

      <Link
        href="/products"
        className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-medium transition-colors ${
          pathname.startsWith("/products") ? "text-indigo-600 dark:text-indigo-400 font-bold" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
        }`}
      >
        <Compass className="w-5 h-5" />
        Explore
      </Link>

      <Link
        href="/sell"
        className="flex flex-col items-center gap-1 p-1 -mt-5"
      >
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
          <PlusCircle className="w-6 h-6" />
        </div>
        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Sell</span>
      </Link>

      <Link
        href="/messages"
        className={`relative flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-medium transition-colors ${
          pathname.startsWith("/messages") ? "text-indigo-600 dark:text-indigo-400 font-bold" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
        }`}
      >
        <MessageSquare className="w-5 h-5" />
        {unreadTotal > 0 && (
          <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-indigo-600" />
        )}
        Chat
      </Link>

      <Link
        href={isAuthenticated ? "/profile" : "/login"}
        className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-medium transition-colors ${
          pathname.startsWith("/profile") || pathname.startsWith("/login")
            ? "text-indigo-600 dark:text-indigo-400 font-bold"
            : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
        }`}
      >
        <User className="w-5 h-5" />
        Account
      </Link>
    </nav>
  );
}

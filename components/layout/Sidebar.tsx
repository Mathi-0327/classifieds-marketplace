"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  MessageSquare,
  Heart,
  User,
  Shield,
  Users,
  Flag,
  FolderTree,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export interface SidebarProps {
  type: "seller" | "buyer" | "admin";
}

export function Sidebar({ type }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  const sellerLinks = [
    { label: "Overview", href: "/seller/dashboard", icon: LayoutDashboard },
    { label: "My Listings", href: "/seller/listings", icon: Package },
    { label: "Post New Item", href: "/sell", icon: PlusCircle },
    { label: "Messages", href: "/messages", icon: MessageSquare },
    { label: "Profile", href: "/profile", icon: User },
  ];

  const buyerLinks = [
    { label: "Dashboard", href: "/buyer/dashboard", icon: LayoutDashboard },
    { label: "Favorites", href: "/favorites", icon: Heart },
    { label: "Messages", href: "/messages", icon: MessageSquare },
    { label: "Profile", href: "/profile", icon: User },
  ];

  const adminLinks = [
    { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Users Management", href: "/admin/users", icon: Users },
    { label: "Products Moderation", href: "/admin/products", icon: Package },
    { label: "Categories", href: "/admin/categories", icon: FolderTree },
    { label: "Reports Queue", href: "/admin/reports", icon: Flag },
  ];

  const links = type === "admin" ? adminLinks : type === "seller" ? sellerLinks : buyerLinks;

  return (
    <aside className="w-full lg:w-64 shrink-0 flex flex-col gap-2 p-4 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-3xl border border-gray-200/80 dark:border-gray-800/80 shadow-sm h-fit">
      <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
        {type === "admin" ? "Administration" : type === "seller" ? "Seller Hub" : "Buyer Hub"}
      </div>

      <nav className="flex flex-col gap-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20 font-semibold"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 mt-2 border-t border-gray-100 dark:border-gray-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

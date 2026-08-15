import React from "react";
import Link from "next/link";
import { ShoppingBag, ShieldCheck, Sparkles, Heart, ArrowRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 backdrop-blur-md pt-16 pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-gray-200/80 dark:border-gray-800/80">
          {/* Brand Col */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-gray-900 via-indigo-950 to-indigo-700 dark:from-white dark:via-gray-100 dark:to-indigo-300 bg-clip-text text-transparent">
                  Classifieds
                </span>
                <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase -mt-1">
                  Marketplace
                </span>
              </div>
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm leading-relaxed">
              The premier destination to buy smart and sell easy. Experience a secure, verified, and modern classifieds ecosystem designed for modern commerce.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Community
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                <Sparkles className="w-3.5 h-3.5" />
                Zero Listing Fees
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-400">
              <li>
                <Link href="/products" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products?category=electronics" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Electronics
                </Link>
              </li>
              <li>
                <Link href="/products?category=laptops" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Laptops & Computers
                </Link>
              </li>
              <li>
                <Link href="/products?category=mobiles" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Mobile Phones
                </Link>
              </li>
              <li>
                <Link href="/products?category=vehicles" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Vehicles
                </Link>
              </li>
            </ul>
          </div>

          {/* User Hub */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-4">
              Marketplace
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-400">
              <li>
                <Link href="/sell" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Sell an Item
                </Link>
              </li>
              <li>
                <Link href="/seller/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Seller Dashboard
                </Link>
              </li>
              <li>
                <Link href="/buyer/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Buyer Dashboard
                </Link>
              </li>
              <li>
                <Link href="/favorites" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Saved Favorites
                </Link>
              </li>
              <li>
                <Link href="/messages" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Messages & Chats
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Safety */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white mb-4">
              Trust & Support
            </h4>
            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-400">
              <li>
                <span className="text-gray-500">Safe Trading Tips</span>
              </li>
              <li>
                <span className="text-gray-500">Community Guidelines</span>
              </li>
              <li>
                <span className="text-gray-500">Report Inappropriate Ads</span>
              </li>
              <li>
                <span className="text-gray-500">Terms of Service</span>
              </li>
              <li>
                <span className="text-gray-500">Privacy Policy</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 dark:text-gray-400">
          <p>© {new Date().getFullYear()} Classifieds Marketplace. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with Next.js, TypeScript, Tailwind CSS & Prisma
          </p>
        </div>
      </div>
    </footer>
  );
}

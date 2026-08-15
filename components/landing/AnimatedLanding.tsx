"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  AnimatePresence,
} from "framer-motion";
import { ProductWithImagesAndSeller } from "@/types";
import { ProductCard } from "@/components/products/ProductCard";
import { formatCurrency } from "@/utils/formatters";
import { Button } from "@/components/ui/Button";
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  Search,
  CheckCircle2,
  Star,
  Laptop,
  Smartphone,
  Car,
  Armchair,
  Shirt,
  BookOpen,
  Gamepad2,
  Camera,
  Music,
  Sparkles,
  ShoppingBag,
  Package,
  Tag,
  Layers,
} from "lucide-react";

const categoryIcons: Record<string, any> = {
  electronics: Zap,
  mobiles: Smartphone,
  laptops: Laptop,
  vehicles: Car,
  furniture: Armchair,
  fashion: Shirt,
  books: BookOpen,
  gaming: Gamepad2,
  cameras: Camera,
  "musical-instruments": Music,
};

/* ─── Animated Counter ─────────────────────────────────── */
function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = value;
    const inc = end / (1600 / 16);
    const t = setInterval(() => {
      start += inc;
      if (start >= end) { setCount(end); clearInterval(t); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(t);
  }, [value]);
  return <span>{count}{suffix}</span>;
}

/* ─── 3-D Mouse-Tilt Card ──────────────────────────────── */
function TiltCard({ children, className = "", depth = 20 }: { children: React.ReactNode; className?: string; depth?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(x, { stiffness: 200, damping: 20 });
  const ry = useSpring(y, { stiffness: 200, damping: 20 });

  function onMouseMove(e: React.MouseEvent) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = (e.clientX - rect.left) / rect.width - 0.5;
    const cy = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(-cy * depth);
    y.set(cx * depth);
  }
  function onMouseLeave() { x.set(0); y.set(0); }

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── Floating 3-D Orb Particle ───────────────────────── */
function FloatingOrb({ style, delay = 0 }: { style: React.CSSProperties; delay?: number }) {
  return (
    <motion.div
      style={style}
      className="absolute rounded-full pointer-events-none"
      animate={{
        y: ["0%", "-30%", "0%"],
        x: ["0%", "10%", "-10%", "0%"],
        scale: [1, 1.15, 0.9, 1],
        opacity: [0.4, 0.7, 0.4],
      }}
      transition={{
        duration: 8 + delay * 2,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    />
  );
}

/* ─── 3-D Floating Product Showcase Card ─────────────── */
function ShowcaseCard({
  product,
  offset,
  delay,
}: {
  product: ProductWithImagesAndSeller;
  offset: { x: number; y: number; z: number; rotY: number };
  delay: number;
}) {
  return (
    <motion.div
      className="absolute w-52 rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-white/10 backdrop-blur-md"
      style={{
        transformStyle: "preserve-3d",
        left: `calc(50% + ${offset.x}px)`,
        top: `calc(50% + ${offset.y}px)`,
      }}
      animate={{
        y: [0, -14, 0],
        rotateY: [offset.rotY, offset.rotY + 8, offset.rotY],
        rotateX: [-4, 4, -4],
        scale: [1, 1.02, 1],
      }}
      transition={{
        duration: 5 + delay,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
      initial={{ opacity: 0, scale: 0.5, y: 40 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <img
        src={product.images?.[0]?.url || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop"}
        alt={product.title}
        className="w-full h-32 object-cover"
      />
      <div className="p-3 bg-white/95 dark:bg-gray-900/95">
        <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{product.title}</p>
        <p className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
          {formatCurrency(product.price)}
        </p>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════════════ */
export function AnimatedLanding({
  categories,
  trendingProducts,
  stats,
}: {
  categories: any[];
  trendingProducts: ProductWithImagesAndSeller[];
  stats: { totalUsers: number; activeListings: number; soldItems: number; totalFavorites: number };
}) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });

  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);

  const [heroSearch, setHeroSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"buyer" | "seller">("buyer");
  const [activeCatIdx, setActiveCatIdx] = useState(0);

  // Cycle active category highlight
  useEffect(() => {
    const id = setInterval(() => setActiveCatIdx((i) => (i + 1) % Math.min(categories.length, 8)), 2000);
    return () => clearInterval(id);
  }, [categories.length]);

  const showcaseProducts = trendingProducts.slice(0, 4);

  return (
    <div className="flex flex-col gap-0 overflow-hidden bg-white dark:bg-gray-950">

      {/* ══════════════════════════════════════════════════
          1. CINEMATIC 3D HERO
      ══════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
        style={{ perspective: "1000px" }}
      >
        {/* Deep space gradient background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#0f0c29,_#1a1040,_#0d0d0d)] dark:bg-[radial-gradient(ellipse_at_center,_#0f0c29,_#1a1040,_#030303)]" />

        {/* Animated grid floor – 3D perspective */}
        <motion.div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(rgba(99,102,241,0.6) 1px, transparent 1px),
              linear-gradient(90deg, rgba(99,102,241,0.6) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
            transform: "rotateX(60deg) translateY(30%) scale(2.5)",
            transformOrigin: "50% 100%",
          }}
          animate={{ backgroundPosition: ["0px 0px", "0px -60px"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />

        {/* Floating orbs */}
        <FloatingOrb style={{ width: 500, height: 500, top: "-10%", left: "-8%", background: "radial-gradient(circle, rgba(99,102,241,0.35), transparent 70%)" }} delay={0} />
        <FloatingOrb style={{ width: 400, height: 400, bottom: "0%", right: "-5%", background: "radial-gradient(circle, rgba(20,184,166,0.3), transparent 70%)" }} delay={2} />
        <FloatingOrb style={{ width: 300, height: 300, top: "30%", right: "10%", background: "radial-gradient(circle, rgba(168,85,247,0.25), transparent 70%)" }} delay={3.5} />
        <FloatingOrb style={{ width: 250, height: 250, bottom: "20%", left: "10%", background: "radial-gradient(circle, rgba(236,72,153,0.2), transparent 70%)" }} delay={1.5} />

        {/* Floating 3D product showcase cards */}
        {showcaseProducts.length > 0 && (
          <div className="absolute inset-0 pointer-events-none hidden lg:block" style={{ perspective: "800px" }}>
            {[
              { x: -340, y: -60, z: 0, rotY: -15 },
              { x: -260, y: 120, z: 0, rotY: -10 },
              { x: 200, y: -80, z: 0, rotY: 12 },
              { x: 240, y: 110, z: 0, rotY: 18 },
            ].map((offset, i) => (
              showcaseProducts[i] && (
                <ShowcaseCard key={i} product={showcaseProducts[i]} offset={offset} delay={i * 0.8} />
              )
            ))}
          </div>
        )}

        {/* Central hero content */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
          className="relative z-10 text-center px-4 sm:px-6 max-w-4xl mx-auto flex flex-col items-center gap-7"
        >
          {/* Animated badge */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "backOut" }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold
              bg-indigo-500/10 backdrop-blur-md text-indigo-300 border border-indigo-500/30
              shadow-[0_0_20px_rgba(99,102,241,0.4)]"
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-4 h-4 text-indigo-400" />
            </motion.span>
            Next-Gen Verified Classifieds Marketplace
          </motion.div>

          {/* Giant glowing headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] text-white"
            style={{ textShadow: "0 0 80px rgba(99,102,241,0.5)" }}
          >
            Buy Smart.{" "}
            <span
              className="block bg-gradient-to-r from-indigo-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent"
              style={{ filter: "drop-shadow(0 0 40px rgba(99,102,241,0.6))" }}
            >
              Sell Easy.
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6 }}
            className="text-base sm:text-xl text-gray-300 max-w-2xl leading-relaxed"
          >
            Discover incredible deals on pre-owned electronics, vehicles, furniture & collectibles.
            Verified local sellers, instant messaging, and zero listing fees.
          </motion.p>

          {/* Glowing search bar */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.8 }}
            className="w-full max-w-2xl"
          >
            <TiltCard depth={8} className="w-full">
              <div
                className="flex flex-col sm:flex-row items-center gap-2 p-2.5 rounded-3xl border border-indigo-500/30 bg-white/5 backdrop-blur-xl shadow-[0_0_50px_rgba(99,102,241,0.25)]"
              >
                <div className="flex items-center gap-3 w-full px-4 py-1.5">
                  <Search className="w-5 h-5 text-indigo-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search MacBook, iPhone, vintage guitars..."
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && heroSearch.trim())
                        window.location.href = `/products?q=${encodeURIComponent(heroSearch.trim())}`;
                    }}
                    className="w-full bg-transparent text-sm text-white placeholder:text-gray-400 focus:outline-none"
                  />
                </div>
                <Link href={heroSearch.trim() ? `/products?q=${encodeURIComponent(heroSearch.trim())}` : "/products"} className="w-full sm:w-auto shrink-0">
                  <Button size="md" variant="primary" className="w-full sm:w-auto px-6 shadow-[0_0_20px_rgba(99,102,241,0.5)]">
                    Search
                  </Button>
                </Link>
              </div>
            </TiltCard>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.0 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link href="/products">
              <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" variant="primary" className="px-8 shadow-[0_0_30px_rgba(99,102,241,0.5)]" rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Browse Marketplace
                </Button>
              </motion.div>
            </Link>
            <Link href="/sell">
              <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}>
                <Button size="lg" variant="accent" className="px-8 shadow-[0_0_30px_rgba(16,185,129,0.4)]" leftIcon={<Sparkles className="w-4 h-4" />}>
                  Sell an Item Free
                </Button>
              </motion.div>
            </Link>
          </motion.div>

          {/* Trust pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="flex flex-wrap justify-center gap-5 text-xs font-semibold text-gray-400"
          >
            {[
              { icon: CheckCircle2, text: "100% Free to post", color: "text-emerald-400" },
              { icon: ShieldCheck, text: "Verified profiles", color: "text-indigo-400" },
              { icon: Zap, text: "Instant messaging", color: "text-amber-400" },
            ].map(({ icon: Icon, text, color }) => (
              <div key={text} className="flex items-center gap-1.5">
                <Icon className={`w-4 h-4 ${color}`} />
                <span>{text}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Bottom glow divider */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white dark:from-gray-950 to-transparent" />

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-gray-400"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        >
          <span className="text-xs font-semibold tracking-widest uppercase">Scroll</span>
          <div className="w-5 h-8 rounded-full border-2 border-gray-500 flex justify-center pt-1.5">
            <motion.div
              className="w-1 h-1.5 rounded-full bg-indigo-400"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            />
          </div>
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════
          2. STATS — Floating 3-D Number Tiles
      ══════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {[
            { value: stats.totalUsers > 0 ? stats.totalUsers : 150, suffix: "+", label: "Verified Members", gradient: "from-indigo-600 to-violet-600", glow: "rgba(99,102,241,0.25)" },
            { value: stats.activeListings > 0 ? stats.activeListings : 45, suffix: "+", label: "Live Listings", gradient: "from-emerald-500 to-teal-600", glow: "rgba(16,185,129,0.25)" },
            { value: stats.soldItems > 0 ? stats.soldItems : 30, suffix: "+", label: "Items Sold", gradient: "from-purple-600 to-indigo-600", glow: "rgba(168,85,247,0.25)" },
            { value: 99, suffix: ".8%", label: "Satisfaction Rate", gradient: "from-rose-500 to-amber-500", glow: "rgba(239,68,68,0.2)" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30, rotateX: 20 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              whileHover={{ y: -8, rotateX: 4, scale: 1.04 }}
              style={{ transformStyle: "preserve-3d", boxShadow: `0 20px 60px ${stat.glow}` }}
              className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 p-6 sm:p-8 flex flex-col items-center text-center cursor-default"
            >
              <p className={`text-4xl sm:text-5xl font-black bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                <Counter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 mt-2">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════════
          3. CATEGORIES — 3-D Rotating Carousel
      ══════════════════════════════════════════════════ */}
      <section className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-end justify-between mb-10"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 mb-2">
              <Layers className="w-3.5 h-3.5" /> Explore By Category
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Featured Departments
            </h2>
          </div>
          <Link href="/products" className="text-sm font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 flex items-center gap-1 group">
            All <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
          {categories.slice(0, 8).map((cat, i) => {
            const Icon = categoryIcons[cat.slug] || ShoppingBag;
            const isActive = activeCatIdx === i;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 30, rotateY: -15 }}
                whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
                whileHover={{ y: -10, rotateY: 5, rotateX: 4, scale: 1.04 }}
                style={{ transformStyle: "preserve-3d", perspective: "600px" }}
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  className={`group flex flex-col items-center gap-3 p-5 sm:p-6 rounded-3xl border transition-all duration-300 h-full text-center
                    ${isActive
                      ? "border-indigo-500/60 bg-gradient-to-br from-indigo-50 to-teal-50 dark:from-indigo-950/60 dark:to-teal-950/40 shadow-[0_8px_40px_rgba(99,102,241,0.25)]"
                      : "border-gray-200/90 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-indigo-500/40 hover:shadow-xl"
                    }`}
                >
                  <motion.div
                    animate={isActive ? { rotateY: [0, 360] } : {}}
                    transition={{ duration: 1.2, ease: "easeInOut" }}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow transition-all duration-300
                      ${isActive
                        ? "bg-indigo-600 text-white shadow-[0_0_24px_rgba(99,102,241,0.5)]"
                        : "bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white"
                      }`}
                  >
                    <Icon className="w-6 h-6" />
                  </motion.div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {cat.name}
                    </h3>
                    <span className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 block">
                      {cat._count?.products || 0} items
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          4. TRENDING PRODUCTS — Staggered 3-D Cards
      ══════════════════════════════════════════════════ */}
      <section className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex items-end justify-between mb-10">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 mb-2">
              <TrendingUp className="w-3.5 h-3.5" /> Hot Right Now
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              Trending Listings
            </h2>
          </motion.div>
          <Link href="/products">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
              View All ({stats.activeListings})
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingProducts.map((prod, i) => (
            <motion.div
              key={prod.id}
              initial={{ opacity: 0, y: 40, rotateX: 15 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: i * 0.1, ease: "easeOut" }}
              whileHover={{ y: -6, scale: 1.02 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <ProductCard product={prod} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          5. HOW IT WORKS — 3-D Flip Tab Panel
      ══════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        {/* Dark section bg */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950/80 to-slate-950" />
        <FloatingOrb style={{ width: 600, height: 600, top: "-20%", left: "-10%", background: "radial-gradient(circle, rgba(99,102,241,0.2), transparent 70%)" }} delay={0} />
        <FloatingOrb style={{ width: 400, height: 400, bottom: "-15%", right: "-5%", background: "radial-gradient(circle, rgba(20,184,166,0.2), transparent 70%)" }} delay={2} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight"
            >
              How It Works
            </motion.h2>
            <p className="text-sm text-gray-400 mt-2">Frictionless from discovery to deal.</p>

            {/* Tab switcher */}
            <div className="flex items-center justify-center gap-2 mt-7 p-1.5 bg-white/5 backdrop-blur-md rounded-2xl w-fit mx-auto border border-white/10">
              {(["buyer", "seller"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all capitalize ${
                    activeTab === tab
                      ? tab === "buyer"
                        ? "bg-indigo-600 text-white shadow-[0_0_16px_rgba(99,102,241,0.5)]"
                        : "bg-emerald-600 text-white shadow-[0_0_16px_rgba(16,185,129,0.5)]"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  {tab === "buyer" ? "🛍️ For Buyers" : "🏪 For Sellers"}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, rotateX: -12, y: 30 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              exit={{ opacity: 0, rotateX: 12, y: -20 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              style={{ perspective: "900px" }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {(activeTab === "buyer"
                ? [
                    { n: "01", title: "Discover & Filter", body: "Browse thousands of quality pre-owned goods by condition, category, price range, and local pickup radius." },
                    { n: "02", title: "Chat & Negotiate", body: "Send direct messages, ask questions, negotiate offers, and arrange safe meetups with verified sellers." },
                    { n: "03", title: "Collect & Save", body: "Inspect the product in person, complete local exchange, and save up to 70% off retail price." },
                  ]
                : [
                    { n: "01", title: "Post in 2 Minutes", body: "Add photos, set your asking price, describe the condition using our animated 6-step wizard." },
                    { n: "02", title: "Receive Buyer Offers", body: "Get notified instantly when interested buyers send inquiries. Compare offers and agree on details." },
                    { n: "03", title: "Turn Clutter into Cash", body: "Close the deal, hand over the item, and mark as sold — 0% platform commissions, ever." },
                  ]
              ).map((step, i) => {
                const color = activeTab === "buyer" ? "indigo" : "emerald";
                return (
                  <motion.div
                    key={step.n}
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.12 }}
                    whileHover={{ y: -8, rotateY: 3, scale: 1.02 }}
                    style={{ transformStyle: "preserve-3d" }}
                    className="p-8 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/20 transition-all duration-300 flex flex-col gap-4"
                  >
                    <div className={`text-4xl font-black bg-gradient-to-r ${color === "indigo" ? "from-indigo-400 to-violet-400" : "from-emerald-400 to-teal-400"} bg-clip-text text-transparent`}>
                      {step.n}
                    </div>
                    <h3 className="text-lg font-bold text-white">{step.title}</h3>
                    <p className="text-sm text-gray-400 leading-relaxed">{step.body}</p>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          6. TESTIMONIALS — 3-D Hoverable Cards
      ══════════════════════════════════════════════════ */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Loved by Real People
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            From weekend sellers to savvy bargain hunters.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              quote: "Sold my Herman Miller chair in under 4 hours! In-app chat made coordination effortless without sharing my personal number.",
              name: "Sarah Jenkins", location: "Austin, TX",
              avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
            },
            {
              quote: "Found a pristine MacBook Pro for ₹65,000 less than retail. The photo gallery and filter system made comparing options a breeze.",
              name: "David Miller", location: "Seattle, WA",
              avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
            },
            {
              quote: "Clean interface, lightning-fast page loads, and zero spam. This is what modern classifieds should look like.",
              name: "Elena Rostova", location: "New York, NY",
              avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80",
            },
          ].map((t, idx) => (
            <TiltCard key={idx} depth={12} className="h-full">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: idx * 0.12 }}
                className="h-full p-7 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200/90 dark:border-gray-800 shadow-md flex flex-col gap-4 hover:shadow-2xl transition-shadow"
              >
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed italic flex-1">
                  "{t.quote}"
                </p>
                <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover border-2 border-indigo-200 dark:border-indigo-800" />
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.location}</p>
                  </div>
                </div>
              </motion.div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════
          7. CTA — Cinematic Glowing Banner
      ══════════════════════════════════════════════════ */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 30 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          whileHover={{ scale: 1.01 }}
          className="relative overflow-hidden rounded-3xl p-10 sm:p-16 text-white shadow-2xl"
          style={{
            background: "linear-gradient(135deg, #1e0533 0%, #0f172a 30%, #0d1f3c 60%, #0b2239 100%)",
            boxShadow: "0 30px 80px rgba(99,102,241,0.35), inset 0 1px 0 rgba(255,255,255,0.08)",
          }}
        >
          {/* Inner glowing blobs */}
          <div className="absolute top-0 left-1/4 w-80 h-80 bg-indigo-600/25 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-teal-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* Animated rotating ring */}
          <motion.div
            className="absolute -top-20 -right-20 w-80 h-80 rounded-full border border-indigo-500/20 pointer-events-none"
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full border border-teal-500/15 pointer-events-none"
            animate={{ rotate: -360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          />

          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Ready to clear your space or find your next favourite item?
            </h2>
            <p className="mt-4 text-sm sm:text-base text-indigo-200 leading-relaxed">
              Join the community marketplace. Create a free account in under 30 seconds. No credit card required.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/register">
                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Button size="lg" className="bg-white text-indigo-900 hover:bg-gray-100 border-transparent font-bold shadow-[0_0_30px_rgba(255,255,255,0.25)]">
                    Create Free Account
                  </Button>
                </motion.div>
              </Link>
              <Link href="/products">
                <motion.div whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                    Explore Products
                  </Button>
                </motion.div>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

    </div>
  );
}

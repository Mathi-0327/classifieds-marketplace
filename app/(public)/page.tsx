import { db } from "@/lib/db";
import { AnimatedLanding } from "@/components/landing/AnimatedLanding";

async function getHomeData() {
  const [categories, trendingProducts, statsData] = await Promise.all([
    db.category.findMany({
      take: 8,
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { products: { _count: "desc" } },
    }),
    db.product.findMany({
      where: { status: "ACTIVE" },
      orderBy: { views: "desc" },
      take: 8,
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            location: true,
            createdAt: true,
          },
        },
        category: {
          select: { id: true, name: true, slug: true },
        },
        images: {
          orderBy: { position: "asc" },
        },
        _count: {
          select: { favorites: true, conversations: true },
        },
      },
    }),
    Promise.all([
      db.user.count(),
      db.product.count({ where: { status: "ACTIVE" } }),
      db.product.count({ where: { status: "SOLD" } }),
      db.favorite.count(),
    ]),
  ]);

  const [totalUsers, activeListings, soldItems, totalFavorites] = statsData;

  return {
    categories,
    trendingProducts,
    stats: {
      totalUsers,
      activeListings,
      soldItems,
      totalFavorites,
    },
  };
}

export default async function HomePage() {
  const { categories, trendingProducts, stats } = await getHomeData();

  return (
    <AnimatedLanding
      categories={categories}
      trendingProducts={trendingProducts as any}
      stats={stats}
    />
  );
}

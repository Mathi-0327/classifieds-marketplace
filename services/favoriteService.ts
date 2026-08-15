import { db } from "@/lib/db";

export const favoriteService = {
  async getUserFavorites(userId: string) {
    const favorites = await db.favorite.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        product: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                avatar: true,
                location: true,
              },
            },
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
            images: {
              orderBy: { position: "asc" },
            },
            _count: {
              select: { favorites: true },
            },
          },
        },
      },
    });

    return favorites.map((f) => ({
      ...f.product,
      isFavorited: true,
      favoriteCreatedAt: f.createdAt,
    }));
  },

  async addFavorite(userId: string, productId: string) {
    // Check if product exists
    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new Error("Product not found");
    }

    // Upsert / Safe add to prevent duplicate error
    const existing = await db.favorite.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    if (existing) {
      return { favorited: true, alreadyExists: true };
    }

    await db.favorite.create({
      data: {
        userId,
        productId,
      },
    });

    return { favorited: true, alreadyExists: false };
  },

  async removeFavorite(userId: string, productId: string) {
    await db.favorite.deleteMany({
      where: {
        userId,
        productId,
      },
    });

    return { favorited: false };
  },

  async isProductFavorited(userId: string, productId: string): Promise<boolean> {
    const favorite = await db.favorite.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    return !!favorite;
  },
};

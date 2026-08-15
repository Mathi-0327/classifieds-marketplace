import { db } from "@/lib/db";
import { Condition, ProductStatus } from "@/types";

export interface ProductFilterParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: Condition | string;
  location?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  pageSize?: number;
  status?: ProductStatus | string;
  sellerId?: string;
}

export const productService = {
  async getProducts(params: ProductFilterParams) {
    const page = Math.max(1, params.page || 1);
    const pageSize = Math.min(50, Math.max(1, params.pageSize || 12));
    const skip = (page - 1) * pageSize;

    const where: any = {
      status: (params.status as any) || "ACTIVE",
    };

    if (params.sellerId) {
      where.sellerId = params.sellerId;
    }

    if (params.category && params.category !== "all") {
      where.category = {
        slug: params.category,
      };
    }

    if (params.condition && params.condition !== "all") {
      where.condition = params.condition;
    }

    if (params.location && params.location.trim()) {
      where.location = {
        contains: params.location.trim(),
      };
    }

    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      where.price = {};
      if (params.minPrice !== undefined && !isNaN(params.minPrice)) {
        where.price.gte = params.minPrice;
      }
      if (params.maxPrice !== undefined && !isNaN(params.maxPrice)) {
        where.price.lte = params.maxPrice;
      }
    }

    if (params.q && params.q.trim()) {
      const query = params.q.trim();
      where.OR = [
        { title: { contains: query } },
        { description: { contains: query } },
        { location: { contains: query } },
      ];
    }

    let orderBy: any = { createdAt: "desc" };
    if (params.sort === "price_asc") {
      orderBy = { price: "asc" };
    } else if (params.sort === "price_desc") {
      orderBy = { price: "desc" };
    } else if (params.sort === "popular") {
      orderBy = { views: "desc" };
    }

    const [total, items] = await Promise.all([
      db.product.count({ where }),
      db.product.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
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
            select: {
              favorites: true,
              conversations: true,
            },
          },
        },
      }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  },

  async getProductById(id: string, incrementView = false) {
    if (incrementView) {
      await db.product.update({
        where: { id },
        data: { views: { increment: 1 } },
      }).catch(() => null);
    }

    const product = await db.product.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            location: true,
            phone: true,
            createdAt: true,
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
          select: {
            favorites: true,
            conversations: true,
          },
        },
      },
    });

    return product;
  },

  async createProduct(
    sellerId: string,
    data: {
      title: string;
      description: string;
      price: number;
      negotiable: boolean;
      condition: Condition | string;
      location: string;
      categoryId: string;
      images: { url: string; position: number }[];
    }
  ) {
    const product = await db.product.create({
      data: {
        sellerId,
        categoryId: data.categoryId,
        title: data.title.trim(),
        description: data.description.trim(),
        price: data.price,
        negotiable: data.negotiable || false,
        condition: data.condition as any,
        location: data.location.trim(),
        status: "ACTIVE",
        images: {
          create: data.images.map((img, index) => ({
            url: img.url,
            position: img.position ?? index,
          })),
        },
      },
      include: {
        images: true,
        category: true,
      },
    });

    return product;
  },

  async updateProduct(
    id: string,
    data: {
      title?: string;
      description?: string;
      price?: number;
      negotiable?: boolean;
      condition?: Condition | string;
      location?: string;
      categoryId?: string;
      status?: ProductStatus | string;
      images?: { url: string; position: number }[];
    }
  ) {
    if (data.images && data.images.length > 0) {
      await db.productImage.deleteMany({
        where: { productId: id },
      });
    }

    const updated = await db.product.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title.trim() }),
        ...(data.description && { description: data.description.trim() }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.negotiable !== undefined && { negotiable: data.negotiable }),
        ...(data.condition && { condition: data.condition as any }),
        ...(data.location && { location: data.location.trim() }),
        ...(data.categoryId && { categoryId: data.categoryId }),
        ...(data.status && { status: data.status as any }),
        ...(data.images && data.images.length > 0 && {
          images: {
            create: data.images.map((img, index) => ({
              url: img.url,
              position: img.position ?? index,
            })),
          },
        }),
      },
      include: {
        images: true,
        category: true,
      },
    });

    return updated;
  },

  async deleteProduct(id: string, soft = true) {
    if (soft) {
      return await db.product.update({
        where: { id },
        data: { status: "REMOVED" },
      });
    }
    return await db.product.delete({
      where: { id },
    });
  },

  async getSellerStats(sellerId: string) {
    const [totalListings, activeListings, soldListings, products] = await Promise.all([
      db.product.count({ where: { sellerId } }),
      db.product.count({ where: { sellerId, status: "ACTIVE" } }),
      db.product.count({ where: { sellerId, status: "SOLD" } }),
      db.product.findMany({
        where: { sellerId },
        select: {
          id: true,
          views: true,
          _count: {
            select: { favorites: true, conversations: true },
          },
        },
      }),
    ]);

    const totalViews = products.reduce((sum, p) => sum + (p.views || 0), 0);
    const totalFavorites = products.reduce((sum, p) => sum + (p._count?.favorites || 0), 0);
    const totalInquiries = products.reduce((sum, p) => sum + (p._count?.conversations || 0), 0);

    return {
      totalListings,
      activeListings,
      soldListings,
      totalViews,
      totalFavorites,
      totalInquiries,
    };
  },
};

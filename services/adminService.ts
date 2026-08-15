import { db } from "@/lib/db";
import { Role, ProductStatus } from "@/types";

export const adminService = {
  async getDashboardStats() {
    const [
      totalUsers,
      totalBuyers,
      totalSellers,
      totalProducts,
      activeListings,
      soldProducts,
      totalReports,
      pendingReports,
      categoriesCount,
      recentUsers,
      recentProducts,
    ] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { role: "BUYER" } }),
      db.user.count({ where: { role: "SELLER" } }),
      db.product.count(),
      db.product.count({ where: { status: "ACTIVE" } }),
      db.product.count({ where: { status: "SOLD" } }),
      db.report.count(),
      db.report.count({ where: { status: "PENDING" } }),
      db.category.count(),
      db.user.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isSuspended: true,
          createdAt: true,
        },
      }),
      db.product.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          seller: { select: { name: true, email: true } },
          category: { select: { name: true } },
        },
      }),
    ]);

    // Categories breakdown
    const categoriesWithCounts = await db.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return {
      stats: {
        totalUsers,
        totalBuyers,
        totalSellers,
        totalProducts,
        activeListings,
        soldProducts,
        totalReports,
        pendingReports,
        categoriesCount,
      },
      categoryStats: categoriesWithCounts.map((c) => ({
        name: c.name,
        count: c._count.products,
      })),
      recentUsers,
      recentProducts,
    };
  },

  async getUsers(params?: { search?: string; role?: string; status?: string }) {
    const where: any = {};
    if (params?.role && params.role !== "ALL") {
      where.role = params.role;
    }
    if (params?.status && params.status !== "ALL") {
      where.isSuspended = params.status === "SUSPENDED";
    }
    if (params?.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [{ name: { contains: q } }, { email: { contains: q } }, { location: { contains: q } }];
    }

    const users = await db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        location: true,
        avatar: true,
        isSuspended: true,
        createdAt: true,
        _count: {
          select: {
            products: true,
            reportsFiled: true,
          },
        },
      },
    });

    return users;
  },

  async toggleUserSuspension(userId: string, isSuspended: boolean) {
    const user = await db.user.update({
      where: { id: userId },
      data: { isSuspended },
      select: {
        id: true,
        name: true,
        email: true,
        isSuspended: true,
      },
    });

    return user;
  },

  async deleteUser(userId: string) {
    return await db.user.delete({
      where: { id: userId },
    });
  },

  async getAdminProducts(params?: { search?: string; status?: string; categoryId?: string }) {
    const where: any = {};
    if (params?.status && params.status !== "ALL") {
      where.status = params.status;
    }
    if (params?.categoryId && params.categoryId !== "ALL") {
      where.categoryId = params.categoryId;
    }
    if (params?.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { location: { contains: q } },
        { seller: { name: { contains: q } } },
      ];
    }

    const products = await db.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        seller: { select: { id: true, name: true, email: true, isSuspended: true } },
        category: { select: { id: true, name: true } },
        images: { take: 1, orderBy: { position: "asc" } },
        _count: {
          select: { reports: true, favorites: true },
        },
      },
    });

    return products;
  },

  async setProductStatus(productId: string, status: ProductStatus | string) {
    return await db.product.update({
      where: { id: productId },
      data: { status: status as any },
    });
  },

  async getCategories() {
    return await db.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  },

  async createCategory(data: { name: string; slug: string }) {
    const slug = data.slug.toLowerCase().trim();
    const existing = await db.category.findUnique({ where: { slug } });
    if (existing) {
      throw new Error("Category with this slug already exists.");
    }
    return await db.category.create({
      data: {
        name: data.name.trim(),
        slug,
      },
    });
  },

  async updateCategory(id: string, data: { name?: string; slug?: string }) {
    return await db.category.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name.trim() }),
        ...(data.slug && { slug: data.slug.toLowerCase().trim() }),
      },
    });
  },

  async deleteCategory(id: string) {
    const productsCount = await db.product.count({
      where: { categoryId: id },
    });

    if (productsCount > 0) {
      throw new Error(`Cannot delete category with ${productsCount} associated products. Please reassign or delete products first.`);
    }

    return await db.category.delete({
      where: { id },
    });
  },
};

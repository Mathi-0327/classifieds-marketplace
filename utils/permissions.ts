import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Role } from "@/types";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user || null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireRole(allowedRoles: Role[]) {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role as Role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export async function assertOwnsProduct(userId: string, productId: string, role?: Role) {
  if (role === "ADMIN") return true;

  const product = await db.product.findUnique({
    where: { id: productId },
    select: { sellerId: true },
  });

  if (!product) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  if (product.sellerId !== userId) {
    throw new Error("FORBIDDEN_NOT_OWNER");
  }

  return true;
}

export function handleAuthError(error: any) {
  if (error?.message === "UNAUTHORIZED") {
    return NextResponse.json(
      { success: false, error: { message: "Authentication required to perform this action." } },
      { status: 401 }
    );
  }
  if (error?.message === "FORBIDDEN" || error?.message === "FORBIDDEN_NOT_OWNER") {
    return NextResponse.json(
      { success: false, error: { message: "You do not have permission to perform this action." } },
      { status: 403 }
    );
  }
  if (error?.message === "PRODUCT_NOT_FOUND") {
    return NextResponse.json(
      { success: false, error: { message: "The requested product was not found." } },
      { status: 404 }
    );
  }
  return NextResponse.json(
    { success: false, error: { message: error?.message || "Internal server error." } },
    { status: 500 }
  );
}

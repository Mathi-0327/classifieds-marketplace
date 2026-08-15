import { NextRequest, NextResponse } from "next/server";
import { adminService } from "@/services/adminService";
import { requireRole, handleAuthError } from "@/utils/permissions";

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search") || undefined;
    const status = searchParams.get("status") || undefined;
    const categoryId = searchParams.get("categoryId") || undefined;

    const products = await adminService.getAdminProducts({ search, status, categoryId });

    return NextResponse.json({
      success: true,
      data: products,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

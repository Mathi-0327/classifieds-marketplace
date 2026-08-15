import { NextResponse } from "next/server";
import { adminService } from "@/services/adminService";
import { requireRole, handleAuthError } from "@/utils/permissions";

export async function GET() {
  try {
    await requireRole(["ADMIN"]);
    const stats = await adminService.getDashboardStats();

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

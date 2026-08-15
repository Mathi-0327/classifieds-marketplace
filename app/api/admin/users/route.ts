import { NextRequest, NextResponse } from "next/server";
import { adminService } from "@/services/adminService";
import { requireRole, handleAuthError } from "@/utils/permissions";

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search") || undefined;
    const role = searchParams.get("role") || undefined;
    const status = searchParams.get("status") || undefined;

    const users = await adminService.getUsers({ search, role, status });

    return NextResponse.json({
      success: true,
      data: users,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

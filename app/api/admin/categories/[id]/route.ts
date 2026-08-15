import { NextRequest, NextResponse } from "next/server";
import { adminService } from "@/services/adminService";
import { requireRole, handleAuthError } from "@/utils/permissions";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = params;
    const body = await req.json();

    const category = await adminService.updateCategory(id, body);

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = params;

    await adminService.deleteCategory(id);

    return NextResponse.json({
      success: true,
      data: { message: "Category deleted successfully." },
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

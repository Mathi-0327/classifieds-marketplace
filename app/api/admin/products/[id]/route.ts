import { NextRequest, NextResponse } from "next/server";
import { adminService } from "@/services/adminService";
import { requireRole, handleAuthError } from "@/utils/permissions";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = params;
    const body = await req.json();

    const { status } = body;
    if (!status) {
      return NextResponse.json(
        { success: false, error: { message: "Status is required." } },
        { status: 400 }
      );
    }

    const updated = await adminService.setProductStatus(id, status);

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireRole(["ADMIN"]);
    const { id } = params;

    const updated = await adminService.setProductStatus(id, "REMOVED");

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

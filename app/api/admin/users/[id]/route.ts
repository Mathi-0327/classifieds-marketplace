import { NextRequest, NextResponse } from "next/server";
import { adminService } from "@/services/adminService";
import { requireRole, handleAuthError } from "@/utils/permissions";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const admin = await requireRole(["ADMIN"]);
    const { id } = params;

    if (id === admin.id) {
      return NextResponse.json(
        { success: false, error: { message: "You cannot suspend or modify your own admin account." } },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { isSuspended } = body;

    const user = await adminService.toggleUserSuspension(id, Boolean(isSuspended));

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const admin = await requireRole(["ADMIN"]);
    const { id } = params;

    if (id === admin.id) {
      return NextResponse.json(
        { success: false, error: { message: "You cannot delete your own admin account." } },
        { status: 400 }
      );
    }

    await adminService.deleteUser(id);

    return NextResponse.json({
      success: true,
      data: { message: "User deleted successfully." },
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

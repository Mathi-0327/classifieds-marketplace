import { NextRequest, NextResponse } from "next/server";
import { reportService } from "@/services/reportService";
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

    const updated = await reportService.updateReportStatus(id, status);

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { reportService } from "@/services/reportService";
import { requireRole, handleAuthError } from "@/utils/permissions";

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const { searchParams } = new URL(req.url);

    const status = searchParams.get("status") || undefined;
    const reason = searchParams.get("reason") || undefined;

    const reports = await reportService.getReports(status, reason);

    return NextResponse.json({
      success: true,
      data: reports,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

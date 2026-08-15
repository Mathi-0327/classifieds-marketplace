import { NextRequest, NextResponse } from "next/server";
import { reportService } from "@/services/reportService";
import { requireAuth, handleAuthError } from "@/utils/permissions";
import { reportSchema } from "@/utils/validation";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();

    const validated = reportSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: { message: "Invalid report data." } },
        { status: 400 }
      );
    }

    const report = await reportService.createReport(user.id, validated.data);

    return NextResponse.json(
      {
        success: true,
        data: report,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return handleAuthError(error);
  }
}

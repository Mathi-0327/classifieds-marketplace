import { NextRequest, NextResponse } from "next/server";
import { adminService } from "@/services/adminService";
import { requireRole, handleAuthError } from "@/utils/permissions";
import { categorySchema } from "@/utils/validation";

export async function GET() {
  try {
    const categories = await adminService.getCategories();
    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error?.message || "Failed to fetch categories." } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const body = await req.json();

    const validated = categorySchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: { message: "Invalid category data." } },
        { status: 400 }
      );
    }

    const category = await adminService.createCategory(validated.data);

    return NextResponse.json(
      { success: true, data: category },
      { status: 201 }
    );
  } catch (error: any) {
    return handleAuthError(error);
  }
}

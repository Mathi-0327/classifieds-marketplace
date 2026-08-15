import { NextRequest, NextResponse } from "next/server";
import { resetPasswordSchema } from "@/utils/validation";
import { userService } from "@/services/userService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = resetPasswordSchema.safeParse(body);

    if (!validated.success) {
      const fieldErrors: Record<string, string> = {};
      validated.error.issues.forEach((issue) => {
        const fieldName = issue.path[0] as string;
        fieldErrors[fieldName] = issue.message;
      });

      return NextResponse.json(
        { success: false, error: { message: "Validation error", fields: fieldErrors } },
        { status: 400 }
      );
    }

    const result = await userService.resetPassword(validated.data.token, validated.data.password);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error?.message || "Failed to reset password." } },
      { status: 400 }
    );
  }
}

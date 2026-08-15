import { NextRequest, NextResponse } from "next/server";
import { registerSchema } from "@/utils/validation";
import { userService } from "@/services/userService";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "anonymous";
    const { allowed } = checkRateLimit(`register_${ip}`, 10, 60000);
    if (!allowed) {
      return NextResponse.json(
        { success: false, error: { message: "Too many registration attempts. Please try again later." } },
        { status: 429 }
      );
    }

    const body = await req.json();
    const validatedData = registerSchema.safeParse(body);

    if (!validatedData.success) {
      const fieldErrors: Record<string, string> = {};
      validatedData.error.issues.forEach((issue) => {
        const fieldName = issue.path[0] as string;
        fieldErrors[fieldName] = issue.message;
      });

      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Validation failed. Please check the entered fields.",
            fields: fieldErrors,
          },
        },
        { status: 400 }
      );
    }

    const user = await userService.register(validatedData.data);

    return NextResponse.json(
      {
        success: true,
        data: user,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: error?.message || "Failed to register account.",
        },
      },
      { status: 400 }
    );
  }
}

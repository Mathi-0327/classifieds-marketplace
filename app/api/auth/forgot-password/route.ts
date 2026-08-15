import { NextRequest, NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/utils/validation";
import { userService } from "@/services/userService";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "anonymous";
    const { allowed } = checkRateLimit(`forgot_pw_${ip}`, 5, 60000);
    if (!allowed) {
      return NextResponse.json(
        { success: false, error: { message: "Too many password reset requests. Please try again later." } },
        { status: 429 }
      );
    }

    const body = await req.json();
    const validated = forgotPasswordSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: { message: "Invalid email address format." } },
        { status: 400 }
      );
    }

    const result = await userService.generatePasswordResetToken(validated.data.email);

    return NextResponse.json({
      success: true,
      data: {
        message: "If an account with that email exists, a password reset link has been sent.",
        ...(process.env.NODE_ENV === "development" ? { debugToken: (result as any).token } : {}),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error?.message || "Internal server error" } },
      { status: 500 }
    );
  }
}

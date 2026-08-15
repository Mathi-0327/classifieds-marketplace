import { NextRequest, NextResponse } from "next/server";
import { messageService } from "@/services/messageService";
import { requireAuth, handleAuthError } from "@/utils/permissions";
import { messageSchema } from "@/utils/validation";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();

    const { allowed } = checkRateLimit(`msg_${user.id}`, 30, 60000);
    if (!allowed) {
      return NextResponse.json(
        { success: false, error: { message: "You are sending messages too quickly. Please slow down." } },
        { status: 429 }
      );
    }

    const body = await req.json();
    const validated = messageSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: { message: "Message content cannot be empty." } },
        { status: 400 }
      );
    }

    if (validated.data.receiverId && validated.data.receiverId === user.id) {
      return NextResponse.json(
        { success: false, error: { message: "You cannot send messages to yourself." } },
        { status: 400 }
      );
    }

    const result = await messageService.sendMessage(user.id, validated.data);

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return handleAuthError(error);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { conversationService } from "@/services/conversationService";
import { requireAuth, handleAuthError } from "@/utils/permissions";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const { id } = params;

    const conversation = await conversationService.getConversationById(id, user.id);

    return NextResponse.json({
      success: true,
      data: conversation,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

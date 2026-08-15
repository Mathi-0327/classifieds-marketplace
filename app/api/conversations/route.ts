import { NextRequest, NextResponse } from "next/server";
import { conversationService } from "@/services/conversationService";
import { requireAuth, handleAuthError } from "@/utils/permissions";

export async function GET() {
  try {
    const user = await requireAuth();
    const conversations = await conversationService.getUserConversations(user.id);

    return NextResponse.json({
      success: true,
      data: conversations,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();

    const { sellerId, productId } = body;
    if (!sellerId || !productId) {
      return NextResponse.json(
        { success: false, error: { message: "Seller ID and Product ID are required." } },
        { status: 400 }
      );
    }

    if (user.id === sellerId) {
      return NextResponse.json(
        { success: false, error: { message: "You cannot start a conversation with yourself." } },
        { status: 400 }
      );
    }

    const conversation = await conversationService.getOrCreateConversation(
      user.id,
      sellerId,
      productId
    );

    return NextResponse.json({
      success: true,
      data: conversation,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

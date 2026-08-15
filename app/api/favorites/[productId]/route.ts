import { NextRequest, NextResponse } from "next/server";
import { favoriteService } from "@/services/favoriteService";
import { requireAuth, handleAuthError } from "@/utils/permissions";

export async function DELETE(req: NextRequest, { params }: { params: { productId: string } }) {
  try {
    const user = await requireAuth();
    const { productId } = params;

    const result = await favoriteService.removeFavorite(user.id, productId);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

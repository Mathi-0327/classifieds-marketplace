import { NextRequest, NextResponse } from "next/server";
import { favoriteService } from "@/services/favoriteService";
import { requireAuth, handleAuthError } from "@/utils/permissions";
import { favoriteSchema } from "@/utils/validation";

export async function GET() {
  try {
    const user = await requireAuth();
    const favorites = await favoriteService.getUserFavorites(user.id);

    return NextResponse.json({
      success: true,
      data: favorites,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();

    const validated = favoriteSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: { message: "Invalid product ID." } },
        { status: 400 }
      );
    }

    const result = await favoriteService.addFavorite(user.id, validated.data.productId);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

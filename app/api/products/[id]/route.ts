import { NextRequest, NextResponse } from "next/server";
import { productService } from "@/services/productService";
import { getCurrentUser, assertOwnsProduct, handleAuthError } from "@/utils/permissions";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const product = await productService.getProductById(id, true);

    if (!product) {
      return NextResponse.json(
        { success: false, error: { message: "Product not found." } },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error?.message || "Internal server error" } },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { message: "Unauthorized" } },
        { status: 401 }
      );
    }

    const { id } = params;
    await assertOwnsProduct(user.id, id, user.role);

    const body = await req.json();
    const updated = await productService.updateProduct(id, body);

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: { message: "Unauthorized" } },
        { status: 401 }
      );
    }

    const { id } = params;
    await assertOwnsProduct(user.id, id, user.role);

    const deleted = await productService.deleteProduct(id, true);

    return NextResponse.json({
      success: true,
      data: deleted,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

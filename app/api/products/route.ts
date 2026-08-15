import { NextRequest, NextResponse } from "next/server";
import { productService } from "@/services/productService";
import { fullProductSchema } from "@/utils/validation";
import { requireRole, handleAuthError } from "@/utils/permissions";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const q = searchParams.get("q") || undefined;
    const category = searchParams.get("category") || undefined;
    const condition = searchParams.get("condition") || undefined;
    const location = searchParams.get("location") || undefined;
    const sort = (searchParams.get("sort") as any) || "newest";
    const status = searchParams.get("status") || "ACTIVE";
    const sellerId = searchParams.get("sellerId") || undefined;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const pageSize = parseInt(searchParams.get("pageSize") || "12", 10);

    const minPrice = searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined;

    const result = await productService.getProducts({
      q,
      category,
      condition,
      location,
      sort,
      status,
      sellerId,
      page,
      pageSize,
      minPrice,
      maxPrice,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error?.message || "Failed to fetch products." } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(["SELLER", "ADMIN"]);
    const body = await req.json();

    const validated = fullProductSchema.safeParse(body);
    if (!validated.success) {
      const fieldErrors: Record<string, string> = {};
      validated.error.issues.forEach((issue) => {
        fieldErrors[issue.path.join(".")] = issue.message;
      });

      return NextResponse.json(
        {
          success: false,
          error: { message: "Invalid product information", fields: fieldErrors },
        },
        { status: 400 }
      );
    }

    const product = await productService.createProduct(user.id, validated.data);

    return NextResponse.json(
      {
        success: true,
        data: product,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return handleAuthError(error);
  }
}

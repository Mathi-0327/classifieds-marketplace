import { NextResponse } from "next/server";
import { generateUploadSignature } from "@/lib/cloudinary";
import { requireAuth, handleAuthError } from "@/utils/permissions";

export async function GET() {
  try {
    await requireAuth();
    const signatureData = generateUploadSignature();

    return NextResponse.json({
      success: true,
      data: signatureData,
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

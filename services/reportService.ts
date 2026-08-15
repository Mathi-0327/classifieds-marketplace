import { db } from "@/lib/db";
import { ReportReason, ReportStatus } from "@/types";

export const reportService = {
  async createReport(
    reporterId: string,
    data: {
      productId: string;
      reason: ReportReason | string;
      description?: string;
    }
  ) {
    const product = await db.product.findUnique({
      where: { id: data.productId },
    });

    if (!product) {
      throw new Error("Product not found.");
    }

    const report = await db.report.create({
      data: {
        reporterId,
        productId: data.productId,
        reason: data.reason as any,
        description: data.description?.trim() || null,
        status: "PENDING",
      },
      include: {
        product: { select: { id: true, title: true } },
      },
    });

    return report;
  },

  async getReports(status?: string, reason?: string) {
    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status;
    }
    if (reason && reason !== "ALL") {
      where.reason = reason;
    }

    const reports = await db.report.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        reporter: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        product: {
          include: {
            seller: { select: { id: true, name: true, email: true, isSuspended: true } },
            images: { take: 1, orderBy: { position: "asc" } },
          },
        },
      },
    });

    return reports;
  },

  async updateReportStatus(reportId: string, status: ReportStatus | string) {
    const report = await db.report.update({
      where: { id: reportId },
      data: {
        status: status as any,
        resolvedAt: status === "RESOLVED" || status === "DISMISSED" ? new Date() : null,
      },
    });

    return report;
  },
};

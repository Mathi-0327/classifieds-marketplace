import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import crypto from "crypto";

// In-memory token store for password resets (or can be in DB)
const resetTokenStore = new Map<string, { email: string; expires: number }>();

export const userService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
    accountType: "BUYER" | "SELLER";
    phone?: string;
    location?: string;
  }) {
    const existing = await db.user.findUnique({
      where: { email: data.email.toLowerCase().trim() },
    });

    if (existing) {
      throw new Error("An account with this email address already exists.");
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(data.name)}`;

    const user = await db.user.create({
      data: {
        name: data.name.trim(),
        email: data.email.toLowerCase().trim(),
        password: hashedPassword,
        role: data.accountType,
        phone: data.phone?.trim() || null,
        location: data.location?.trim() || null,
        avatar,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        location: true,
        avatar: true,
        createdAt: true,
      },
    });

    return user;
  },

  async updateProfile(
    userId: string,
    data: {
      name?: string;
      phone?: string;
      location?: string;
      avatar?: string;
    }
  ) {
    const updated = await db.user.update({
      where: { id: userId },
      data: {
        ...(data.name && { name: data.name.trim() }),
        ...(data.phone !== undefined && { phone: data.phone.trim() || null }),
        ...(data.location !== undefined && { location: data.location.trim() || null }),
        ...(data.avatar && { avatar: data.avatar }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        location: true,
        avatar: true,
        createdAt: true,
      },
    });

    return updated;
  },

  async generatePasswordResetToken(email: string) {
    const user = await db.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      // Don't leak user existence
      return { success: true };
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = Date.now() + 3600000; // 1 hour

    resetTokenStore.set(token, {
      email: user.email,
      expires,
    });

    // In a production app, trigger real email sending here
    console.log(`[AUTH] Password reset token generated for ${user.email}: ${token}`);
    return { success: true, token };
  },

  async resetPassword(token: string, newPassword: string) {
    const record = resetTokenStore.get(token);

    if (!record || Date.now() > record.expires) {
      throw new Error("Invalid or expired password reset token.");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.user.update({
      where: { email: record.email },
      data: { password: hashedPassword },
    });

    resetTokenStore.delete(token);
    return { success: true, message: "Password updated successfully." };
  },
};

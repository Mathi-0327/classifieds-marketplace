import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    phone: z.string().optional(),
    location: z.string().min(2, "Location is required"),
    accountType: z.enum(["BUYER", "SELLER"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Token is required"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// Multi-step product schemas
export const productBasicInfoSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100, "Title cannot exceed 100 characters"),
  categoryId: z.string().min(1, "Please select a category"),
  description: z.string().min(20, "Description must be at least 20 characters").max(3000, "Description too long"),
});

export const productPriceSchema = z.object({
  price: z.coerce.number().positive("Price must be greater than 0"),
  negotiable: z.boolean().default(false),
});

export const productConditionSchema = z.object({
  condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR"]),
});

export const productLocationSchema = z.object({
  city: z.string().min(2, "City is required"),
  area: z.string().min(2, "Area / Neighborhood is required"),
});

export const productImagesSchema = z.object({
  images: z
    .array(
      z.object({
        url: z.string().url("Invalid image URL"),
        position: z.number().int().default(0),
      })
    )
    .min(1, "Please provide at least 1 image")
    .max(10, "Maximum 10 images allowed"),
});

export const fullProductSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100),
  categoryId: z.string().min(1, "Category is required"),
  description: z.string().min(20, "Description must be at least 20 characters").max(3000),
  price: z.coerce.number().positive("Price must be greater than 0"),
  negotiable: z.boolean().default(false),
  condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR"]),
  location: z.string().min(2, "Location is required"),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        position: z.number().int().default(0),
      })
    )
    .min(1, "At least 1 product image is required"),
  status: z.enum(["ACTIVE", "SOLD", "DRAFT", "REMOVED"]).default("ACTIVE"),
});

export const messageSchema = z.object({
  conversationId: z.string().optional(),
  productId: z.string().optional(),
  receiverId: z.string().optional(),
  content: z.string().min(1, "Message cannot be empty").max(2000, "Message too long"),
});

export const reportSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  reason: z.enum(["FRAUD", "SPAM", "FAKE_PRODUCT", "INAPPROPRIATE", "INCORRECT_INFO", "OTHER"]),
  description: z.string().max(1000).optional(),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters"),
  slug: z.string().min(2, "Category slug must be at least 2 characters").regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
});

export const favoriteSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
});

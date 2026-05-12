import { z } from "zod";

export const storeSchema = z.object({
  name: z
    .string()
    .min(3, "Store name must be at least 3 characters")
    .max(50, "Store name cannot exceed 50 characters"),

  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .regex(
      /^[a-z0-9_]+$/,
      "Username must contain only lowercase letters, numbers, and underscores (no spaces)",
    ),

  description: z
    .string()
    .min(20, "Description must be at least 20 characters long"),

  email: z.string().email({ message: "Invalid email address" }),
  contact: z.string().min(10, "Contact number must be at least 10 digits"),

  address: z.string().min(10, "Please provide a detailed physical address"),

  image: z
    .any()
    .refine(
      (file) => file !== null && file !== undefined,
      "Store logo is required",
    )
    .refine(
      (file) => file?.size <= 2 * 1024 * 1024,
      "Image size must be less than 2MB",
    ),
});

export const categorySchema = z.object({
  name: z
    .string()
    .min(3, "Category name must be at least 3 characters")
    .max(20, "Category name is too long")
    .trim(),
});

export const couponSchema = z.object({
  code: z
    .string()
    .min(3, "Code must be at least 3 characters")
    .max(15)
    .toUpperCase(),
  description: z.string().min(5, "Description is too short"),
  discount: z.number().min(1, "Min discount 1%").max(100, "Max discount 100%"),
  expiresAt: z.string().refine((date) => new Date(date) > new Date(), {
    message: "Expiry date must be in the future",
  }),
});

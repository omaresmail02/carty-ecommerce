import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import authAdmin from "@/middleware/authAdmin";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId } = await auth();
  const isAdmin = await authAdmin(userId);

  if (!isAdmin) throw new AppError("Not authorized", 403);

  const { name } = await req.json();
  if (!name) throw new AppError("Category name is required", 400);

  const category = await prisma.category.create({
    data: { name: name.trim().toLowerCase() },
  });

  return NextResponse.json({
    category,
    message: "Category created successfully",
  });
});

export const DELETE = catchAsync(async (req) => {
  const { userId } = await auth();
  const isAdmin = await authAdmin(userId);

  if (!isAdmin) throw new AppError("Not authorized", 403);

  const { id } = await req.json();

  if (!id) throw new AppError("Category id is required", 400);

  const productsCount = await prisma.product.count({
    where: { categoryId: id },
  });

  if (productsCount > 0)
    throw new AppError("Cannot delete category with products", 400);

  await prisma.category.delete({
    where: { id },
  });

  return NextResponse.json({ message: "Category deleted successfully" });
});

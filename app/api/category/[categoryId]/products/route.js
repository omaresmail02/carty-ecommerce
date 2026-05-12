import { prisma } from "@/db";
import { catchAsync } from "@/lib/catchAsync";
import { NextResponse } from "next/server";
import { AppError } from "@/lib/AppError";

export const GET = catchAsync(async (req, { params }) => {
  const { categoryId } = await params;

  if (!categoryId) {
    throw new AppError("Category id is required", 400);
  }

  const products = await prisma.product.findMany({
    where: { categoryId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      price: true,
      mrp: true,
      images: true,
      category: true,
    },
  });

  return NextResponse.json({ products });
});

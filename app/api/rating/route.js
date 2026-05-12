import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId } = await auth();
  const { rating, review, orderId, productId } = await req.json();

  if (!userId) throw new AppError("Unauthorized", 401);

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
  });

  if (!order) throw new AppError("Order not found", 404);

  const isAlreadyRated = await prisma.rating.findFirst({
    where: { productId, orderId, userId },
  });

  if (isAlreadyRated) throw new AppError("Product already rated", 400);

  const response = await prisma.rating.create({
    data: { rating, review, userId, productId, orderId },
  });

  return NextResponse.json({
    message: "Rating added successfully",
    rating: response,
  });
});

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();

  if (!userId) throw new AppError("Unauthorized", 401);

  const ratings = await prisma.rating.findMany({
    where: {
      userId,
    },
  });

  return NextResponse.json({ ratings });
});

import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId } = await auth();
  if (!userId) {
    throw new AppError("Unauthorized", 401);
  }
  const { cart } = await req.json();

  await prisma.user.update({
    where: { id: userId },
    data: { cart: cart },
  });

  return NextResponse.json({ message: "Cart updated successfully" });
});

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();
  if (!userId) {
    throw new AppError("Unauthorized", 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  return NextResponse.json({ cart: user.cart || {} });
});

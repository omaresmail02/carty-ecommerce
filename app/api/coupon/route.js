import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId, has } = await auth();

  if (!userId) throw new AppError("Unauthorized", 401);

  const { code } = await req.json();
  if (!code) throw new AppError("Code not found", 404);

  const coupon = await prisma.coupon.findFirst({
    where: {
      code,
      expiresAt: {
        gt: new Date(),
      },
    },
  });

  if (!coupon) throw new AppError("Invalid or expired coupon", 400);

  if (coupon.forNewUser) {
    const hasOrders = await prisma.order.findFirst({
      where: { userId },
    });

    if (hasOrders) throw new AppError("Coupon valid only for new users", 400);
  }

  if (coupon.forMember) {
    const hasPlusPlan = has({ plan: "plus" });

    if (!hasPlusPlan)
      throw new AppError("Coupon valid only for member users", 400);
  }

  return NextResponse.json({ coupon });
});

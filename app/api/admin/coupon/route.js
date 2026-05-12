import { prisma } from "@/db";
import { inngest } from "@/inngest/client";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import authAdmin from "@/middleware/authAdmin";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId } = await auth();

  if (!userId) throw new AppError("Unauthorized", 401);

  const isAdmin = await authAdmin(userId);

  if (!isAdmin) throw new AppError("Not authorized", 403);

  const { coupon } = await req.json();

  if (!coupon?.code || !coupon?.discount) {
    return NextResponse.json({ error: "Invalid coupon data" }, { status: 400 });
  }

  const newCoupon = {
    ...coupon,
    code: coupon.code.toUpperCase(),
  };

  const existing = await prisma.coupon.findUnique({
    where: { code: newCoupon.code },
  });

  if (existing) {
    return NextResponse.json(
      { error: "Coupon already exists" },
      { status: 400 },
    );
  }

  const createdCoupon = await prisma.coupon.create({
    data: newCoupon,
  });

  if (createdCoupon.expiresAt) {
    await inngest.send({
      name: "app/coupon.expired",
      data: {
        code: createdCoupon.code,
        expires_at: createdCoupon.expiresAt.toISOString(),
      },
    });
  }

  return NextResponse.json({
    message: "Coupon created successfully",
  });
});

export const DELETE = catchAsync(async (req) => {
  const { userId } = await auth();
  const isAdmin = await authAdmin(userId);
  if (!isAdmin) throw new AppError("Not authorized", 403);

  const { searchParams } = req.nextUrl;
  const code = searchParams.get("code");

  await prisma.coupon.delete({ where: { code } });

  return NextResponse.json({ message: "Coupon deleted successfully" });
});

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();
  const isAdmin = await authAdmin(userId);
  if (!isAdmin) throw new AppError("Not authorized", 403);

  const coupons = await prisma.coupon.findMany({});

  return NextResponse.json({ coupons });
});

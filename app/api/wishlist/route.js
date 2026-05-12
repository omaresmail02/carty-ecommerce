import { prisma } from "@/db";
import { catchAsync } from "@/lib/catchAsync";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();
  if (!userId) throw new AppError("Not Authorized", 401);

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  return NextResponse.json({
    wishlist: user?.wishlist || {},
  });
});

export const POST = catchAsync(async (req) => {
  const { userId } = await auth();
  if (!userId) throw new AppError("Not Authorized", 401);

  const body = await req.json();

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      wishlist: body.wishlist,
    },
  });

  return NextResponse.json({
    wishlist: user.wishlist,
  });
});

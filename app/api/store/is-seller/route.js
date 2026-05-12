import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import authSeller from "@/middleware/authSeller";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();
  const isSeller = await authSeller(userId);
  if (!isSeller) throw new AppError("Not Authorized", 401);

  const storeInfo = await prisma.store.findUnique({
    where: { userId },
  });
  return NextResponse.json({ isSeller, storeInfo });
});

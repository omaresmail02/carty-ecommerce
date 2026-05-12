import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import authAdmin from "@/middleware/authAdmin";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();
  const isAdmin = await authAdmin(userId);
  if (!isAdmin) throw new AppError("Not authorized", 403);

  const stores = await prisma.store.findMany({
    where: { status: "approved" },
    include: { user: true },
  });

  return NextResponse.json({ stores });
});

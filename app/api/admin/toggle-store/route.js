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

  const { storeId } = await req.json();
  const store = await prisma.store.findUnique({
    where: { id: storeId },
  });
  if (!store) throw new AppError("store not found", 400);

  await prisma.store.update({
    where: { id: storeId },
    data: { isActive: !store.isActive },
  });

  return NextResponse.json({ message: "store updated successfully" });
});

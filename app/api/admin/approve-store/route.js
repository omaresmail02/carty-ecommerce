import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import authAdmin from "@/middleware/authAdmin";
import { auth, createClerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId } = await auth();
  const isAdmin = await authAdmin(userId);
  if (!isAdmin) throw new AppError("Not authorized", 403);

  const { storeId, status, ownerId } = await req.json();

  if (status === "approved") {
    await prisma.$transaction(async (tx) => {
      await tx.store.update({
        where: { id: storeId },
        data: { status: "approved", isActive: true },
      });

      await tx.user.update({
        where: { id: ownerId },
        data: { role: "seller" },
      });
    });

    const clerk = await createClerkClient({
      secretKey: process.env.CLERK_SECRET_KEY,
    });
    await clerk.users.updateUserMetadata(ownerId, {
      publicMetadata: { role: "seller" },
    });

    return NextResponse.json({
      message: "Store approved and user promoted to seller",
    });
  } else if (status === "rejected") {
    await prisma.store.update({
      where: { id: storeId },
      data: { status: "rejected", isActive: false },
    });

    return NextResponse.json({ message: "Store rejected successfully" });
  }
});

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();
  const isAdmin = await authAdmin(userId);
  if (!isAdmin) throw new AppError("Not authorized", 403);

  const stores = await prisma.store.findMany({
    where: { status: { in: ["pending", "rejected"] } },
    include: {
      user: {
        select: { id: true, name: true, email: true, image: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ stores });
});

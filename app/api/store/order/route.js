import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import authSeller from "@/middleware/authSeller";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId } = await auth();
  const storeId = await authSeller(userId);

  if (!storeId) throw new AppError("Not Authorized", 401);

  const { status, orderId } = await req.json();

  await prisma.order.update({
    where: { storeId, id: orderId },
    data: { status },
  });

  return NextResponse.json({ message: "Order updated successfully" });
});

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();
  const storeId = await authSeller(userId);

  if (!storeId) throw new AppError("Not Authorized", 401);

  const orders = await prisma.order.findMany({
    where: { storeId },
    include: {
      user: true,
      address: true,
      orderItems: { include: { product: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
});

export const DELETE = catchAsync(async (req) => {
  const { userId } = await auth();
  const storeId = await authSeller(userId);

  if (!storeId) throw new AppError("Not Authorized", 401);

  const { id } = await req.json();

  if (!id) throw new AppError("Order id is required", 400);

  await prisma.order.delete({
    where: { id },
  });

  return NextResponse.json({ message: "Order deleted successfully" });
});

import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import authSeller from "@/middleware/authSeller";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();
  const storeId = await authSeller(userId);

  if (!storeId) throw new AppError("Not Authorized", 401);

  const orders = await prisma.order.findMany({
    where: {
      storeId,
    },
  });

  const products = await prisma.product.findMany({
    where: { storeId },
  });

  const ratings = await prisma.rating.findMany({
    where: { productId: { in: products.map((product) => product.id) } },
    include: { user: true, product: true },
  });

  const dashboardData = {
    ratings,
    totalOrders: orders.length,
    totalEarnings: Math.round(
      orders.reduce((acc, order) => acc + order.total, 0),
    ),
    totalProducts: products.length,
  };

  return NextResponse.json({ dashboardData });
});

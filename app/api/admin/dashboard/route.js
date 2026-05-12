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

  const orders = await prisma.order.count();
  const stores = await prisma.store.count();
  const products = await prisma.product.count();

  const allOrders = await prisma.order.findMany({
    select: {
      total: true,
      createdAt: true,
    },
  });

  let totalRevenue = 0;
  allOrders.forEach((order) => (totalRevenue += order.total));
  const revenue = totalRevenue.toFixed(2);

  const dashboardData = {
    orders,
    stores,
    products,
    allOrders,
    revenue,
  };

  return NextResponse.json({ dashboardData });
});

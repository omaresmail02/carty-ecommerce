import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import { verifyPaymobHmac } from "@/lib/paymob";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const body = await req.json();
  const transaction = body.obj;
  const { searchParams } = new URL(req.url);
  const hmacReceived = searchParams.get("hmac");

  if (!transaction || !verifyPaymobHmac(transaction, hmacReceived)) {
    throw new AppError("Unauthorized or Invalid payload", 401);
  }

  const merchantOrderId = transaction.order?.merchant_order_id;
  const orderIds = merchantOrderId?.split(",") || [];
  const success =
    transaction.success && !transaction.is_voided && !transaction.is_refunded;

  if (success && orderIds.length) {
    await prisma.$transaction(async (tx) => {
      const orders = await tx.order.findMany({
        where: { id: { in: orderIds } },
      });
      if (!orders.length) return;

      await tx.order.updateMany({
        where: { id: { in: orderIds } },
        data: { isPaid: true },
      });

      await tx.user.update({
        where: { id: orders[0].userId },
        data: { cart: {} },
      });

      const couponId = orders[0].coupon?.id;
      if (couponId) {
        await tx.couponUsage.upsert({
          where: { userId_couponId: { userId: orders[0].userId, couponId } },
          update: {},
          create: { userId: orders[0].userId, couponId },
        });
      }
    });

    return NextResponse.json({ status: "verified" });
  }

  return NextResponse.json({ status: "failed" });
});

import { prisma } from "@/db";
import { PaymentMethod } from "@/generated/prisma";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import { getPaymobAuthToken } from "@/lib/paymob";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId, has } = await auth();
  if (!userId) throw new AppError("Unauthorized", 401);

  const { addressId, items, couponCode, paymentMethod } = await req.json();
  if (!addressId || !paymentMethod || !items?.length)
    throw new AppError("Missing details", 400);

  const [coupon, hasOrders, products, address] = await Promise.all([
    couponCode
      ? prisma.coupon.findUnique({ where: { code: couponCode } })
      : null,
    prisma.order.findFirst({ where: { userId } }),
    prisma.product.findMany({ where: { id: { in: items.map((i) => i.id) } } }),
    prisma.address.findUnique({ where: { id: addressId } }),
  ]);

  // Validations
  if (couponCode && !coupon) throw new AppError("Invalid coupon", 400);
  if (coupon?.forNewUser && hasOrders)
    throw new AppError("New users only", 400);
  const isPlus = has({ plan: "plus" });
  if (coupon?.forMember && !isPlus)
    throw new AppError("Plus members only", 400);
  if (!address) throw new AppError("Address not found", 404);

  const productMap = new Map(products.map((p) => [p.id, p]));
  const ordersByStore = new Map();

  // Grouping & Stock Check
  for (const item of items) {
    const product = productMap.get(item.id);
    if (!product || product.stock < item.quantity)
      throw new AppError(
        `Only ${product.stock} items available for ${product.name}`,
        400,
      );

    if (!ordersByStore.has(product.storeId))
      ordersByStore.set(product.storeId, []);
    ordersByStore.get(product.storeId).push({ ...item, price: product.price });
  }

  let fullAmount = 0;

  const finalOrders = await prisma.$transaction(async (tx) => {
    let shippingAdded = false;

    for (const item of items) {
      await tx.product.update({
        where: { id: item.id },
        data: { stock: { decrement: item.quantity } },
      });
    }

    const createdOrders = [];
    for (const [storeId, sellerItems] of ordersByStore.entries()) {
      let total = sellerItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
      if (coupon) total -= (total * coupon.discount) / 100;
      if (!isPlus && !shippingAdded) {
        total += 50;
        shippingAdded = true;
      }

      total = Number(total.toFixed(2));
      fullAmount += total;

      const order = await tx.order.create({
        data: {
          userId,
          storeId,
          addressId,
          total,
          paymentMethod,
          coupon: coupon || {},
          orderItems: {
            create: sellerItems.map((i) => ({
              productId: i.id,
              quantity: i.quantity,
              price: i.price,
            })),
          },
        },
      });
      createdOrders.push(order.id);
    }

    if (coupon && paymentMethod === PaymentMethod.COD) {
      await tx.couponUsage.create({ data: { userId, couponId: coupon.id } });
    }
    return createdOrders;
  });

  // Paymob Integration
  if (paymentMethod === PaymentMethod.PAYMOB) {
    const token = await getPaymobAuthToken();
    const amountCents = Math.round(fullAmount * 100);

    const orderRes = await fetch(
      "https://accept.paymob.com/api/ecommerce/orders",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auth_token: token,
          amount_cents: amountCents,
          currency: "EGP",
          merchant_order_id: finalOrders.join(","),
        }),
      },
    );
    const orderData = await orderRes.json();

    const payKeyRes = await fetch(
      "https://accept.paymob.com/api/acceptance/payment_keys",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auth_token: token,
          amount_cents: amountCents,
          order_id: orderData.id,
          currency: "EGP",
          integration_id: Number(process.env.PAYMOB_INTEGRATION_ID),
          billing_data: {
            first_name: address.firstName,
            last_name: address.lastName,
            email: address.email,
            phone_number: address.phone,
            street: address.street,
            city: address.city,
            country: address.country,
            state: address.governorate,
            apartment: "NA",
            floor: "NA",
            building: "NA",
            shipping_method: "NA",
            postal_code: address.postal || "12345",
          },
        }),
      },
    );
    const payKey = await payKeyRes.json();

    if (!payKey.token) {
      throw new AppError(
        payKey.detail || "Failed to generate payment token",
        400,
      );
    }

    return NextResponse.json({
      paymentUrl: `https://accept.paymob.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID}?payment_token=${payKey.token}`,
    });
  }

  return NextResponse.json({
    message: "Success",
    orderIds: finalOrders,
    fullAmount,
  });
});

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();

  if (!userId) throw new AppError("Unauthorized", 401);

  const orders = await prisma.order.findMany({
    where: {
      userId: userId,
      OR: [{ isPaid: true }, { paymentMethod: "COD" }],
    },
    include: {
      address: true,
      orderItems: {
        include: {
          product: true,
        },
      },
      store: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return NextResponse.json({ orders });
});

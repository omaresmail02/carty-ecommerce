import { prisma } from "@/db";
import { catchAsync } from "@/lib/catchAsync";
import { NextResponse } from "next/server";

export const GET = catchAsync(async (req) => {
  const categories = await prisma.category.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return NextResponse.json({ categories });
});

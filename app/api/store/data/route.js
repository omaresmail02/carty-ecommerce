import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import { NextResponse } from "next/server";

export const GET = catchAsync(async (req) => {
  const { searchParams } = new URL(req.url);
  const username = searchParams.get("username").toLowerCase();

  if (!username) throw new AppError("Missing username", 400);

  const store = await prisma.store.findUnique({
    where: {
      username: username,
      isActive: true,
    },
    include: { Product: { include: { rating: true, category: true } } },
  });

  if (!store) throw new AppError("Stroe not found", 400);

  return NextResponse.json({ store });
});

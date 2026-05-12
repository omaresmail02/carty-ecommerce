import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId } = await auth();
  const { address } = await req.json();

  if (!userId) {
    throw new AppError("Unauthorized", 401);
  }

  if (
    !address.firstName ||
    !address.lastName ||
    !address.email ||
    !address.street ||
    !address.city ||
    !address.governorate ||
    !address.postal ||
    !address.country ||
    !address.phone
  ) {
    throw new AppError("All fields are required", 400);
  }

  const newAddress = await prisma.address.create({
    data: {
      userId,
      firstName: address.firstName,
      lastName: address.lastName,
      email: address.email,
      street: address.street,
      city: address.city,
      governorate: address.governorate,
      postal: address.postal,
      country: address.country,
      phone: address.phone,
    },
  });

  return NextResponse.json({
    message: "Address updated successfully",
    newAddress,
  });
});

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();

  if (!userId) {
    throw new AppError("Unauthorized");
  }

  const addresses = await prisma.address.findMany({
    where: { userId },
  });

  return NextResponse.json({ addresses });
});

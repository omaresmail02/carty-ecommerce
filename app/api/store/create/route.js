import imagekit from "@/configs/imagekit";
import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import { storeSchema } from "@/lib/validation/schemas";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export const POST = catchAsync(async (req) => {
  const { userId } = await auth();

  if (!userId) throw new AppError("Unauthorized", 401);

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!dbUser)
    throw new AppError(
      "User record not found. Please ensure your account is synced.",
      404,
    );

  const formData = await req.formData();
  const rawData = {
    name: formData.get("name"),
    username: formData.get("username"),
    description: formData.get("description"),
    email: formData.get("email"),
    contact: formData.get("contact"),
    address: formData.get("address"),
    image: formData.get("image"),
  };

  const validation = storeSchema.safeParse(rawData);
  if (!validation.success)
    throw new AppError(validation.error.errors[0].message, 400);

  const { name, username, description, email, contact, address, image } =
    validation.data;

  const existingStore = await prisma.store.findFirst({
    where: { userId },
  });

  if (existingStore) {
    return NextResponse.json({ status: existingStore.status });
  }

  const isUsernameTaken = await prisma.store.findUnique({
    where: { username: username.toLowerCase() },
  });

  if (isUsernameTaken)
    throw new AppError("This Username is already taken", 400);

  const buffer = Buffer.from(await image.arrayBuffer());
  const uploadResponse = await imagekit.upload({
    file: buffer,
    fileName: `${Date.now()}-${image.name.replace(/\s+/g, "_")}`,
    folder: "logos",
  });

  const optimizedImage = imagekit.url({
    path: uploadResponse.filePath,
    transformation: [{ quality: "auto" }, { format: "webp" }, { width: "512" }],
  });

  const newStore = await prisma.store.create({
    data: {
      userId,
      name,
      description,
      username: username.toLowerCase(),
      email,
      contact,
      address,
      logo: optimizedImage,
    },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { storeId: newStore.id },
  });

  return NextResponse.json({
    message: "Application submitted, waiting for approval.",
  });
});

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();

  if (!userId) throw new AppError("Unauthorized", 401);

  const store = await prisma.store.findFirst({
    where: { userId },
    select: { status: true },
  });

  if (store) {
    return NextResponse.json({ status: store.status });
  }

  return NextResponse.json({ status: "Not registered" });
});

import imagekit from "@/configs/imagekit";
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

  const formData = await req.formData();
  const name = formData.get("name");
  const description = formData.get("description");
  const mrp = formData.get("mrp");
  const price = formData.get("price");
  const categoryId = formData.get("categoryId");
  const stock = formData.get("stock");
  const images = formData.getAll("images");

  if (
    !name ||
    !description ||
    !mrp ||
    !price ||
    !categoryId ||
    !stock ||
    images.length === 0
  )
    throw new AppError("Missing Product Details", 400);

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) throw new AppError("Category not found", 404);

  const imagesUrl = await Promise.all(
    images.map(async (image) => {
      const buffer = Buffer.from(await image.arrayBuffer());
      const response = await imagekit.upload({
        file: buffer,
        fileName: `${Date.now()}-${image.name}`,
        folder: "logos",
      });

      const url = imagekit.url({
        path: response.filePath,
        transformation: [
          { quality: "auto" },
          { format: "webp" },
          { width: "1024" },
        ],
      });
      return url;
    }),
  );

  await prisma.product.create({
    data: {
      name,
      description,
      mrp: Number(mrp),
      price: Number(price),
      categoryId: String(categoryId),
      stock: Number(stock),
      images: imagesUrl,
      storeId,
    },
  });

  return NextResponse.json({ message: "Product added successfully" });
});

export const GET = catchAsync(async (req) => {
  const { userId } = await auth();
  const storeId = await authSeller(userId);
  if (!storeId) throw new AppError("Not Authorized", 401);

  const products = await prisma.product.findMany({
    where: { storeId },
    include: { category: true },
  });

  return NextResponse.json({ products });
});

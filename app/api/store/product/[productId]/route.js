import imagekit from "@/configs/imagekit";
import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import authSeller from "@/middleware/authSeller";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const uploadToImageKit = async (image) => {
  const buffer = Buffer.from(await image.arrayBuffer());
  const response = await imagekit.upload({
    file: buffer,
    fileName: `${Date.now()}-${image.name}`,
    folder: "products",
  });

  return imagekit.url({
    path: response.filePath,
    transformation: [
      { quality: "auto" },
      { format: "webp" },
      { width: "1024" },
    ],
  });
};

export const PATCH = catchAsync(async (req, { params }) => {
  const { productId } = await params;
  const { userId } = await auth();

  const seller = await authSeller(userId);
  if (!seller) throw new AppError("Not Authorized", 401);

  const formData = await req.formData();

  const currentProduct = await prisma.product.findUnique({
    where: { id: productId, storeId: seller.id },
  });

  if (!currentProduct) throw new AppError("Product is not avaliable ", 404);

  const name = formData.get("name") || currentProduct.name;
  const description = formData.get("description") || currentProduct.description;
  const price = formData.has("price")
    ? Number(formData.get("price"))
    : currentProduct.price;
  const mrp = formData.has("mrp")
    ? Number(formData.get("mrp"))
    : currentProduct.mrp;
  const stock = formData.has("stock")
    ? Number(formData.get("stock"))
    : currentProduct.stock;
  const categoryId = formData.get("categoryId") || currentProduct.categoryId;

  const existingImages = formData.getAll("existingImages");

  const newImageFiles = formData
    .getAll("images")
    .filter((file) => file instanceof File && file.size > 0);

  let finalImages = [...existingImages];

  if (newImageFiles.length > 0) {
    const uploadPromises = newImageFiles.map((file) => uploadToImageKit(file));
    const newlyUploadedUrls = await Promise.all(uploadPromises);
    finalImages = [...finalImages, ...newlyUploadedUrls];
  }

  if (
    finalImages.length === 0 &&
    existingImages.length === 0 &&
    newImageFiles.length === 0
  ) {
    finalImages = currentProduct.images;
  }

  const updatedProduct = await prisma.product.update({
    where: { id: productId },
    data: {
      name,
      description,
      price,
      mrp,
      stock,
      categoryId,
      images: finalImages,
    },
  });

  return NextResponse.json({
    success: true,
    product: updatedProduct,
  });
});

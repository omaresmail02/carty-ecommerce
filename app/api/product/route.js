import { prisma } from "@/db";
import { AppError } from "@/lib/AppError";
import { catchAsync } from "@/lib/catchAsync";
import { NextResponse } from "next/server";

export const GET = catchAsync(async (req) => {
  const { searchParams } = new URL(req.url);

  const page = Number(searchParams.get("page")) || 1;
  const limit = Number(searchParams.get("limit")) || 10;
  const skip = (page - 1) * limit;

  const category = searchParams.get("category");
  const sort = searchParams.get("sort") || "newest";
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");

  const whereConditions = {
    store: {
      isActive: true,
    },

    ...(category && {
      category: {
        equals: category,
        mode: "insensitive",
      },
    }),

    ...(minPrice || maxPrice
      ? {
          price: {
            gte: minPrice ? Number(minPrice) : undefined,
            lte: maxPrice ? Number(maxPrice) : undefined,
          },
        }
      : {}),
  };

  let orderBy = {};

  switch (sort) {
    case "price_asc":
      orderBy = { price: "asc" };
      break;

    case "price_desc":
      orderBy = { price: "desc" };
      break;

    case "oldest":
      orderBy = { createdAt: "asc" };
      break;

    case "rating":
      orderBy = { rating: { _count: "desc" } };
      break;

    case "newest":
    default:
      orderBy = { createdAt: "desc" };
      break;
  }

  const [products, totalCount] = await Promise.all([
    prisma.product.findMany({
      where: whereConditions,
      include: {
        category: { select: { name: true } },
        rating: {
          select: {
            createdAt: true,
            rating: true,
            review: true,
            user: { select: { name: true, image: true } },
          },
        },
        store: true,
      },
      orderBy,
      skip,
      take: limit,
    }),
    prisma.product.count({ where: whereConditions }),
  ]);

  const totalPages = Math.ceil(totalCount / limit);

  return NextResponse.json({
    products,
    metadata: {
      totalCount,
      totalPages,
      currentPage: page,
      limit,
    },
  });
});

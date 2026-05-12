"use client";

import { addToCart } from "@/lib/features/cart/cartSlice";
import {
  StarIcon,
  TagIcon,
  Globe,
  ShieldCheck,
  Award,
  ShoppingBag,
  ArrowRight,
  Box,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import Counter from "./Counter";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useAuth } from "@clerk/nextjs";

const ProductDetails = ({ product }) => {
  const productId = product.id;
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";
  const cart = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();
  const router = useRouter();
  const { isSignedIn } = useAuth();

  const [mainImage, setMainImage] = useState(product.images[0]);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const addToCartHandler = () => {
    if (!isSignedIn) {
      toast.error("Please sign in to add items to cart");
      return;
    }
    if (isOutOfStock) {
      toast.error("Sorry, this product is out of stock");
      return;
    }
    dispatch(addToCart({ productId }));
    toast.success(`${product.name} added to cart successfully`);
  };

  const averageRating =
    product.rating.reduce((acc, item) => acc + item.rating, 0) /
    product.rating.length;

  const discount = (
    ((product.mrp - product.price) / product.mrp) *
    100
  ).toFixed(0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
        <div className="flex flex-col-reverse md:flex-row gap-4 lg:flex-1">
          <div className="flex md:flex-col gap-3 overflow-x-auto pb-2 md:pb-0">
            {product.images.map((image, index) => (
              <div
                key={index}
                onClick={() => setMainImage(image)}
                className={`relative flex-shrink-0 bg-gray-50 border-2 rounded-xl cursor-pointer transition-all duration-300 overflow-hidden size-20 md:size-24 flex items-center justify-center
                   ${mainImage === image ? "border-blue-600 ring-2 ring-blue-100" : "border-transparent hover:border-gray-200"}`}
              >
                <Image
                  src={image}
                  className="object-contain p-2"
                  alt={product.name}
                  width={80}
                  height={80}
                />
              </div>
            ))}
          </div>

          <div className="relative flex-1 bg-gray-50 rounded-3xl overflow-hidden flex items-center justify-center h-[400px] md:h-[550px] border border-gray-100">
            <Image
              src={mainImage}
              alt={product.name}
              width={450}
              height={450}
              className="object-contain mix-blend-multiply hover:scale-110 transition-transform duration-500"
              priority
            />
            {discount > 0 && (
              <span className="absolute top-5 left-5 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg flex items-center gap-1">
                <TagIcon size={12} /> -{discount}% OFF
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <nav className="text-xs text-gray-400 uppercase tracking-widest mb-2 font-bold">
            {product.category.name || "New Collection"}
          </nav>

          <div className="flex justify-between items-start">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
              {product.name}
            </h1>
          </div>

          <div className="mt-3 flex items-center gap-2">
            {isOutOfStock ? (
              <span className="bg-red-100 text-red-600 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                <div className="size-1.5 bg-red-600 rounded-full animate-pulse" />{" "}
                Out of Stock
              </span>
            ) : (
              <span
                className={`${isLowStock ? "bg-orange-100 text-orange-600" : "bg-green-100 text-green-600"} text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1`}
              >
                <div
                  className={`size-1.5 ${isLowStock ? "bg-orange-600" : "bg-green-600"} rounded-full animate-pulse`}
                />
                {isLowStock
                  ? `Only ${product.stock} left in stock!`
                  : "In Stock"}
              </span>
            )}
          </div>

          <div className="flex items-center mt-4 bg-gray-50 self-start px-3 py-1 rounded-full border border-gray-100">
            <div className="flex gap-0.5">
              {Array(5)
                .fill("")
                .map((_, index) => (
                  <StarIcon
                    key={index}
                    size={16}
                    stroke="none"
                    fill={averageRating >= index + 1 ? "#F59E0B" : "#D1D5DB"}
                  />
                ))}
            </div>
            <span className="text-sm ml-2 font-medium text-gray-600">
              {product.rating.length} Reviews
            </span>
          </div>

          <div className="flex items-center my-6 gap-4">
            <span className="text-4xl font-black text-gray-900">
              {currency}
              {product.price}
            </span>
            {product.mrp > product.price && (
              <span className="text-xl text-gray-400 line-through decoration-red-400/50">
                {currency}
                {product.mrp}
              </span>
            )}
          </div>

          <p className="text-gray-600 leading-relaxed mb-8 text-lg">
            {product.description ||
              "Experience top-tier quality and design with our latest release."}
          </p>

          <div className="space-y-6">
            {cart[productId] && !isOutOfStock && (
              <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-dashed border-gray-200">
                <div className="flex items-center gap-2">
                  <Box size={18} className="text-gray-400" />
                  <label className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                    Select Quantity
                  </label>
                </div>
                <Counter productId={productId} maxStock={product.stock} />
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                disabled={isOutOfStock}
                onClick={() =>
                  !cart[productId] ? addToCartHandler() : router.push("/cart")
                }
                aria-label={
                  isOutOfStock
                    ? "Product out of stock"
                    : !cart[productId]
                      ? "Add this product to your shopping cart"
                      : "View this product in your cart"
                }
                className={`flex-1 flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 shadow-xl active:scale-95
    ${
      isOutOfStock
        ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
        : !cart[productId]
          ? "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200"
          : "bg-gray-900 text-white hover:bg-black shadow-gray-300"
    }`}
              >
                {isOutOfStock ? (
                  "Out of Stock"
                ) : !cart[productId] ? (
                  <>
                    <ShoppingBag size={20} /> Add to Cart
                  </>
                ) : (
                  <>
                    <ArrowRight size={20} /> View in Cart
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-12 pt-8 border-t border-gray-100">
            <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
              <Globe className="text-blue-500" size={20} />
              <span>Free Global Shipping</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
              <ShieldCheck className="text-green-500" size={20} />
              <span>100% Secure Payment</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
              <Award className="text-purple-500" size={20} />
              <span>Brand Warranty</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

"use client";

import { addToCart } from "@/lib/features/cart/cartSlice";
import { toggleWishlist } from "@/lib/features/wishlist/wishlistSlice";
import { handleClientError } from "@/lib/handleClientError";
import { useAuth } from "@clerk/nextjs";
import { StarIcon, ShoppingCart, Heart, PackageX, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";

const ProductCard = ({ product }) => {
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";
  const dispatch = useDispatch();
  const { isSignedIn } = useAuth();
  const [isHovered, setIsHovered] = useState(false);

  const { wishlistItems } = useSelector((state) => state.wishlist);
  const isInWishlist = !!wishlistItems[product.id];
  const isOutOfStock = product.stock <= 0;

  const ratingCount = product.rating?.length || 0;
  const rating =
    ratingCount > 0
      ? Math.round(
          product.rating.reduce((acc, curr) => acc + curr.rating, 0) /
            ratingCount,
        )
      : 0;

  const discount = Math.round(
    ((product.mrp - product.price) / product.mrp) * 100,
  );

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!isSignedIn) return toast.error("Please sign in first");
    if (isOutOfStock) return toast.error("Out of stock");

    try {
      dispatch(addToCart({ productId: product.id }));
      toast.success(`${product.name} in your cart!`, {
        style: { borderRadius: "12px", background: "#333", color: "#fff" },
      });
    } catch (error) {
      toast.error(handleClientError(error));
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    if (!isSignedIn) return toast.error("Please sign in first");
    dispatch(toggleWishlist({ productId: product.id }));
    toast.success(isInWishlist ? "Removed from wishlist" : "Saved to wishlist");
  };

  return (
    <article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative bg-white rounded-[2rem] p-3 transition-all duration-500 border border-slate-100 
      ${isOutOfStock ? "opacity-90" : "hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] hover:border-indigo-200/50 hover:-translate-y-1"}`}
    >
      <div className="absolute top-5 right-5 z-20 flex flex-col gap-2.5 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300">
        <button
          onClick={handleWishlist}
          className={`p-3 rounded-2xl shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-110 ${
            isInWishlist
              ? "bg-red-500 text-white"
              : "bg-white/80 text-slate-700 hover:bg-white"
          }`}
        >
          <Heart size={18} fill={isInWishlist ? "currentColor" : "none"} />
        </button>

        {!isOutOfStock && (
          <button
            onClick={handleAddToCart}
            className="p-3 bg-white/80 text-slate-700 rounded-2xl shadow-lg  transition-all hover:scale-110"
          >
            <ShoppingCart size={18} />
          </button>
        )}
      </div>

      <div className="absolute top-5 left-5 z-20 flex flex-col gap-2">
        {isOutOfStock ? (
          <span className="bg-slate-900/90 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1">
            <PackageX size={12} /> SOLD OUT
          </span>
        ) : (
          discount > 0 && (
            <span className="bg-emerald-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1">
              <Zap size={12} fill="currentColor" /> -{discount}%
            </span>
          )
        )}
      </div>

      <Link href={`/product/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-slate-50 border border-slate-50">
          <Image
            width={100}
            height={400}
            className={`w-full h-full object-contain p-8 transition-all duration-1000 ease-out 
            ${isHovered ? "scale-110 rotate-2" : "scale-100"}`}
            src={product.images[0]}
            alt={product.name}
            priority
          />

          <div
            className={`absolute inset-0 bg-indigo-900/10 backdrop-blur-[2px] flex items-center justify-center transition-opacity duration-300 ${isHovered ? "opacity-100" : "opacity-0"}`}
          >
            <span className="bg-white/90 text-indigo-900 px-6 py-2.5 rounded-2xl text-[11px] font-black tracking-widest shadow-2xl transform transition-transform duration-500 translate-y-2 group-hover:translate-y-0">
              VIEW DETAILS
            </span>
          </div>
        </div>

        <div className="px-2 py-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-md">
              {product.category.name}
            </span>
            <div className="flex items-center gap-1">
              <StarIcon size={12} className="text-amber-400 fill-amber-400" />
              <span className="text-[11px] font-bold text-slate-500">
                {rating}
              </span>
            </div>
          </div>

          <h2 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
            {product.name}
          </h2>

          <div className="flex items-baseline gap-2">
            <span
              className={`text-lg font-black ${isOutOfStock ? "text-slate-400" : "text-slate-900"}`}
            >
              {currency}
              {product.price}
            </span>
            {discount > 0 && (
              <span className="text-xs text-slate-400 line-through decoration-red-400/50">
                {currency}
                {product.mrp}
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
};

export default ProductCard;

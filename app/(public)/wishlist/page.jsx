"use client";

import {
  ShoppingCart,
  Trash2,
  ArrowLeft,
  CheckCircle2,
  Star,
  Heart,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";

import { addToCart, moveMultipleToCart } from "@/lib/features/cart/cartSlice";
import {
  toggleWishlist,
  clearWishlist,
  selectWishlistDetails,
} from "@/lib/features/wishlist/wishlistSlice";
import { EmptyPage } from "@/components/EmptyPage";
import { WishlistSkeleton } from "@/components/Skeleton";
import toast from "react-hot-toast";
import { useState } from "react";
import Modal from "@/components/Modal";

export default function WishlistPage() {
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";

  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isMoveAllModalOpen, setIsMoveAllModalOpen] = useState(false);

  const dispatch = useDispatch();

  const wishlistArray = useSelector(selectWishlistDetails);
  const loading = useSelector((state) => state.wishlist.loading);

  const isEmpty = wishlistArray.length === 0;

  const handleClearWishlist = () => {
    dispatch(clearWishlist());
    setIsClearModalOpen(false);
    toast.success("Wishlist cleared successfully");
  };

  const handleMoveAllToCart = () => {
    dispatch(moveMultipleToCart(wishlistArray));
    dispatch(clearWishlist());
    setIsMoveAllModalOpen(false);
    toast.success("All items moved to your cart!");
  };

  if (loading) return <WishlistSkeleton />;

  if (isEmpty)
    return (
      <EmptyPage
        icon={
          <Heart size={80} className="text-slate-600 relative animate-bounce" />
        }
        title="Your wishlist is empty"
        text="It seems you haven't added anything yet. Start exploring and save things you love."
        linkTitle="Explore Shop"
        link="/shop"
      />
    );

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen ">
      <Modal
        isOpen={isClearModalOpen}
        onClose={() => setIsClearModalOpen(false)}
        title="Clear Wishlist?"
      >
        <p className="text-slate-600 font-medium mb-8 leading-relaxed">
          Are you sure you want to empty your wishlist? All items will be
          removed permanently.
        </p>

        <div className="flex gap-3">
          <button
            aria-label="cancel empty your wishlist"
            onClick={() => setIsClearModalOpen(false)}
            className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all"
          >
            Cancel
          </button>
          <button
            aria-label="Empty wishlist"
            onClick={handleClearWishlist}
            className="flex-1 px-6 py-4 rounded-2xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-100 transition-all active:scale-95"
          >
            Yes, Empty wishlist
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={isMoveAllModalOpen}
        onClose={() => setIsMoveAllModalOpen(false)}
        title="Move Everything to Cart?"
      >
        <p className="text-slate-600 font-medium mb-8 leading-relaxed">
          Ready to checkout? This will move all <b>{wishlistArray.length}</b>{" "}
          items from your wishlist directly to your shopping cart.
        </p>

        <div className="flex gap-3">
          <button
            aria-label="cancel moving all items to cart"
            onClick={() => setIsMoveAllModalOpen(false)}
            className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all"
          >
            Cancel
          </button>
          <button
            aria-label=" move all items to cart"
            onClick={handleMoveAllToCart}
            className="flex-1 px-6 py-4 rounded-2xl font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-95"
          >
            Move to Cart
          </button>
        </div>
      </Modal>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 bg-slate-50 p-8 rounded-[2rem] border border-slate-100 gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            Wishlist
            <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full">
              {wishlistArray.length}{" "}
              {wishlistArray.length === 1 ? "Item" : "Items"}
            </span>
          </h1>
          <p className="text-slate-600 mt-2 font-medium">
            Manage your favorite items
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            aria-label="Clear wishlist"
            onClick={() => setIsClearModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-2xl border transition-all"
          >
            <Trash2 size={18} />
            Clear All
          </button>

          <button
            aria-label="Move All to Cart"
            onClick={() => setIsMoveAllModalOpen(true)}
            className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white text-sm font-extrabold rounded-2xl hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-100"
          >
            <ShoppingCart size={20} />
            Move All to Cart
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {wishlistArray.map((product) => (
          <div
            key={product.id}
            className="group flex flex-col md:flex-row items-center gap-8 p-6 bg-white border border-slate-100 rounded-[2.5rem] hover:shadow-2xl hover:border-blue-100 transition-all duration-300"
          >
            <Link
              aria-label="go to product details page"
              href={`/product/${product.id}`}
              className="relative size-44 bg-slate-50 rounded-[1.5rem] overflow-hidden flex-shrink-0 border border-slate-50"
            >
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                className="object-contain p-6 group-hover:scale-110 transition duration-500"
              />
              {product.stock > 0 && (
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                  <CheckCircle2 size={12} className="text-green-500" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-700">
                    In Stock
                  </span>
                </div>
              )}
            </Link>

            <div className="flex-1 space-y-3 text-center md:text-left">
              <Link
                href={`/product/${product.id}`}
                aria-label="go to product details page"
              >
                <h1 className="font-bold text-2xl text-slate-900 group-hover:text-blue-600 transition-colors">
                  {product.name}
                </h1>
              </Link>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm font-medium">
                <span className="flex items-center gap-1 bg-amber-100 text-amber-600 px-2 py-1 rounded-md">
                  <Star size={14} fill="currentColor" />
                  {product.rating.length !== 0 ? product.rating.rating : "-"}
                </span>
                <span className="text-slate-600">
                  Category:{" "}
                  <span className="text-slate-900">
                    {product.category.name}
                  </span>
                </span>
              </div>

              <p className="text-slate-600 text-sm line-clamp-2 max-w-xl">
                {product.description ||
                  "No description available for this premium product."}
              </p>
            </div>

            <div className="flex flex-row md:flex-col items-center gap-4 w-full md:w-auto border-t md:border-t-0 md:border-l border-slate-50 pt-4 md:pt-0 md:pl-8">
              <div className="text-center md:text-right flex-1 md:flex-none">
                <div className="text-3xl font-black text-slate-900">
                  {currency}
                  {product.price.toLocaleString()}
                </div>
                {product.mrp > product.price && (
                  <div className="text-sm text-slate-600 line-through font-bold">
                    {currency}
                    {product.mrp.toLocaleString()}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  aria-label={`Add ${product.name} to cart`}
                  onClick={() => {
                    dispatch(addToCart({ productId: product.id }));
                    toast.success(`${product.name} added to cart`);
                  }}
                  className="flex items-center justify-center gap-2 bg-slate-900 text-white h-14 px-8 rounded-2xl font-bold hover:bg-blue-600 transition-all active:scale-95 shadow-lg shadow-slate-200"
                >
                  <ShoppingCart size={18} />
                  <span className="md:hidden lg:inline">Add to Cart</span>
                </button>

                <button
                  aria-label={`Remove ${product.name} from wishlist`}
                  onClick={() =>
                    dispatch(toggleWishlist({ productId: product.id }))
                  }
                  className="size-14 flex items-center justify-center text-slate-600 hover:text-red-500 hover:bg-red-50 rounded-2xl border border-slate-100 transition-all"
                  title="Remove from wishlist"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 flex justify-center">
        <Link
          aria-label="Go to All Products page"
          href="/shop"
          className="group flex items-center gap-2 text-slate-600 font-bold hover:text-blue-600 transition-all"
        >
          <ArrowLeft
            size={20}
            className="group-hover:-translate-x-1 transition-transform"
          />
          Continue Exploring
        </Link>
      </div>
    </div>
  );
}

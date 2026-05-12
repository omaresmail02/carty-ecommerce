"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Image from "next/image";
import Link from "next/link";
import { Trash2Icon, ShoppingBag } from "lucide-react";

import Counter from "@/components/Counter";
import { EmptyPage } from "@/components/EmptyPage";
import OrderSummary from "@/components/OrderSummary";
import { CartSkeleton } from "@/components/Skeleton";
import Modal from "@/components/Modal";
import toast from "react-hot-toast";

import {
  deleteItemFromCart,
  clearCart,
  selectCartDetails,
  selectUniqueItemsCount,
} from "@/lib/features/cart/cartSlice";

export default function Cart() {
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dispatch = useDispatch();

  const { cartArray, totalPrice } = useSelector(selectCartDetails);
  const uniqueCount = useSelector(selectUniqueItemsCount);
  const loading = useSelector((state) => state.cart.loading);

  const isEmpty = cartArray.length === 0;

  const handleClearCart = () => {
    dispatch(clearCart());
    setIsModalOpen(false);
    toast.success("Cart cleared successfully");
  };

  if (loading) return <CartSkeleton />;

  if (isEmpty) {
    return (
      <EmptyPage
        icon={
          <ShoppingBag
            size={80}
            className="text-slate-200 relative animate-bounce"
          />
        }
        title="Your cart is empty"
        text="It seems you haven't added to your cart yet. Start exploring and fill it with things you love."
        linkTitle="Explore Shop"
        link="/shop"
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen">
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Empty Shopping Cart?"
      >
        <p className="text-slate-600 font-medium mb-8 leading-relaxed">
          Are you sure you want to remove all items from your cart? This action
          cannot be undone.
        </p>

        <div className="flex gap-3">
          <button
            aria-label="cancel remove all items from your cart"
            onClick={() => setIsModalOpen(false)}
            className="flex-1 px-6 py-4 rounded-2xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all"
          >
            Cancel
          </button>
          <button
            aria-label="empty cart"
            onClick={handleClearCart}
            className="flex-1 px-6 py-4 rounded-2xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-100 transition-all active:scale-95"
          >
            Yes, Empty Cart
          </button>
        </div>
      </Modal>

      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 bg-slate-50 p-8 rounded-[2rem] border border-slate-100 gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
              Shopping Cart
              <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                {uniqueCount} {uniqueCount === 1 ? "Item" : "Items"}
              </span>
            </h1>
            <p className="text-slate-600 mt-2 font-medium">
              Review and manage the items in your cart
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              aria-label="clear cart"
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-2xl border transition-all"
            >
              <Trash2Icon size={18} />
              Clear Cart
            </button>

            <Link
              aria-label="keep shoping"
              href="/shop"
              className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white text-sm font-extrabold rounded-2xl hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-100"
            >
              Keep Shopping
            </Link>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-12 mt-10">
          <div className="flex-1">
            <div className="hidden md:grid grid-cols-12 pb-4 border-b border-slate-100 text-xs font-bold uppercase text-slate-600 px-6">
              <div className="col-span-6">Product Details</div>
              <div className="col-span-2 text-center">Quantity</div>
              <div className="col-span-2 text-center">Total</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            <div className="space-y-4 mt-4">
              {cartArray.map((item) => (
                <div
                  key={item.id}
                  className="group grid grid-cols-1 md:grid-cols-12 items-center p-6 bg-white border border-slate-100 rounded-[2rem] hover:shadow-xl hover:border-blue-100 transition-all duration-300 gap-4"
                >
                  <div className="col-span-6 flex gap-6">
                    <div className="bg-slate-50 rounded-2xl size-24 flex items-center justify-center border border-transparent overflow-hidden shrink-0 transition-all group-hover:bg-white group-hover:border-slate-100">
                      <Image
                        src={item.images[0]}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="object-contain p-2 group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>
                    <div className="flex flex-col justify-center">
                      <h1 className="font-bold text-slate-900 text-lg line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {item.name}
                      </h1>
                      <p className="text-sm font-medium text-slate-600">
                        {item.category.name}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-2 flex justify-center">
                    <div className="bg-slate-50 group-hover:bg-white rounded-xl transition-colors">
                      <Counter productId={item.id} />
                    </div>
                  </div>

                  <div className="col-span-2 text-center hidden md:block">
                    <div className="text-lg font-black text-slate-700">
                      {currency}
                      {item.itemTotal.toLocaleString()}
                    </div>
                  </div>

                  <div className="col-span-2 flex justify-end">
                    <button
                      onClick={() => {
                        dispatch(deleteItemFromCart({ productId: item.id }));
                        toast.success("Item removed");
                      }}
                      className="p-3 text-slate-600 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                      aria-label="Delete item"
                    >
                      <Trash2Icon size={22} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:w-[380px] w-full">
            <div className="sticky top-24">
              <OrderSummary totalPrice={totalPrice} items={cartArray} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

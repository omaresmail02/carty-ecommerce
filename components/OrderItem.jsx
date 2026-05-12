"use client";
import Image from "next/image";
import { Star } from "lucide-react";
import { useSelector } from "react-redux";
import Rating from "./Rating";
import { useState } from "react";
import RatingModal from "./RatingModal";

const OrderItem = ({ order }) => {
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";
  const [ratingModal, setRatingModal] = useState(null);
  const { ratings } = useSelector((state) => state.rating);

  return (
    <div className="flex flex-col gap-10">
      <div className="space-y-8">
        {order.orderItems.map((item, index) => {
          const existingRating = ratings.find(
            (r) => order.id === r.orderId && item.product.id === r.productId,
          );

          return (
            <div
              key={index}
              className="flex flex-col sm:flex-row items-center gap-6 group"
            >
              <div className="relative w-24 h-24 flex-shrink-0 bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm transition-transform group-hover:scale-105">
                <Image
                  className="object-cover p-2"
                  src={item.product.images[0]?.src || item.product.images[0]}
                  alt={item.product.name}
                  fill
                />
              </div>

              <div className="flex-1 text-center sm:text-left space-y-1">
                <h4 className="font-bold text-slate-800 text-lg tracking-tight">
                  {item.product.name}
                </h4>
                <p className="text-sm text-slate-500 font-medium">
                  {currency}
                  {item.price} <span className="mx-2 text-slate-300">|</span>{" "}
                  Qty: {item.quantity}
                </p>

                <div className="pt-2 flex justify-center sm:justify-start">
                  {existingRating ? (
                    <Rating value={existingRating.rating} />
                  ) : (
                    <button
                      aria-label="Rate Product"
                      onClick={() =>
                        setRatingModal({
                          orderId: order.id,
                          productId: item.product.id,
                        })
                      }
                      className={`flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition ${
                        order.status.toLowerCase() !== "delivered" && "hidden"
                      }`}
                    >
                      <Star size={12} fill="currentColor" />
                      Rate Product
                    </button>
                  )}
                </div>
              </div>

              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Subtotal
                </span>
                <span className="text-lg font-black text-slate-900">
                  {currency}
                  {(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {ratingModal && (
        <RatingModal
          ratingModal={ratingModal}
          setRatingModal={setRatingModal}
        />
      )}
    </div>
  );
};

export default OrderItem;

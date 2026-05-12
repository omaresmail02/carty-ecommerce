"use client";
import { useEffect, useState } from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ShoppingBag,
  MapPin,
  Hash,
  CreditCard,
  Banknote,
  Truck,
  Tag,
} from "lucide-react";

import { getOrders } from "@/lib/api/orders.api";
import { handleClientError } from "@/lib/handleClientError";
import Loading from "@/components/Loading";
import Title from "@/components/Title";
import { EmptyPage } from "@/components/EmptyPage";
import OrderItem from "@/components/OrderItem";

export default function Orders() {
  const { user, isLoaded } = useUser();
  const { getToken, has } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        const token = await getToken();
        const data = await getOrders(token);
        setOrders(data.orders);
      } catch (error) {
        toast.error(handleClientError(error));
      } finally {
        setIsLoading(false);
      }
    };

    if (isLoaded) {
      if (user) {
        fetchOrders();
      } else {
        router.push("/");
      }
    }
  }, [isLoaded, user, getToken, router]);

  if (!isLoaded || isLoading) return <Loading />;

  return (
    <div className="min-h-screen bg-slate-50/30 pb-20 ">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="py-10">
          <Title
            title="My Orders"
            description={
              orders.length > 0
                ? `You have placed ${orders.length} orders`
                : "Track and manage your purchases"
            }
          />
        </div>

        {orders.length > 0 ? (
          <div className="space-y-8">
            {orders.map((order) => {
              const isPlusMember = has({ plan: "plus" });
              const couponData = order.coupon;
              const hasCoupon = couponData && couponData.code;

              return (
                <div
                  key={order.id}
                  className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-4">
                    <div className="flex items-center gap-4 md:gap-8">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm text-slate-400">
                          <Hash size={16} />
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-slate-400 font-black leading-none mb-1">
                            Ref
                          </p>
                          <p className="text-sm font-mono font-bold text-slate-700">
                            {order.id.slice(-8).toUpperCase()}
                          </p>
                        </div>
                      </div>

                      <div className="hidden sm:block h-8 w-[1px] bg-slate-200" />

                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-black leading-none mb-1">
                          Method
                        </p>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-600">
                          {order.paymentMethod === "PAYMOB" ? (
                            <>
                              <CreditCard size={14} className="text-blue-500" />{" "}
                              Card
                            </>
                          ) : (
                            <>
                              <Banknote
                                size={14}
                                className="text-emerald-500"
                              />{" "}
                              Cash
                            </>
                          )}
                        </div>
                      </div>

                      {hasCoupon && (
                        <>
                          <div className="hidden lg:block h-8 w-[1px] bg-slate-200" />
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-slate-400 font-black leading-none mb-1">
                              Offer
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="flex items-center gap-1 text-[11px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100">
                                <Tag size={10} />
                                {couponData.code}
                              </span>
                              <span className="text-xs font-black text-emerald-600">
                                -{couponData.discount}%
                              </span>
                            </div>
                          </div>
                        </>
                      )}

                      <div className="hidden md:block h-8 w-[1px] bg-slate-200" />

                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-black leading-none mb-1">
                          Payment
                        </p>
                        <div
                          className={`text-[11px] font-black uppercase flex items-center gap-1 ${order.isPaid ? "text-green-600" : "text-amber-600"}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${order.isPaid ? "bg-green-600" : "bg-amber-600 animate-pulse"}`}
                          />
                          {order.isPaid ? "Paid" : "Pending"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider border ${
                          order.status === "DELIVERED"
                            ? "bg-green-50 text-green-600 border-green-100"
                            : order.status === "PROCESSING"
                              ? "bg-blue-50 text-blue-600 border-blue-100"
                              : "bg-slate-50 text-slate-500 border-slate-100"
                        }`}
                      >
                        {order.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <OrderItem order={order} />
                  </div>

                  <div className="px-6 py-5 bg-slate-50/30 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                    <div className="flex items-start gap-3 max-w-sm">
                      <div className="mt-1 p-2 bg-blue-50 rounded-full text-blue-500">
                        <MapPin size={14} />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-slate-400 font-black mb-0.5">
                          Shipping to
                        </p>
                        <p className="text-xs text-slate-600 italic leading-relaxed">
                          {order.address?.city}, {order.address?.street},{" "}
                          {order.address?.governorate || order.address?.state}
                        </p>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="flex items-center justify-end gap-2 text-slate-500">
                        <Truck size={12} />
                        <p className="text-[10px] uppercase font-black">
                          Shipping:
                        </p>
                        <p className="text-xs font-bold">
                          {isPlusMember ? (
                            <span className="text-green-600">FREE</span>
                          ) : (
                            "50.00 EGP"
                          )}
                        </p>
                      </div>

                      <div>
                        <div className="flex flex-col items-end">
                          <p className="text-[10px] uppercase text-slate-400 font-black mb-0.5">
                            Total Paid
                          </p>
                          <div className="flex items-center gap-2">
                            {hasCoupon && (
                              <span className="text-xs text-slate-400 line-through font-medium">
                                {(
                                  (order.total / (100 - couponData.discount)) *
                                  100
                                ).toFixed(2)}
                              </span>
                            )}
                            <p className="text-2xl font-black text-slate-900 tracking-tight">
                              {order.total?.toLocaleString("en-EG", {
                                style: "currency",
                                currency: "EGP",
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyPage
            icon={
              <ShoppingBag size={80} className="text-slate-900 relative z-10" />
            }
            title="No orders yet"
            text="Your order history is empty. Start exploring our latest products!"
            link="/"
            linkTitle="Start Shopping"
          />
        )}
      </div>
    </div>
  );
}

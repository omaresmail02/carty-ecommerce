"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "@clerk/nextjs";
import {
  CircleDollarSign,
  ShoppingBasket,
  Star,
  Tags,
  ChevronRight,
} from "lucide-react";

import Loading from "@/components/Loading";
import { handleClientError } from "@/lib/handleClientError";
import { storeDashboardData } from "@/lib/api/store/store.api";

export default function Dashboard() {
  const { getToken } = useAuth();
  const router = useRouter();
  const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";

  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalProducts: 0,
    totalEarnings: 0,
    totalOrders: 0,
    ratings: [],
  });

  const fetchDashboardData = async () => {
    try {
      const token = await getToken();
      const data = await storeDashboardData(token);
      if (data?.dashboardData) {
        setDashboardData(data.dashboardData);
      }
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const dashboardCards = [
    {
      title: "Total Earnings",
      value: new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      })
        .format(dashboardData.totalEarnings)
        .replace("$", currencySymbol),
      icon: CircleDollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Active Products",
      value: dashboardData.totalProducts,
      icon: ShoppingBasket,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "New Orders",
      value: dashboardData.totalOrders,
      icon: Tags,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "Avg. Reviews",
      value: dashboardData.ratings.length,
      icon: Star,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen pb-20 px-4 sm:px-0">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Seller <span className="text-blue-600">Hub</span>
          </h1>
          <p className="text-slate-500 font-medium italic">
            Visualizing your store's performance and customer feedback.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {dashboardCards.map((card, index) => (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            key={card.title}
            className="group bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all flex justify-between items-start relative overflow-hidden"
          >
            <div className="space-y-2 z-10">
              <p className="text-[10px] font-black  text-slate-600 uppercase tracking-widest group-hover:text-blue-500 transition-colors">
                {card.title}
              </p>
              <h2 className="text-3xl font-black text-slate-800 tracking-tighter">
                {card.value}
              </h2>
            </div>
            <div
              className={`p-4 rounded-2xl transition-transform group-hover:scale-110 ${card.bg} ${card.color}`}
            >
              <card.icon size={28} strokeWidth={2.5} />
            </div>
          </motion.div>
        ))}
      </div>

      <section className="bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/40 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Feedback <span className="text-blue-600">&</span> Ratings
            </h2>
            <p className=" text-slate-600 text-sm font-medium">
              What your customers are saying lately.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {dashboardData.ratings.slice(0, 3).map((r, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full border-2 border-white overflow-hidden relative"
                >
                  <Image
                    fill
                    src={r.user.image}
                    alt="User avatar"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <span className="text-xs font-black text-blue-600 bg-blue-50 px-4 py-2 rounded-full border border-blue-100">
              {dashboardData.ratings.length} Total Reviews
            </span>
          </div>
        </div>

        <div className="divide-y divide-slate-50">
          {dashboardData.ratings.length > 0 ? (
            dashboardData.ratings.map((review, index) => (
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                key={index}
                className="p-8 hover:bg-blue-50/20 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-8 group"
              >
                <div className="flex gap-5 items-start max-w-xl">
                  <div className="relative shrink-0">
                    <Image
                      src={review.user.image}
                      alt={review.user.name}
                      className="w-14 h-14 rounded-2xl object-cover shadow-lg"
                      width={56}
                      height={56}
                    />
                    <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-lg shadow-sm">
                      <Star
                        size={10}
                        fill="#f59e0b"
                        className="text-amber-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="font-black text-slate-900 text-base">
                        {review.user.name}
                      </span>
                      <span className="h-1 w-1 bg-slate-300 rounded-full" />
                      <time className="text-[10px] font-bold  text-slate-600 uppercase tracking-tighter">
                        {new Date(review.createdAt).toLocaleDateString(
                          "en-US",
                          { month: "long", day: "numeric" },
                        )}
                      </time>
                    </div>
                    <blockquote className="text-slate-600 leading-relaxed text-sm font-medium italic">
                      "{review.review}"
                    </blockquote>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-8">
                  <div className="lg:text-right space-y-1">
                    <p className="text-[10px] font-black uppercase text-blue-500 tracking-[0.2em]">
                      {review.product?.category}
                    </p>
                    <h3 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">
                      {review.product?.name}
                    </h3>
                    <div className="flex lg:justify-end gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          fill={review.rating > i ? "#f59e0b" : "#e2e8f0"}
                          strokeWidth={0}
                          className={
                            review.rating > i
                              ? "text-amber-500"
                              : "text-slate-200"
                          }
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    aria-label={`View ${review.product?.name}`}
                    onClick={() =>
                      router.push(`/product/${review.product?.id}`)
                    }
                    className="flex items-center gap-2 px-6 py-3 text-xs font-black uppercase tracking-widest text-slate-700 bg-white border border-slate-200 rounded-2xl hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-sm"
                  >
                    Details
                    <ChevronRight size={14} strokeWidth={3} />
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="p-24 text-center">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                <Star className="text-slate-200" size={32} />
              </div>
              <p className=" text-slate-600 font-bold text-lg tracking-tight">
                No feedback records found.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

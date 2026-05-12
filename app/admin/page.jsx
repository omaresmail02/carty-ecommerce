"use client";
import Loading from "@/components/Loading";
import OrdersAreaChart from "@/components/OrdersAreaChart";
import { getDashboardData } from "@/lib/api/admin/dashboard.api";
import { handleClientError } from "@/lib/handleClientError";
import { useAuth } from "@clerk/nextjs";
import {
  CircleDollarSignIcon,
  ShoppingBasketIcon,
  StoreIcon,
  TagsIcon,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const { getToken } = useAuth();
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";

  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    products: 0,
    revenue: 0,
    orders: 0,
    stores: 0,
    allOrders: [],
  });

  const dashboardCardsData = [
    {
      title: "Total Revenue",
      value: currency + dashboardData.revenue.toLocaleString(),
      icon: CircleDollarSignIcon,
      accent: "text-emerald-600",
      bg: "bg-emerald-200",
    },
    {
      title: "Total Orders",
      value: dashboardData.orders,
      icon: TagsIcon,
      accent: "text-blue-600",
      bg: "bg-blue-200",
    },
    {
      title: "Active Products",
      value: dashboardData.products,
      icon: ShoppingBasketIcon,
      accent: "text-orange-600",
      bg: "bg-orange-200",
    },
    {
      title: "Total Stores",
      value: dashboardData.stores,
      icon: StoreIcon,
      accent: "text-purple-600",
      bg: "bg-purple-200",
    },
  ];

  const fetchDashboardData = async () => {
    try {
      const token = await getToken();
      const data = await getDashboardData(token);
      setDashboardData(data.dashboardData);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            System <span className="text-blue-600">Overview</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time statistics across all registered stores.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-bold border border-blue-100">
          <TrendingUp size={14} /> Live Updates Active
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardCardsData.map((card, index) => (
          <div
            key={index}
            className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
          >
            <div className="relative z-10 flex flex-col gap-4">
              <div
                className={`w-12 h-12 rounded-xl ${card.bg} ${card.accent} flex items-center justify-center transition-transform group-hover:scale-110`}
              >
                <card.icon size={24} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-600 uppercase tracking-widest leading-none">
                  {card.title}
                </p>
                <h2 className="text-2xl font-black text-slate-900 mt-2 tracking-tight">
                  {card.value}
                </h2>
              </div>
            </div>
            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowRight size={16} className="text-slate-300" />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Growth Analysis
            </h2>
            <p className="text-xs text-slate-600">
              Order volume trends over time
            </p>
          </div>
        </div>
        <div className="w-full h-[350px]">
          <OrdersAreaChart allOrders={dashboardData.allOrders} />
        </div>
      </div>
    </div>
  );
}

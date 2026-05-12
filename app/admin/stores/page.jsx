"use client";
import StoreInfo from "@/components/admin/StoreInfo";
import Loading from "@/components/Loading";
import { useAuth, useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Store, Globe, AlertCircle } from "lucide-react";
import { getStores, toggleStoreActive } from "@/lib/api/admin/store.api";
import { handleClientError } from "@/lib/handleClientError";

export default function AdminStores() {
  const { getToken } = useAuth();
  const { user } = useUser();

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const data = await getStores(token);
      setStores(data.stores);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setLoading(false);
    }
  };

  const toggleIsActive = async (storeId) => {
    try {
      const token = await getToken();
      const data = await toggleStoreActive(token, storeId);
      setStores((prev) =>
        prev.map((s) =>
          s.id === storeId ? { ...s, isActive: !s.isActive } : s,
        ),
      );
      return data;
    } catch (error) {
      throw error;
    }
  };

  useEffect(() => {
    if (user) fetchStores();
  }, [user]);

  if (loading) return <Loading />;

  return (
    <div className="space-y-8 mb-28 max-w-6xl mx-auto">
      <header className="flex flex-col gap-2 border-b border-slate-100 pb-6">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Registered <span className="text-indigo-600">Stores</span>
        </h1>
        <p className="text-slate-500 font-medium">
          Monitor and manage access for all live merchant accounts.
        </p>
      </header>

      {stores.length > 0 ? (
        <div className="grid gap-6 mt-6">
          {stores.map((store) => (
            <section
              key={store.id}
              aria-labelledby={`store-name-${store.id}`}
              className={`group bg-white border-2 rounded-[2rem] p-6 transition-all duration-300 flex flex-col lg:flex-row lg:items-center justify-between gap-8
                ${
                  !store.isActive
                    ? "bg-slate-50/80 border-slate-100 opacity-80"
                    : "border-white shadow-sm hover:shadow-xl hover:border-indigo-50 shadow-slate-200/50"
                }
              `}
            >
              <div className="flex items-start gap-6 flex-1">
                <div className="space-y-3 w-full">
                  <div className="flex items-center flex-wrap gap-3">
                    <StoreInfo store={store} isCompact />

                    {store.isActive && (
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-black tracking-widest text-emerald-700 bg-emerald-100/50 px-3 py-1 rounded-full border border-emerald-200">
                        <Globe size={12} className="animate-pulse" /> LIVE
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div
                className={`flex items-center gap-6 p-4 lg:p-6 rounded-3xl transition-all duration-500 
  ${
    store.isActive
      ? "bg-emerald-50 border border-emerald-100"
      : "bg-slate-100 border border-slate-200"
  }`}
              >
                <div className="text-right min-w-[110px]">
                  <p
                    className={`text-[11px] font-black uppercase tracking-widest ${
                      store.isActive ? "text-emerald-700" : "text-slate-600"
                    }`}
                  >
                    {store.isActive ? "Active Account" : "Access Revoked"}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5 leading-none">
                    Click to switch
                  </p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer group">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    onChange={() =>
                      toast.promise(toggleIsActive(store.id), {
                        loading: "Updating permissions...",
                        success: (data) => data.message || "Status updated",
                        error: (error) =>
                          handleClientError(error) || "Failed to update",
                      })
                    }
                    checked={store.isActive}
                    aria-label={`Toggle status for ${store.name}`}
                  />

                  <div
                    className="w-14 h-7 bg-slate-300 rounded-full peer 
      peer-checked:bg-indigo-600 
      peer-focus:ring-4 peer-focus:ring-indigo-100 
      transition-all duration-300 border-4 border-transparent shadow-inner"
                  ></div>

                  <div
                    className="absolute left-1.5 top-1.5 w-4 h-4 bg-white rounded-full 
      transition-all duration-300 
      peer-checked:translate-x-7 
      shadow-[0_2px_4px_rgba(0,0,0,0.1)] 
      group-hover:scale-110"
                  ></div>
                </label>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-40 bg-slate-50 rounded-[4rem] border-2 border-dashed border-slate-200">
          <div className="p-6 bg-white rounded-3xl shadow-xl shadow-slate-200/50 mb-6 text-slate-200">
            <AlertCircle size={48} strokeWidth={1} />
          </div>
          <h2 className="text-2xl font-black text-slate-800">
            The Directory is Empty
          </h2>
          <p className="text-slate-500 font-medium mt-2 max-w-xs text-center leading-relaxed">
            As soon as merchants join your platform, their management cards will
            appear here.
          </p>
        </div>
      )}
    </div>
  );
}

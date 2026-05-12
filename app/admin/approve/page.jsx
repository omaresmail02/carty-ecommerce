"use client";

import StoreInfo from "@/components/admin/StoreInfo";
import Loading from "@/components/Loading";
import { useAuth, useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CheckCircle, XCircle, Clock, Inbox } from "lucide-react";
import { approveStore, getStoresToApprove } from "@/lib/api/admin/store.api";
import { handleClientError } from "@/lib/handleClientError";

export default function AdminApprove() {
  const { getToken } = useAuth();
  const { user } = useUser();

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const data = await getStoresToApprove(token);
      setStores(data.stores);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async ({ storeId, status, ownerId }) => {
    setProcessingId(storeId);
    try {
      const token = await getToken();
      const data = await approveStore(token, storeId, status, ownerId);
      await fetchStores();
      return data;
    } catch (error) {
      throw error;
    } finally {
      setProcessingId(null);
    }
  };

  useEffect(() => {
    if (user) fetchStores();
  }, [user]);

  if (loading) return <Loading />;

  return (
    <div className="space-y-8 mb-20">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Store <span className="text-blue-600">Applications</span>
        </h1>
        <p className="text-sm text-slate-600">
          Review and manage new seller requests.
        </p>
      </div>

      {stores.length > 0 ? (
        <div className="grid gap-4 mt-6">
          {stores.map((store) => (
            <div
              key={store.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-amber-100 flex items-center gap-1">
                    <Clock size={10} /> Pending Review
                  </span>
                </div>
                <StoreInfo store={store} />
              </div>

              <div className="flex items-center gap-3 bg-slate-50 p-3 md:bg-transparent md:p-0 rounded-xl">
                <button
                  aria-label="approve store"
                  disabled={processingId === store.id}
                  onClick={() => {
                    toast.promise(
                      handleAction({
                        storeId: store.id,
                        status: "approved",
                        ownerId: store.userId,
                      }),
                      {
                        loading: "Approving store...",
                        success: (data) => data.message || "Store approved!",
                        error: (err) => handleClientError(err),
                      },
                    );
                  }}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-blue-600 disabled:opacity-50 transition-all"
                >
                  <CheckCircle size={16} /> Approve
                </button>

                <button
                  aria-label="reject store"
                  disabled={processingId === store.id}
                  onClick={() => {
                    toast.promise(
                      handleAction({
                        storeId: store.id,
                        status: "rejected",
                        ownerId: store.userId,
                      }),
                      {
                        loading: "Rejecting application...",
                        success: (data) =>
                          data.message || "Application rejected",
                        error: (err) => handleClientError(err),
                      },
                    );
                  }}
                  className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-white text-slate-600 border border-slate-200 text-sm font-bold rounded-xl hover:bg-red-50 hover:text-red-600 hover:border-red-100 disabled:opacity-50 transition-all"
                >
                  <XCircle size={16} /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 mb-4">
            <Inbox size={32} />
          </div>
          <h2 className="text-xl font-bold text-slate-900">All caught up!</h2>
          <p className="text-slate-600 text-sm mt-1">
            No pending store applications at the moment.
          </p>
        </div>
      )}
    </div>
  );
}

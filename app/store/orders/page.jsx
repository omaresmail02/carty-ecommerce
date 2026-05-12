"use client";
import { useEffect, useState, useCallback } from "react";
import Loading from "@/components/Loading";
import { useAuth } from "@clerk/nextjs";
import toast from "react-hot-toast";
import { handleClientError } from "@/lib/handleClientError";
import {
  Package,
  User,
  MapPin,
  Trash2,
  Calendar,
  CreditCard,
} from "lucide-react";
import {
  getStoreOrders,
  deleteOrder,
  updateOrderStatus,
} from "@/lib/api/store/orders.api";
import Image from "next/image";
import Modal from "@/components/Modal";

const STATUS_COLORS = {
  ORDER_PLACED: "bg-blue-50 text-blue-700 border-blue-200",
  PROCESSING: "bg-amber-50 text-amber-700 border-amber-200",
  SHIPPED: "bg-purple-50 text-purple-700 border-purple-200",
  DELIVERED: "bg-green-50 text-green-700 border-green-200",
};

export default function StoreOrders() {
  const { getToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const data = await getStoreOrders(token);
      const sortedOrders = data.orders.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      );
      setOrders(sortedOrders);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  const changeOrderStatus = async (orderId, status) => {
    const previousOrders = [...orders];
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
    try {
      const token = await getToken();
      await updateOrderStatus(token, status, orderId);
      toast.success(`Order marked as ${status.replace("_", " ")}`);
    } catch (error) {
      setOrders(previousOrders);
      toast.error(handleClientError(error));
    }
  };

  const confirmDelete = async () => {
    const orderId = orderToDelete;
    const previousOrders = [...orders];

    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setIsDeleteModalOpen(false);

    try {
      const token = await getToken();
      await deleteOrder(token, orderId);
      toast.success("Order removed from records");
    } catch (error) {
      setOrders(previousOrders);
      toast.error(handleClientError(error));
    } finally {
      setOrderToDelete(null);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (loading) return <Loading />;

  return (
    <div className="pb-20 px-4 md:px-0">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">
            Store <span className="text-blue-600">Orders</span>
          </h1>
          <p className="text-slate-600 text-sm font-medium mt-1">
            Track, manage, and update your business transactions.
          </p>
        </div>
        <div className="bg-slate-100 px-4 py-2 rounded-2xl text-[10px] font-black text-slate-600 border border-slate-200">
          {orders.length} TOTAL REQUESTS
        </div>
      </header>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200">
          <Package size={48} className="text-slate-200 mb-4" />
          <p className="text-slate-500 font-bold tracking-tight">
            No orders found yet.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500 font-black uppercase text-[10px] tracking-[0.1em]">
                <tr>
                  <th className="px-8 py-5">Reference</th>
                  <th className="px-8 py-5">Customer</th>
                  <th className="px-8 py-5">Amount</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5">Date</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="group hover:bg-blue-50/30 transition-all cursor-pointer"
                    onClick={() => {
                      setSelectedOrder(order);
                      setIsDetailsOpen(true);
                    }}
                  >
                    <td className="px-8 py-6 font-black text-blue-600">
                      #{order.id.slice(-6).toUpperCase()}
                    </td>
                    <td className="px-8 py-6 font-bold text-slate-800">
                      {order.user?.name || "Guest User"}
                    </td>
                    <td className="px-8 py-6 font-black text-slate-900">
                      ${order.total.toLocaleString()}
                    </td>
                    <td
                      className="px-8 py-6"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        aria-label="Change status"
                        value={order.status}
                        onChange={(e) =>
                          changeOrderStatus(order.id, e.target.value)
                        }
                        className={`text-[10px] font-black py-1.5 px-3 rounded-full border transition-all cursor-pointer outline-none focus:ring-2 focus:ring-blue-200 ${STATUS_COLORS[order.status]}`}
                      >
                        {Object.keys(STATUS_COLORS).map((s) => (
                          <option key={s} value={s}>
                            {s.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-8 py-6 text-slate-500 font-medium text-xs">
                      {new Date(order.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td
                      className="px-8 py-6 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => {
                          setOrderToDelete(order.id);
                          setIsDeleteModalOpen(true);
                        }}
                        className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
                        aria-label="Delete order"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        title="Transaction Summary"
      >
        {selectedOrder && (
          <div className="space-y-6 max-h-[75vh] overflow-y-auto px-1 custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <h3 className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase tracking-widest mb-3">
                  <User size={14} /> Customer Profile
                </h3>
                <p className="font-black text-slate-900 text-sm">
                  {selectedOrder.user?.name}
                </p>
                <p className="text-slate-500 text-xs font-medium">
                  {selectedOrder.user?.email}
                </p>
              </section>

              <section className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <h3 className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase tracking-widest mb-3">
                  <MapPin size={14} /> Shipping Destination
                </h3>
                <p className="text-slate-700 text-xs font-bold leading-relaxed">
                  {selectedOrder.address
                    ? `${selectedOrder.address.street}, ${selectedOrder.address.city}`
                    : "Address details not provided"}
                </p>
              </section>
            </div>

            <section className="space-y-3">
              <h3 className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase tracking-widest ml-1">
                <Package size={14} /> Manifest (
                {selectedOrder.orderItems.length} items)
              </h3>
              <div className="space-y-2">
                {selectedOrder.orderItems.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-3 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors"
                  >
                    <div className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden border border-slate-200">
                      <Image
                        src={
                          item.product.images?.[0]?.src ||
                          item.product.images?.[0] ||
                          "/placeholder.png"
                        }
                        alt={item.product?.name || "Product"}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {item.product?.name}
                      </h4>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">
                        Qty: {item.quantity} × ${item.price.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-sm font-black text-slate-900">
                      ${(item.quantity * item.price).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="bg-slate-900 p-5 rounded-[2rem] flex items-center justify-between shadow-xl shadow-slate-200">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  Settlement Amount
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <CreditCard size={14} className="text-blue-400" />
                  <span className="text-2xl font-black text-white italic tracking-tighter">
                    ${selectedOrder.total.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-black text-slate-400 uppercase block">
                  Status
                </span>
                <span className="text-blue-400 font-black text-xs uppercase">
                  {selectedOrder.status.replace("_", " ")}
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Removal"
      >
        <div className="text-center py-4">
          <div className="w-20 h-20 bg-red-50 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-6 rotate-12 group-hover:rotate-0 transition-transform">
            <Trash2 size={40} />
          </div>
          <h3 className="text-xl font-black text-slate-900 mb-2">
            Delete Order Record?
          </h3>
          <p className="text-slate-500 text-sm font-medium px-6 leading-relaxed">
            You are about to remove order{" "}
            <span className="text-red-600 font-bold">
              #{orderToDelete?.slice(-6).toUpperCase()}
            </span>
            . This action is permanent and cannot be reversed.
          </p>
          <div className="flex gap-3 mt-10">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
            >
              Go Back
            </button>
            <button
              onClick={confirmDelete}
              className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-700 shadow-lg shadow-red-100 transition-all"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

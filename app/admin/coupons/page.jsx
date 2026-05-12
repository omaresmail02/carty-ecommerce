"use client";
import { useEffect, useState, useCallback } from "react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import {
  Trash2,
  Ticket,
  Plus,
  Calendar,
  Percent,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@clerk/nextjs";
import {
  addCoupon,
  getCoupons,
  deleteCoupon as deleteCouponApi,
} from "@/lib/api/admin/coupons.api";
import { handleClientError } from "@/lib/handleClientError";
import { couponSchema } from "@/lib/validation/schemas";
import { ZodError } from "zod";

export default function AdminCoupons() {
  const { getToken } = useAuth();

  const [coupons, setCoupons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [showDeleteModal, setShowDeleteModal] = useState({
    show: false,
    code: null,
  });

  const initialState = {
    code: "",
    description: "",
    discount: "",
    forNewUser: false,
    forMember: false,
    expiresAt: format(new Date(), "yyyy-MM-dd"),
  };

  const [newCoupon, setNewCoupon] = useState(initialState);

  const fetchCoupons = useCallback(async () => {
    try {
      setIsLoading(true);
      const token = await getToken();
      const data = await getCoupons(token);
      setCoupons(data.coupons || []);
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setIsLoading(false);
    }
  }, [getToken]);

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      const payload = {
        ...newCoupon,
        discount: Number(newCoupon.discount),
      };

      const validatedData = couponSchema.parse(payload);

      const token = await getToken();
      await addCoupon(token, {
        ...validatedData,
        forNewUser: newCoupon.forNewUser,
        forMember: newCoupon.forMember,
        expiresAt: new Date(validatedData.expiresAt).toISOString(),
      });

      toast.success("Coupon generated successfully!");
      setNewCoupon(initialState);
      fetchCoupons();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors = {};
        error.issues.forEach((err) => {
          formattedErrors[err.path[0]] = err.message;
        });
        setErrors(formattedErrors);
      } else {
        toast.error(handleClientError(error));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    const code = showDeleteModal.code;
    try {
      const token = await getToken();
      await deleteCouponApi(token, code);
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      toast.success("Coupon removed");
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setShowDeleteModal({ show: false, code: null });
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewCoupon((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  return (
    <div className="max-w-7xl mx-auto space-y-10 mb-20 px-4 relative">
      <header className="px-4 mb-4">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Coupon <span className="text-blue-600">Management</span>
        </h1>
        <p className="text-slate-700">
          Create, track, and manage promotional offers.
        </p>
      </header>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm lg:sticky lg:top-36">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-blue-100 text-blue-600 rounded-2xl">
              <Plus size={20} />
            </div>
            <h2 className="font-bold text-lg text-slate-900">Create Coupon</h2>
          </div>

          <form onSubmit={handleAddCoupon} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 sm:col-span-1">
                <label className="block space-y-1 cursor-pointer">
                  <span className="text-[10px] font-bold uppercase text-slate-700 ml-1">
                    Code
                  </span>
                  <input
                    type="text"
                    name="code"
                    placeholder="SAVE50"
                    className={`w-full p-3 bg-slate-50 border ${
                      errors.code
                        ? "border-red-500 ring-1 ring-red-50"
                        : "border-slate-100"
                    } focus:ring-2 focus:ring-blue-100 rounded-xl   uppercase outline-none transition-all`}
                    value={newCoupon.code}
                    onChange={handleChange}
                  />
                </label>
                {errors.code && (
                  <p className="text-[10px] text-red-600 font-bold ml-1 mt-1">
                    {errors.code}
                  </p>
                )}
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block space-y-1 cursor-pointer">
                  <span className="text-[10px] font-bold uppercase text-slate-700 ml-1">
                    Discount %
                  </span>
                  <div className="relative">
                    <input
                      type="number"
                      name="discount"
                      placeholder="50"
                      className={`w-full p-3 bg-slate-50 border ${
                        errors.discount
                          ? "border-red-500 ring-1 ring-red-50"
                          : "border-slate-100"
                      } focus:ring-2 focus:ring-blue-100 rounded-xl outline-none transition-all`}
                      value={newCoupon.discount}
                      onChange={handleChange}
                    />
                    <Percent
                      size={14}
                      className="absolute right-3 top-4 text-slate-600"
                    />
                  </div>
                </label>
                {errors.discount && (
                  <p className="text-[10px] text-red-600 font-bold ml-1 mt-1">
                    {errors.discount}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block space-y-1 cursor-pointer">
                <span className="text-[10px] font-bold uppercase text-slate-700 ml-1">
                  Description
                </span>
                <input
                  type="text"
                  name="description"
                  placeholder="Summer sale discount"
                  className={`w-full p-3 bg-slate-50 border ${
                    errors.description
                      ? "border-red-500 ring-1 ring-red-50"
                      : "border-slate-100"
                  } focus:ring-2 focus:ring-blue-100 rounded-xl outline-none transition-all`}
                  value={newCoupon.description}
                  onChange={handleChange}
                />
              </label>
              {errors.description && (
                <p className="text-[10px] text-red-600 font-bold ml-1 mt-1">
                  {errors.description}
                </p>
              )}
            </div>

            <div>
              <label className="block space-y-1 cursor-pointer">
                <span className="text-[10px] font-bold uppercase text-slate-700 ml-1">
                  Expiry Date
                </span>
                <input
                  type="date"
                  name="expiresAt"
                  className={`w-full p-3 bg-slate-50 border ${
                    errors.expiresAt
                      ? "border-red-500 ring-1 ring-red-50"
                      : "border-slate-100"
                  } focus:ring-2 focus:ring-blue-100 rounded-xl outline-none transition-all`}
                  value={newCoupon.expiresAt}
                  onChange={handleChange}
                />
              </label>
              {errors.expiresAt && (
                <p className="text-[10px] text-red-600 font-bold ml-1 mt-1">
                  {errors.expiresAt}
                </p>
              )}
            </div>

            <fieldset className="pt-4 space-y-3 border-t border-slate-50">
              <legend className="sr-only">Target Audience Options</legend>
              <ToggleButton
                label="New Users Only"
                name="forNewUser"
                checked={newCoupon.forNewUser}
                onChange={handleChange}
              />
              <ToggleButton
                label="Members Only"
                name="forMember"
                checked={newCoupon.forMember}
                onChange={handleChange}
              />
            </fieldset>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-blue-600 focus:ring-4 focus:ring-blue-100 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                "Generate Coupon"
              )}
            </button>
          </form>
        </section>

        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-3 px-2">
            <Ticket className="text-blue-600" size={20} />
            <h2 className="font-bold text-slate-900">
              Active Coupons ({coupons.length})
            </h2>
          </div>

          <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-slate-50/50">
                  <tr className="border-b border-slate-100">
                    <th className="p-5 font-bold text-slate-700 text-[10px] uppercase tracking-widest">
                      Details
                    </th>
                    <th className="p-5 font-bold text-slate-700 text-[10px] uppercase tracking-widest text-center">
                      Discount
                    </th>
                    <th className="p-5 font-bold text-slate-700 text-[10px] uppercase tracking-widest">
                      Target
                    </th>
                    <th className="p-5 font-bold text-slate-700 text-[10px] uppercase tracking-widest text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {isLoading ? (
                    <tr>
                      <td colSpan="4" className="p-20 text-center">
                        <Loader2
                          className="animate-spin mx-auto text-slate-600"
                          size={32}
                        />
                      </td>
                    </tr>
                  ) : (
                    coupons.map((coupon) => (
                      <tr
                        key={coupon.code}
                        className="hover:bg-slate-50/50 transition-colors group"
                      >
                        <td className="p-5">
                          <span className="  font-bold text-slate-900 bg-blue-50 px-2 py-1 rounded-lg inline-block mb-1 text-xs">
                            {coupon.code}
                          </span>
                          <p className="text-xs text-slate-700 truncate max-w-[150px]">
                            {coupon.description}
                          </p>
                          <div className="flex items-center gap-1 mt-2 text-[10px] text-slate-600">
                            <Calendar size={10} />
                            {format(new Date(coupon.expiresAt), "MMM dd, yyyy")}
                          </div>
                        </td>
                        <td className="p-5 text-center font-black text-slate-900 text-lg">
                          {coupon.discount}%
                        </td>
                        <td className="p-5">
                          <div className="flex flex-wrap gap-1">
                            {coupon.forNewUser && (
                              <Badge color="emerald">New User</Badge>
                            )}
                            {coupon.forMember && (
                              <Badge color="purple">Member</Badge>
                            )}
                            {!coupon.forNewUser && !coupon.forMember && (
                              <Badge color="blue">Public</Badge>
                            )}
                          </div>
                        </td>
                        <td className="p-5 text-right">
                          <button
                            aria-label={`Delete coupon ${coupon.code}`}
                            onClick={() =>
                              setShowDeleteModal({
                                show: true,
                                code: coupon.code,
                              })
                            }
                            className="p-2.5 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {showDeleteModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setShowDeleteModal({ show: false, code: null })}
          />
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full relative shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <AlertCircle size={24} />
              <h3 className="font-bold text-lg">Confirm Deletion</h3>
            </div>
            <p className="text-slate-700 text-sm mb-6">
              Are you sure you want to delete coupon{" "}
              <span className="  font-bold text-slate-900">
                [{showDeleteModal.code}]
              </span>
              ?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal({ show: false, code: null })}
                className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ToggleButton({ label, name, checked, onChange }) {
  return (
    <label className="flex items-center justify-between group p-1 cursor-pointer">
      <span className="text-xs font-semibold text-slate-700 group-hover:text-slate-900 transition-colors">
        {label}
      </span>
      <div className="relative">
        <input
          type="checkbox"
          name={name}
          className="sr-only peer"
          checked={checked}
          onChange={onChange}
        />
        <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:bg-blue-600 peer-focus:ring-2 peer-focus:ring-blue-100 transition-all after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4"></div>
      </div>
    </label>
  );
}

function Badge({ children, color }) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
    purple: "bg-purple-50 text-purple-800 border-purple-200",
    blue: "bg-blue-50 text-blue-800 border-blue-200",
  };
  return (
    <span
      className={`px-2 py-0.5 ${colors[color]} text-[9px] font-bold rounded-full border uppercase tracking-wider`}
    >
      {children}
    </span>
  );
}

import {
  PlusIcon,
  SquarePenIcon,
  XIcon,
  CreditCard,
  Truck,
} from "lucide-react";
import { useState } from "react";
import AddressModal from "./AddressModal";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { handleClientError } from "@/lib/handleClientError";
import { Show, useAuth, useUser } from "@clerk/nextjs";
import { fetchCart } from "@/lib/features/cart/cartSlice";
import { createCoupon } from "@/lib/api/coupon.api";
import { createOrder } from "@/lib/api/orders.api";

const OrderSummary = ({ totalPrice, items }) => {
  const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$";
  const shippingFee = 50;

  const { user } = useUser();
  const { has } = useAuth();
  const { getToken } = useAuth();
  const dispatch = useDispatch();
  const router = useRouter();

  const addressList = useSelector((state) => state.address.list);

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [coupon, setCoupon] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const discountAmount = coupon ? (coupon.discount / 100) * totalPrice : 0;
  const subtotalAfterDiscount = totalPrice - discountAmount;

  const isPlusMember = has({ plan: "plus" });
  const finalShipping = isPlusMember ? 0 : shippingFee;
  const finalTotal = subtotalAfterDiscount + finalShipping;

  const handleCouponCode = async (e) => {
    e.preventDefault();
    if (!couponCodeInput) return;
    try {
      if (!user) return toast.error("Please login to apply a coupon");
      const token = await getToken();
      const data = await createCoupon(token, couponCodeInput);
      setCoupon(data.coupon);
      return data;
    } catch (error) {
      throw error;
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (isProcessing) return;

    try {
      if (!user) return toast.error("Please login to place an order");
      if (!selectedAddress) return toast.error("Please select an address");

      setIsProcessing(true);
      const token = await getToken();

      const orderData = {
        addressId: selectedAddress.id,
        items,
        paymentMethod,
        ...(coupon && { couponCode: coupon.code }),
      };

      const data = await createOrder(token, orderData);

      if (paymentMethod === "PAYMOB") {
        window.location.href = data.paymentUrl;
      } else {
        dispatch(fetchCart({ getToken }));
        router.push("/orders");
      }
      return data;
    } catch (error) {
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full max-w-lg lg:max-w-[380px] bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex flex-col gap-6">
      <h2 className="text-xl font-bold text-slate-800 tracking-tight">
        Order Summary
      </h2>

      <section>
        <p className="text-sm font-semibold text-slate-700 mb-3">
          Payment Method
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setPaymentMethod("COD")}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
              paymentMethod === "COD"
                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                : "border-slate-100 hover:border-slate-200 text-slate-500"
            }`}
          >
            <Truck size={20} className="mb-1" />
            <span className="text-xs font-medium">Cash on Delivery</span>
          </button>
          <button
            onClick={() => setPaymentMethod("PAYMOB")}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
              paymentMethod === "PAYMOB"
                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                : "border-slate-100 hover:border-slate-200 text-slate-500"
            }`}
          >
            <CreditCard size={20} className="mb-1" />
            <span className="text-xs font-medium">Online Payment</span>
          </button>
        </div>
      </section>

      <section className="pt-4 border-t border-slate-100">
        <div className="flex justify-between items-center mb-3">
          <p className="text-sm font-semibold text-slate-700">
            Shipping Address
          </p>
          {!selectedAddress && addressList.length > 0 && (
            <span className="text-[10px] text-indigo-600 font-medium bg-indigo-50 px-2 py-0.5 rounded-full">
              Required
            </span>
          )}
        </div>

        {selectedAddress ? (
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-start">
            <div className="text-sm text-slate-600 leading-relaxed">
              <p className="font-medium text-slate-800">
                {selectedAddress.city}
              </p>
              <p className="text-xs">
                {selectedAddress.governorate}, {selectedAddress.country}
              </p>
            </div>
            <button
              onClick={() => setSelectedAddress(null)}
              className="p-1 hover:bg-slate-200 rounded-full transition-colors"
            >
              <SquarePenIcon size={16} className="text-slate-500" />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {addressList.length > 0 && (
              <select
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                onChange={(e) =>
                  setSelectedAddress(addressList[e.target.value] || null)
                }
              >
                <option value="">Choose saved address...</option>
                {addressList.map((addr, i) => (
                  <option
                    key={i}
                    value={i}
                  >{`${addr.city}, ${addr.governorate}`}</option>
                ))}
              </select>
            )}
            <button
              onClick={() => setShowAddressModal(true)}
              className="flex items-center justify-center gap-2 w-full py-2 border-2 border-dashed border-slate-200 rounded-xl text-slate-500 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all text-sm font-medium"
            >
              <PlusIcon size={16} /> Add New Address
            </button>
          </div>
        )}
      </section>

      <section className="pt-4 border-t border-slate-100">
        {!coupon ? (
          <form
            onSubmit={(e) =>
              toast.promise(handleCouponCode(e), {
                success: (data) =>
                  data.message || "Coupon applied successfully",
                error: (error) => handleClientError(error),
                loading: "Validating...",
              })
            }
            className="flex gap-2"
          >
            <input
              onChange={(e) => setCouponCodeInput(e.target.value)}
              value={couponCodeInput}
              type="text"
              placeholder="Have a coupon code?"
              className="flex-1 bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-sm outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            <button className="bg-slate-800 text-white px-4 rounded-xl text-sm font-medium hover:bg-black transition-colors">
              Apply
            </button>
          </form>
        ) : (
          <div className="bg-green-50 border border-green-200 p-3 rounded-xl flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-green-600 font-bold">
                Coupon Applied
              </span>
              <span className="text-sm font-semibold text-green-800">
                {coupon.code}
              </span>
            </div>
            <button
              onClick={() => setCoupon("")}
              className="text-green-700 hover:bg-green-100 p-1 rounded-full"
            >
              <XIcon size={16} />
            </button>
          </div>
        )}
      </section>

      <section className="space-y-3 pt-4 border-t border-slate-100">
        <div className="flex justify-between text-sm text-slate-500">
          <span>Subtotal</span>
          <span className="font-medium text-slate-800">
            {currency}
            {totalPrice.toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between text-sm text-slate-500">
          <span>Shipping</span>
          <span
            className={
              isPlusMember
                ? "text-green-600 font-bold"
                : "font-medium text-slate-800"
            }
          >
            {isPlusMember ? "FREE" : `${currency}${shippingFee}`}
          </span>
        </div>
        {coupon && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Discount ({coupon.discount}%)</span>
            <span className="font-medium">
              -{currency}
              {discountAmount.toLocaleString()}
            </span>
          </div>
        )}
        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
          <span className="text-base font-bold text-slate-800">Total</span>
          <span className="text-xl font-black text-indigo-600">
            {currency}
            {finalTotal.toLocaleString()}
          </span>
        </div>
      </section>

      <button
        disabled={isProcessing}
        onClick={(e) =>
          toast.promise(handlePlaceOrder(e), {
            success: (data) => data.message || "Order placed successfully",
            error: (error) => handleClientError(error),
            loading: "Placing your order...",
          })
        }
        className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg shadow-indigo-100 transition-all active:scale-[0.98] ${
          isProcessing
            ? "bg-slate-400 cursor-not-allowed"
            : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200"
        }`}
      >
        {isProcessing ? "Processing..." : "Confirm & Place Order"}
      </button>

      {showAddressModal && (
        <AddressModal setShowAddressModal={setShowAddressModal} />
      )}
    </div>
  );
};

export default OrderSummary;

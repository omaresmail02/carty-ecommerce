import { api } from "./axios";

export const createCoupon = async (token, couponCodeInput) => {
  const { data } = await api.post(
    "/coupon",
    { code: couponCodeInput.toUpperCase() },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return data;
};

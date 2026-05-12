import { api } from "../axios";

export const getCoupons = async (token) => {
  const { data } = await api.get("/admin/coupon", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const addCoupon = async (token, payload) => {
  await api.post(
    "/admin/coupon",
    { coupon: payload },
    { headers: { Authorization: `Bearer ${token}` } },
  );
};

export const deleteCoupon = async (token, code) => {
  await api.delete(`/admin/coupon?code=${code}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

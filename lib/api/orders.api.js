import { api } from "./axios";

export const getOrders = async (token) => {
  const { data } = await api.get("/orders", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const createOrder = async (token, orderData) => {
  const { data } = await api.post("/orders", orderData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

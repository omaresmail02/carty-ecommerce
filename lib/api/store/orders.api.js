import { api } from "../axios";

export const getStoreOrders = async (token) => {
  const { data } = await api.get("/store/order", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const updateOrderStatus = async (token, status, orderId) => {
  await api.post(
    "/store/order",
    { status, orderId },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
};
export const deleteOrder = async (token, orderToDelete) => {
  await api.delete("/store/order", {
    headers: { Authorization: `Bearer ${token}` },
    data: { id: orderToDelete },
  });
};

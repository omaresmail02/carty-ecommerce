import { api } from "./axios";

export const getCart = async (token) => {
  const { data } = await api.get("/cart", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const updateCart = async (token, cartItems) => {
  const { data } = await api.post(
    "/cart",
    { cart: cartItems },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return data;
};

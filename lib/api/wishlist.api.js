import { api } from "./axios";

export const getWishlist = async (token) => {
  const { data } = await api.get("/wishlist", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const updateWishlist = async (token, wishlistItems) => {
  const { data } = await api.post(
    "/wishlist",
    { wishlist: wishlistItems },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return data;
};

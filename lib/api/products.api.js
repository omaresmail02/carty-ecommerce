import { api } from "./axios";

export const getCategoryProducts = async (categoryId) => {
  const { data } = await api.get(`/category/${categoryId}/products`);
  return data;
};

export const getProducts = async (storeId) => {
  const { data } = await api.get(
    `/product${storeId ? `?storeId=${storeId}` : ""}`,
  );
  return data;
};

import { api } from "../axios";

export const addProduct = async (token, formData) => {
  const { data } = await api.post("/store/product", formData, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return data;
};

export const getStoreProducts = async (token) => {
  const { data } = await api.get("/store/product", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const deleteStoreProduct = async (token, selectedProduct) => {
  const { data } = await api.delete(`/store/product/${selectedProduct.id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const updateStoreProduct = async (token, selectedProduct, formData) => {
  const { data } = await api.patch(
    `/store/product/${selectedProduct.id}`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return data;
};

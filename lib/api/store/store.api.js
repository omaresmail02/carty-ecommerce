import { api } from "../axios";

export const createStore = async (storeInfo, token) => {
  const formData = new FormData();

  formData.append("name", storeInfo.name);
  formData.append("username", storeInfo.username);
  formData.append("address", storeInfo.address);
  formData.append("contact", storeInfo.contact);
  formData.append("description", storeInfo.description);
  formData.append("email", storeInfo.email);
  if (storeInfo.image) {
    formData.append("image", storeInfo.image);
  }
  const { data } = await api.post("/store/create", formData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data;
};

export const getSellerStatus = async (token) => {
  const { data } = await api.get("/store/create", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data;
};

export const checkIsSeller = async (token) => {
  const { data } = await api.get("/store/is-seller", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const getStore = async (token, username) => {
  const { data } = await api.get(`/store/data?username=${username}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const storeDashboardData = async (token) => {
  const { data } = await api.get("/store/dashboard", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

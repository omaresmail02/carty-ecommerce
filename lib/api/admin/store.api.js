import { api } from "../axios";

export const approveStore = async (token, storeId, status, ownerId) => {
  const { data } = await api.post(
    "/admin/approve-store",
    { storeId, status, ownerId },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return data;
};

export const getStoresToApprove = async (token) => {
  const { data } = await api.get("/admin/approve-store", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const getStores = async (token) => {
  const { data } = await api.get("/admin/stores", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const toggleStoreActive = async (token, storeId) => {
  const { data } = await api.post(
    "/admin/toggle-store",
    { storeId },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return data;
};

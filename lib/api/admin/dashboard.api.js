import { api } from "../axios";

export const getDashboardData = async (token) => {
  const { data } = await api.get("/admin/dashboard", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

export const checkIsAdmin = async (token) => {
  const { data } = await api.get("/admin/is-admin", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

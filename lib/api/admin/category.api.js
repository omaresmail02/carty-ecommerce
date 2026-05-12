import { api } from "../axios";

export const createCategory = async (token, name) => {
  await api.post(
    "/admin/category",
    { name: name.trim() },
    { headers: { Authorization: `Bearer ${token}` } },
  );
};

export const deleteCategory = async (token, categoryToDelete) => {
  await api.delete("/admin/category", {
    headers: { Authorization: `Bearer ${token}` },
    data: { id: categoryToDelete },
  });
};

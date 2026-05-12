import { api } from "./axios";

export const createAddress = async (token, address) => {
  const { data } = await api.post(
    "/address",
    { address },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return data;
};

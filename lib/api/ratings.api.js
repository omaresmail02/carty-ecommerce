import { api } from "./axios";

export const getRatings = async (token) => {
  const { data } = await api.get("/rating", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return data;
};

export const createRating = async (token, rating, review, ratingModal) => {
  const { data } = await api.post(
    "/rating",
    {
      rating: Number(rating),
      review: String(review),
      productId: ratingModal.productId,
      orderId: ratingModal.orderId,
    },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return data;
};

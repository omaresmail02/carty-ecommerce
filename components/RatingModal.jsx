"use client";

import { Star } from "lucide-react";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "@clerk/nextjs";
import { handleClientError } from "@/lib/handleClientError";
import { useDispatch } from "react-redux";
import { addRating } from "@/lib/features/rating/ratingSlice";
import { createRating } from "@/lib/api/ratings.api";
import Modal from "@/components/Modal";

const RatingModal = ({ ratingModal, setRatingModal }) => {
  const { getToken } = useAuth();
  const dispatch = useDispatch();

  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating <= 0 || rating > 5) {
      toast.error("Please select a rating");
      return;
    }
    if (review.length < 5) {
      toast.error("Please write a short review (at least 5 characters)");
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await getToken();
      const data = await createRating(token, rating, review, ratingModal);
      dispatch(addRating(data.rating));
      toast.success(data.message);
      setRatingModal(null);
      setRating(0);
      setReview("");
    } catch (error) {
      toast.error(handleClientError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={!!ratingModal}
      onClose={() => setRatingModal(null)}
      title="Rate Product"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-center gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              className={`size-10 cursor-pointer transition-all duration-200 ${
                rating > i
                  ? "text-yellow-400 fill-current scale-110"
                  : "text-gray-300 hover:text-yellow-200"
              }`}
              onClick={() => setRating(i + 1)}
            />
          ))}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">
            Your Review
          </label>
          <textarea
            className="w-full p-4 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 transition-all resize-none"
            placeholder="What did you like or dislike about the product?"
            rows="4"
            value={review}
            onChange={(e) => setReview(e.target.value)}
          />
        </div>

        <button
          disabled={isSubmitting}
          onClick={handleSubmit}
          className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all active:scale-95 ${
            isSubmitting
              ? "bg-slate-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
          }`}
        >
          {isSubmitting ? "Submitting..." : "Submit Rating"}
        </button>
      </div>
    </Modal>
  );
};

export default RatingModal;

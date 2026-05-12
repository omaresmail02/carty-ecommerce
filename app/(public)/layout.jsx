"use client";

import Banner from "@/components/Banner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "@/lib/features/product/productSlice";
import { fetchCart, uploadCart } from "@/lib/features/cart/cartSlice";
import { fetchAddress } from "@/lib/features/address/addressSlice";
import { fetchUserRatings } from "@/lib/features/rating/ratingSlice";
import {
  fetchWishlist,
  uploadWishlist,
} from "@/lib/features/wishlist/wishlistSlice";
import { useAuth, useUser } from "@clerk/nextjs";
import { handleClientError } from "@/lib/handleClientError";

export default function PublicLayout({ children }) {
  const { user } = useUser();
  const { getToken } = useAuth();
  const dispatch = useDispatch();

  const { cartItems, isDirty: isCartDirty } = useSelector(
    (state) => state.cart,
  );

  const { wishlistItems, isDirty: isWishlistDirty } = useSelector(
    (state) => state.wishlist,
  );

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (!user) return;
    const fetchUserData = async () => {
      try {
        await Promise.all([
          dispatch(fetchCart({ getToken })),
          dispatch(fetchWishlist({ getToken })),
          dispatch(fetchAddress({ getToken })),
          dispatch(fetchUserRatings({ getToken })),
        ]);
      } catch (error) {
        console.error(handleClientError(error));
      }
    };

    fetchUserData();
  }, [user, dispatch, getToken]);

  useEffect(() => {
    if (!user || !isCartDirty) return;

    const timer = setTimeout(() => {
      dispatch(uploadCart({ getToken }));
    }, 500);

    return () => clearTimeout(timer);
  }, [cartItems, user, isCartDirty]);

  useEffect(() => {
    if (!user || !isWishlistDirty) return;

    const timer = setTimeout(() => {
      dispatch(uploadWishlist({ getToken }));
    }, 500);

    return () => clearTimeout(timer);
  }, [wishlistItems, user, isWishlistDirty]);

  return (
    <div className="flex flex-col">
      <Banner />
      <div className="sticky top-0 z-50">
        <Navbar />
      </div>
      <main className="mt-20">{children}</main>
      <Footer />
    </div>
  );
}

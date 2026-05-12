import { getWishlist, updateWishlist } from "@/lib/api/wishlist.api";
import {
  createAsyncThunk,
  createSlice,
  createSelector,
} from "@reduxjs/toolkit";

export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();
      const data = await getWishlist(token);
      return data?.wishlist || {};
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Fetch failed");
    }
  },
);

export const uploadWishlist = createAsyncThunk(
  "wishlist/uploadWishlist",
  async ({ getToken }, { getState, rejectWithValue }) => {
    try {
      const { wishlistItems } = getState().wishlist;
      const token = await getToken();

      const data = await updateWishlist(token, wishlistItems);

      return data;
    } catch (error) {
      return rejectWithValue(error?.response?.data || "Upload failed");
    }
  },
);

const initialState = {
  wishlistItems: {},
  loading: false,
  uploading: false,
  error: null,
  isDirty: false,
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const { productId } = action.payload;

      if (state.wishlistItems[productId]) {
        delete state.wishlistItems[productId];
      } else {
        state.wishlistItems[productId] = Date.now();
      }
      state.isDirty = true;
    },

    clearWishlist: (state) => {
      state.wishlistItems = {};
      state.isDirty = true;
    },

    resetDirty: (state) => {
      state.isDirty = false;
    },
  },

  extraReducers: (builder) => {
    builder
      // Fetch Wishlist
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.wishlistItems = action.payload || {};
        state.isDirty = false;
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(uploadWishlist.pending, (state) => {
        state.uploading = true;
      })
      .addCase(uploadWishlist.fulfilled, (state, action) => {
        state.uploading = false;
        state.isDirty = false;
        if (action.payload?.wishlist) {
          state.wishlistItems = action.payload.wishlist;
        }
      })
      .addCase(uploadWishlist.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload;
      });
  },
});

export const { toggleWishlist, clearWishlist, mergeWishlist, resetDirty } =
  wishlistSlice.actions;

export default wishlistSlice.reducer;

const selectWishlistItems = (state) => state.wishlist.wishlistItems;
const selectProducts = (state) => state.product.list;

export const selectWishlistCount = createSelector(
  [selectWishlistItems],
  (items) => Object.keys(items).length,
);

export const selectWishlistDetails = createSelector(
  [selectWishlistItems, selectProducts],
  (items, products) => {
    const productsMap = products.reduce((acc, p) => {
      acc[p.id] = p;
      return acc;
    }, {});

    return Object.entries(items)
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => productsMap[id])
      .filter(Boolean);
  },
);

export const isProductInWishlist = (state, productId) =>
  !!state.wishlist.wishlistItems[productId];

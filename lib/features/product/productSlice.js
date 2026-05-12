import { getProducts } from "@/lib/api/products.api";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchProducts = createAsyncThunk(
  "product/fetchProducts",
  async ({ storeId } = {}, thunkAPI) => {
    try {
      const data = await getProducts(storeId);

      return {
        products: data.products,
        storeId: storeId || "global",
      };
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error?.response?.data || { error: "Network Error" },
      );
    }
  },
);

const initialState = {
  list: [],
  loading: false,
  error: null,
  cache: {},
};

const productSlice = createSlice({
  name: "product",
  initialState,

  reducers: {
    setProduct: (state, action) => {
      state.list = action.payload;
    },

    clearProduct: (state) => {
      state.list = [];
    },

    clearProductError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Pending
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // Fulfilled
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;

        const { products, storeId } = action.payload;

        state.list = products;
      })

      // Rejected
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload?.error ||
          action.error?.message ||
          "Failed to fetch products";
      });
  },
});

export const { setProduct, clearProduct, clearProductError } =
  productSlice.actions;

export default productSlice.reducer;

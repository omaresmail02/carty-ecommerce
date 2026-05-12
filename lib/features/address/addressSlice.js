import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchAddress = createAsyncThunk(
  "address/fetchAddress",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();

      const { data } = await axios.get("/api/address", {
        headers: { Authorization: `Bearer ${token}` },
      });

      return data?.addresses || [];
    } catch (error) {
      return rejectWithValue(
        error?.response?.data || error.message || "Failed fetching cart",
      );
    }
  },
);

const addressSlice = createSlice({
  name: "address",
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {
    addAddress: (state, action) => {
      state.list.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder

      // Pending
      .addCase(fetchAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // Fulfilled
      .addCase(fetchAddress.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })

      // Rejected
      .addCase(fetchAddress.rejected, (state, action) => {
        state.loading = false;

        state.error =
          action.payload?.error ||
          action.error?.message ||
          "Failed to fetch addresses";
      });
  },
});

export const { addAddress } = addressSlice.actions;

export default addressSlice.reducer;

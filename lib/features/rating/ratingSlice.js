import { getRatings } from "@/lib/api/ratings.api";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const fetchUserRatings = createAsyncThunk(
  "rating/fetchUserRatings",
  async ({ getToken }, { rejectWithValue }) => {
    try {
      const token = await getToken();

      const data = await getRatings(token);

      return data?.ratings || [];
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.error || "Failed to fetch ratings",
      );
    }
  },
);

const ratingSlice = createSlice({
  name: "rating",
  initialState: {
    ratings: [],
    loading: false,
    error: null,
  },
  reducers: {
    addRating: (state, action) => {
      state.ratings.push(action.payload);
    },

    clearRatings: (state) => {
      state.ratings = [];
      state.loading = false;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchUserRatings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchUserRatings.fulfilled, (state, action) => {
        state.loading = false;
        state.ratings = action.payload;
      })

      .addCase(fetchUserRatings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { addRating, clearRatings } = ratingSlice.actions;

export default ratingSlice.reducer;
